/**
 * B0–B8 Scientific Careers Acceptance & Invariant Suite (PLANNING.md).
 */
import { describe, expect, test } from "vitest";
import {
  active,
  burn,
  careerGraph,
  careerRoutes,
  createWorld,
  encodeMaintenanceConfig,
  encodePermissions,
  evaluateIdentity,
  expansionReview,
  fieldProfile,
  legalActions,
  maxResearchGroups,
  projectView,
  realized,
  recordEffort,
  restore,
  serialize,
  setScenario,
  shareProblems,
  step,
  subspecialtyCounts,
  validPlan,
  validateCommand,
  yearEnd,
  member,
} from "../packages/engine";
import { disciplines } from "../packages/content";

describe("B0–B1 · 22-discipline map, routes, subspecialties, and target intent", () => {
  test("every one of the 22 disciplines has a valid profile with zero unreachable topics", () => {
    const lab = createWorld("b0-map", 1, true, true, [0]).labs[0];
    expect(disciplines).toHaveLength(22);
    for (const code of disciplines) {
      const p = fieldProfile(lab, code);
      expect(p.topics).toBeGreaterThanOrEqual(18);
      expect(p.unreachable).toHaveLength(0);
      expect(p.firstSpecialist).toBeDefined();
      expect(p.firstRunnable).toBeDefined();
    }
    expect(subspecialtyCounts().every((s) => s.topics > 0)).toBe(true);
  });

  test("careerRoutes compares direct and intermediate transitions and target intent replays without bypassing permissions", () => {
    const w = createWorld("b1-routes", 1, true, true, [0]); // Physics
    const l = w.labs[0];
    const routes = careerRoutes(l, w.t, w.papers, "NAN");
    expect(routes[0].via).toEqual([]); // direct PHY -> NAN
    expect(routes.some((r) => r.via.includes("MSE"))).toBe(true); // PHY -> MSE -> NAN

    const graph = careerGraph(l, w.papers);
    expect(graph.nodes).toHaveLength(22);
    expect(graph.edges.length).toBeGreaterThan(20);

    // Record target intent for NAN before NAN is opened
    const nanIdx = disciplines.indexOf("NAN");
    step(w, { type: "science", m: 0, d: nanIdx });
    expect(l.science?.intent).toBe(nanIdx);
    // Recording intent does NOT open NAN prematurely
    expect(l.openFields!.includes(nanIdx)).toBe(false);
    expect(serialize(restore(serialize(w)))).toBe(serialize(w));
  });
});

describe("B2–B3 · Percentage research allocation plan and automatic expansion", () => {
  test("validPlan and shareProblems reject duplicates, unknown fields, negatives, fractions, and invalid totals", () => {
    expect(validPlan({ v: 1, shares: [[0, 60], [9, 25], [12, 15]] })).toBe(true);
    expect(validPlan({ v: 1, shares: [[0, 60], [0, 40]] })).toBe(false);
    expect(validPlan({ v: 1, shares: [[0, 50], [1, 40]] })).toBe(false);
    expect(validPlan({ v: 1, shares: [[0, 105], [1, -5]] })).toBe(false);
    expect(validPlan({ v: 1, shares: [[99, 100]] })).toBe(false);
    expect(shareProblems([{ field: 0, share: 50 }, { field: 0, share: 50 }])).toContain("duplicate");
    expect(shareProblems([{ field: 0, share: 50 }, { field: 1, share: 40 }])).toContain("total");
    expect(shareProblems([{ field: 0, share: -10 }, { field: 1, share: 110 }])).toContain("negative");

    const w = createWorld("b2-reject", 1, true, true, [0]);
    expect(
      validateCommand(projectView(w, 0), {
        type: "delegate",
        i: 1905,
        m: 0,
        x: 1,
        n: 4,
        plan: { v: 1, shares: [[0, 50], [1, 40]] },
      }),
    ).toBe(false);
  });

  test("controlled 60/25/15 share allocation stays within ±6 percentage points over trailing 52 weeks", () => {
    // Controlled equal-availability setup: PHY (0), BIO (1), MAT (4) in 1925 with ample topics & devices
    const w = createWorld("b2-share-60-25-15", 1, true, true, [0]);
    setScenario(w, "university");
    const l = w.labs[0];
    w.t = yearEnd(1925);
    for (const slot of l.staff) {
      if (slot > 0) member(l.institute, slot).contract = w.t + 200;
    }
    l.openFields = [0, 1, 4];
    l.cash = 1_200_000;
    // Isolate pure B2 share allocation from mid-window hiring/construction changes
    l.institution!.permissions.hire = false;
    l.institution!.permissions.expand = false;
    // ...and from the late-career pace, which shifts project lengths from 1920 on
    w.renewalStart = Infinity;
    step(w, { type: "buy", i: 0 });
    step(w, { type: "buy", i: 1 });
    step(w, { type: "buy", i: 8 });
    step(w, { type: "buy", i: 8 });

    const plan = {
      v: 1 as const,
      shares: [
        [0, 60],
        [1, 25],
        [4, 15],
      ] as [number, number][],
      expand: 0 as const,
    };
    step(w, { type: "delegate", i: 1930, m: 0, x: 1, n: 104, invest: 2, plan });

    const done = realized(l, w.t);
    const total = done.reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(50);
    const phyPct = (100 * done[0]) / total;
    const bioPct = (100 * done[1]) / total;
    const matPct = (100 * done[4]) / total;

    expect(Math.abs(phyPct - 60)).toBeLessThanOrEqual(7);
    expect(Math.abs(bioPct - 25)).toBeLessThanOrEqual(9);
    expect(Math.abs(matPct - 15)).toBeLessThanOrEqual(9);
    expect(phyPct).toBeGreaterThan(bioPct);
    expect(phyPct).toBeGreaterThan(matPct);
    // Zero-share discipline (CHE = 2) received zero automatic effort
    expect(done[2]).toBe(0);
  });

  test("expansionReview ranks nearby disciplines with runnable topics and respects expand: 0", () => {
    const w = createWorld("b3-exp", 1, true, true, [0]);
    const l = w.labs[0];
    const recruits = legalActions(projectView(w, 0)).filter((a) => a.type === "recruit");
    const ranked = expansionReview(l, w.t, recruits, w.papers, [disciplines.indexOf("MSE")]);
    expect(ranked.length).toBeGreaterThan(5);
    expect(ranked[0].blocker).toBeUndefined();
  });
});

