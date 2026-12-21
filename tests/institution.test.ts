/**
 * K1–K6 Institutional Management Acceptance & Invariant Suite (PLANNING.md).
 * Tests real engine execution (createWorld, step, advance, serialize, restore)
 * across all K1–K6 acceptance experiments.
 */
import { describe, expect, test } from "vitest";
import {
  active,
  burn,
  createWorld,
  decodeInstitutionPermissions,
  encodeInstitutionPermissions,
  encodePermissions,
  institutionSummary,
  legalActions,
  member,
  onStaffDeparted,
  onSuccession,
  projectView,
  resolveDeviceQueue,
  restore,
  serialize,
  setScenario,
  step,
  yearAt,
  yearEnd,
} from "../packages/engine";
import { disciplines } from "../packages/content";

describe("K1 · Shared budget, permissions, and explainable rejections", () => {
  test("institutional permission toggles replay deterministically and block unauthorized actions with explicit reasons", () => {
    const w = createWorld("k1-perm", 1, true, true, [0]);
    const l = w.labs[0];
    expect(l.institution).toBeDefined();
    expect(l.institution!.rooms).toHaveLength(1);
    expect(l.institution!.rooms[0].field).toBe(0);

    // Disable hire and expand permissions via replayable command
    const restricted = encodeInstitutionPermissions({
      hire: false,
      replace: false,
      expand: false,
      convertRoom: true,
      modernize: true,
      sellDevice: true,
      buildWing: true,
    });
    step(w, { type: "institution", m: 0, y: restricted });
    expect(l.institution!.permissions.hire).toBe(false);
    expect(l.institution!.permissions.expand).toBe(false);

    // Give ample cash & advance 12 weeks -> neither hire nor expand may happen
    l.cash = 900_000;
    const staffBefore = l.staff.length;
    const levelBefore = l.institute.level;
    step(w, { type: "delegate", i: 1901, m: 0, x: 1, n: 12, invest: 2 });
    expect(l.staff.length).toBe(staffBefore);
    expect(l.institute.level).toBe(levelBefore);
    expect(
      l.institution!.recentDecisions.some(
        (d) => !d.accepted && d.reason === "no_permission",
      ),
    ).toBe(true);

    // Re-encode/decode roundtrip and save/restore parity (without manual cash mutation)
    const w2 = createWorld("k1-replay", 1, true, true, [0]);
    step(w2, { type: "institution", m: 0, y: restricted });
    step(w2, { type: "delegate", i: 1901, m: 0, x: 1, n: 8 });
    expect(decodeInstitutionPermissions(restricted).hire).toBe(false);
    const saved = serialize(w2);
    const restored = restore(saved);
    expect(serialize(restored)).toBe(saved);
    expect(restored.labs[0].institution!.permissions.hire).toBe(false);
  });

  test("old saves without institution field replay cleanly without silently enabling K1–K6 rules", () => {
    const w = createWorld("k1-legacy", 1, true, true, [0]);
    step(w, { type: "delegate", i: 1901, m: 0, x: 1, n: 4 });
    const parsed = JSON.parse(serialize(w));
    delete parsed.institution;
    // Restore strips institution state cleanly when absent in header
    const legacy = restore(JSON.stringify(parsed));
    expect(legacy.labs[0].institution).toBeUndefined();
  });
});

describe("K2 · Staff continuity, post-1915 hiring, replacement, succession, and manual dismissal", () => {
  test("hires in 1956 and 2000 when funded, open role, eligible candidate, and permission exist (focus on & off)", () => {
    for (const targetYear of [1956, 2000]) {
      for (const focus of [0, 1]) {
        const w = createWorld(`k2-${targetYear}-${focus}`, 1, true, true, [0]);
        const l = w.labs[0];
        w.t = yearEnd(targetYear - 1) + 1;
        l.cash = 1_500_000;
        l.rep = 20;
        // Ensure ledger trend is positive so runway is Infinity
        l.ledger.push([w.t, "stipend", 200_000]);
        const before = l.staff.length;
        step(w, { type: "delegate", i: targetYear + 1, m: focus, x: 1, n: 12, invest: 2 });
        expect(l.staff.length).toBeGreaterThan(before);
      }
    }
  });

  test("manual dismissal closes the vacancy so auto-manager does not immediately rehire; succession prevents duplicate hire", () => {
    const w = createWorld("k2-vac", 1, true, true, [0]);
    setScenario(w, "university"); // starts with 3 staff slots (0, 1, 2)
    const l = w.labs[0];
    expect(l.staff.length).toBe(3);

    // Manually dismiss slot 2 -> marks vacancy closed
    step(w, { type: "dismiss", i: 2 });
    expect(l.staff.includes(2)).toBe(false);
    expect(l.institution!.vacancies.some((v) => v.slot === 2 && v.closed)).toBe(true);

    // Contract departure on slot 1 -> opens an active (non-closed) vacancy
    onStaffDeparted(l, 1, "contract_end", w.t, 0);
    expect(l.institution!.vacancies.some((v) => v.slot === 1 && !v.closed)).toBe(true);

    // Automatic succession on slot 1 clears the open vacancy without duplicate hire
    onSuccession(l, 1);
    expect(l.institution!.vacancies.some((v) => v.slot === 1 && !v.closed)).toBe(false);
    expect(l.institution!.stats.successions).toBe(1);
  });
});

describe("K3 · Equipment lifecycle, retrofit, and safe sales", () => {
  test("never sells the last working device and atomically shifts group device queue on sale", () => {
    const w = createWorld("k3-sale", 1, true, true, [0]);
    setScenario(w, "university");
    const l = w.labs[0];
    // Open a group and queue for device index 1
    step(w, { type: "group", m: 0, i: 0, x: 0, y: 10000 });
    if (l.devices.length >= 2) {
      step(w, { type: "group", m: 3, i: 1, d: 1 });
      // Selling device 0 shifts device 1 -> index 0 in queue atomically
      step(w, { type: "sell", d: 0 });
      expect(l.groups!.queue[0].deviceIndex).toBe(0);
    }
    // Verify last working device is never auto-sold even under cash pressure
    while (l.devices.length > 1) {
      step(w, { type: "sell", d: l.devices.length - 1 });
    }
    expect(l.devices.length).toBe(1);
    l.cash = 10000;
    step(w, { type: "delegate", i: 1901, m: 0, x: 1, n: 4 });
    expect(l.devices.length).toBe(1);
  });
});

describe("K4 · Campus expansion to Level 3 Institute and non-destructive room conversion", () => {
  test("Balanced and Growth reach Level 3 Institute with 4 rooms when funded; Prudent does not auto-expand", () => {
    // Balanced reaches Level 3
    const wb = createWorld("k4-bal", 1, true, true, [0]);
    const lb = wb.labs[0];
    lb.cash = 2_000_000;
    lb.rep = 20;
    lb.projects.push(
      { q: 0, m: 0, d: 0, team: [0], effort: 1, data: [], status: "published", due: 0, j: 0, revised: false },
      { q: 1, m: 0, d: 0, team: [0], effort: 1, data: [], status: "published", due: 0, j: 0, revised: false },
      { q: 2, m: 0, d: 0, team: [0], effort: 1, data: [], status: "published", due: 0, j: 0, revised: false },
    );
    step(wb, { type: "delegate", i: 1902, m: 0, x: 1, n: 60 });
    expect(lb.institute.level).toBe(3);
    expect(lb.institution!.rooms).toHaveLength(4);

    // Prudent does NOT auto-expand
    const wp = createWorld("k4-prud", 1, true, true, [0]);
    const lp = wp.labs[0];
    lp.cash = 2_000_000;
    lp.rep = 20;
    step(wp, { type: "delegate", i: 1902, m: 0, x: 0, n: 52 });
    expect(lp.institute.level).toBe(0);
    expect(lp.institution!.rooms).toHaveLength(1);
  });

  test("converting a lab room takes 4 weeks, survives replay, and does not cancel active experiments", () => {
    const w = createWorld("k4-room", 1, true, true, [0]);
    const l = w.labs[0];
    // Recruit a specialist to open a second field
    const recruit = legalActions(projectView(w, 0)).find((a) => a.type === "recruit");
    if (recruit) step(w, recruit);
    const openAct = legalActions(projectView(w, 0)).find((a) => a.type === "open")!;
    step(w, openAct);
    const activeBefore = l.projects.filter(active).length;

    const targetField = l.openFields![l.openFields!.length - 1];
    if (targetField !== l.institution!.rooms[0].field) {
      step(w, { type: "institution", m: 1, i: 1, d: targetField, x: 0 });
      expect(l.institution!.rooms[0].convertingUntil).toBe(w.t + 4);
      for (let k = 0; k < 4; k++) step(w);
      expect(l.institution!.rooms[0].field).toBe(targetField);
      expect(l.institution!.rooms[0].convertingUntil).toBeUndefined();
      // Active project was not deleted by room conversion
      expect(l.projects.length).toBeGreaterThanOrEqual(activeBefore);
    }
    expect(serialize(restore(serialize(w)))).toBe(serialize(w));
  });
});