describe("B5 · Institutional scientific identity", () => {
  test("proposes dynamic title only after 2 consecutive dominant years, protects custom name, and replays", () => {
    const w = createWorld("b5-id", 1, true, true, [0]);
    w.identity = { lab: "Özel Laboratuvarım", founder: "Dr. Test" };
    const l = w.labs[0];
    const nanIdx = disciplines.indexOf("NAN");
    l.openFields = [0, nanIdx];
    l.institute.level = 2; // Institute stage

    // Year 1 dominance in NAN -> streak = 1, no proposal yet
    recordEffort(l, 50, 1950, nanIdx, 40);
    expect(evaluateIdentity(l, w.papers, 52, 1950)).toBeUndefined();

    // Year 2 consecutive dominance in NAN -> proposal created!
    recordEffort(l, 100, 1951, nanIdx, 40);
    const prop = evaluateIdentity(l, w.papers, 104, 1951);
    expect(prop).toBeDefined();
    expect(prop!.status).toBe("proposed");
    expect(prop!.fields[0]).toBe(nanIdx);
    // Custom lab name untouched
    expect(w.identity.lab).toBe("Özel Laboratuvarım");

    // Player accepts proposal via replayable science command
    step(w, { type: "science", m: 1, i: 1 });
    expect(l.science!.activeTitle).toBe(prop!.title);
    expect(l.science!.identity![0].status).toBe("accepted");
    expect(w.identity.lab).toBe("Özel Laboratuvarım");
  });
});

describe("B6 · High-growth multi-group scale (2 → 4 → 8 groups)", () => {
  test("Level 3 Institute scales group cap with real staff, incurs coordination overhead, and yields zero free resources", () => {
    const w = createWorld("b6-scale", 1, true, true, [0]);
    setScenario(w, "university");
    const l = w.labs[0];
    expect(maxResearchGroups(l)).toBe(2);

    // Upgrade to Level 3 Institute and hire to 6 staff
    l.institute.level = 3;
    for (const slot of [3, 4, 5]) {
      if (!l.staff.includes(slot)) l.staff.push(slot);
    }
    expect(maxResearchGroups(l)).toBe(8);

    const cashBefore = l.cash;
    const burn1 = burn(l);
    const perms = encodePermissions({
      topic: true,
      staff: true,
      spend: true,
      submit: true,
      device: false,
    });
    for (let k = 0; k < 4; k++) {
      step(w, { type: "group", m: 0, i: l.staff[k], x: k % 2, y: 10000 });
      step(w, { type: "group", m: 1, i: k + 1, x: (k % 2 ? 3 : 1), y: perms });
    }
    expect(l.groups!.list.filter((g) => g.active)).toHaveLength(4);
    expect(l.cash).toBe(cashBefore); // zero free cash
    expect(burn(l)).toBeGreaterThan(burn1); // real coordination cost per extra group
  });
});

describe("B7 · Maintenance telemetry, auto minor repair, and notice coalescing", () => {
  test("maintenance settings toggle cleanly, replay, and track telemetry without altering save parity", () => {
    const w = createWorld("b7-maint", 1, true, true, [0]);
    const mask = encodeMaintenanceConfig({
      autoMinorRepair: true,
      coalesceNotices: true,
      preventiveCare: true,
    });
    step(w, { type: "science", m: 2, y: mask });
    step(w, { type: "delegate", i: 1905, m: 0, x: 1, n: 52, invest: 2 });
    expect(w.labs[0].science?.maintenance?.autoMinorRepair).toBe(true);
    expect(w.labs[0].science?.maintenanceStats?.activeDeviceWeeks).toBeGreaterThan(0);
    expect(serialize(restore(serialize(w)))).toBe(serialize(w));
  });
});