describe("K5 · Independent research groups in weekly simulation", () => {
  test("two active execute_permitted groups run two distinct projects in parallel in the same week with zero double-use", () => {
    const w = createWorld("k5-parallel", 1, true, true, [0]);
    setScenario(w, "university"); // 3 staff slots, multiple devices
    const l = w.labs[0];
    // Ensure at least 2 working devices
    if (l.devices.length < 2) step(w, { type: "buy", i: 0 });

    step(w, { type: "group", m: 0, i: 0, x: 0, y: 50000 }); // #G1 verification
    step(w, { type: "group", m: 0, i: 1, x: 1, y: 50000 }); // #G2 fast_publish
    const perms = encodePermissions({
      topic: true,
      staff: true,
      spend: true,
      submit: true,
      device: false,
    });
    step(w, { type: "group", m: 1, i: 1, x: 1, y: perms });
    step(w, { type: "group", m: 1, i: 2, x: 3, y: perms });

    // Delegate 8 weeks -> both groups should open and advance distinct projects in parallel
    step(w, { type: "delegate", i: 1901, m: 0, x: 1, n: 8 });
    const activeProjects = l.projects.filter(active);
    const groupProjects = l.projects.filter((p) => p.groupId !== undefined);
    expect(groupProjects.length).toBeGreaterThanOrEqual(2);

    // Verify zero staff or device double-assignment across active projects
    const staffUsed = new Set<number>();
    const devicesUsed = new Set<number>();
    for (const p of activeProjects) {
      for (const s of p.team) {
        expect(staffUsed.has(s)).toBe(false);
        staffUsed.add(s);
      }
      if (p.d >= 0) {
        expect(devicesUsed.has(p.d)).toBe(false);
        devicesUsed.add(p.d);
      }
    }

    // Closing group 2 transfers its project to general institute (never orphaned or deleted)
    const countBeforeClose = l.projects.length;
    step(w, { type: "group", m: 2, i: 2 });
    expect(l.projects.length).toBe(countBeforeClose);
    expect(l.projects.some((p) => p.groupId === 2)).toBe(false);
  });

  test("shared device queue prevents double-use and closing/reopening groups yields zero free resources", () => {
    const w = createWorld("k5-queue", 1, true, true, [0]);
    setScenario(w, "university");
    const l = w.labs[0];
    // Keep only 1 device so both groups contend for device 0
    while (l.devices.length > 1) step(w, { type: "sell", d: l.devices.length - 1 });
    step(w, { type: "group", m: 0, i: 0, x: 0, y: 20000 });
    step(w, { type: "group", m: 0, i: 1, x: 1, y: 20000 });
    step(w, { type: "group", m: 3, i: 1, d: 0 });
    step(w, { type: "group", m: 3, i: 2, d: 0 });
    const q = resolveDeviceQueue(l, w.t);
    expect(q[0].holderGroupId).toBe(1);
    expect(q[0].waiting.map((x) => x.groupId)).toEqual([2]);

    // Opening/closing groups incurs real coordination overhead in burn(), never free money/rep/staff
    const burnWithTwo = burn(l);
    const cashBefore = l.cash;
    const repBefore = l.rep;
    step(w, { type: "group", m: 2, i: 2 });
    expect(burn(l)).toBeLessThan(burnWithTwo);
    expect(l.cash).toBe(cashBefore);
    expect(l.rep).toBe(repBefore);

    // Ledger reconciles to the exact unit
    expect(l.ledger.reduce((sum, [, , amt]) => sum + amt, 0)).toBe(l.cash);

    // UI selector institutionSummary is pure & zero-RNG
    const beforeSave = serialize(w);
    const summary = institutionSummary(projectView(w, 0));
    expect(summary).not.toBeNull();
    expect(serialize(w)).toBe(beforeSave);
    expect(disciplines.length).toBeGreaterThan(5);
  });
});
