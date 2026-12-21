import { expect, test } from "vitest";
import { pilot } from "../packages/content";
import type { Project, Reading } from "../packages/contracts";
import {
  callRequirements,
  createWorld,
  deviceGroup,
  legalActions,
  projectView,
  resumeBlocks,
  reviewRisk,
  step,
  submissionBlocks,
} from "../packages/engine";
import {
  journalAssessment,
  researchOptions,
} from "../apps/web/src/game/researchAdvice";

const samples = (n: number, g: string, y = 0.65): Reading[] =>
  Array.from({ length: n }, (_, t) => ({ g, y, s: 0.6, t }));

test("journal guidance uses each topic’s review target and keeps revision separate from rejection", () => {
  const v = projectView(createWorld("1900", 1, true, true), 0);
  for (const [q, topic] of pilot.entries()) {
    const p = {
      q,
      revised: true,
      data: samples(topic.review + 2, "one"),
    } as Project;
    const first = journalAssessment(v, p, 0);
    const last = journalAssessment(v, p, 2);
    expect(first.criteria).toMatchObject({
      target: topic.review,
      requiresRevision: false,
    });
    expect(last.criteria).toMatchObject({
      target: topic.review + 2,
      missing: 0,
      weak: true,
      requiresRevision: true,
    });
    expect(last.factors.risk).toBe(reviewRisk(p, 2));
    expect(last.factors.risk).toBeCloseTo(first.factors.risk + 0.08);
  }
});

test("five runs from one set-up are eligible for Nova Acta but carry higher risk", () => {
  const w = createWorld("1900", 1, true, true, [1]);
  const v = projectView(w, 0);
  const q = pilot.findIndex(
    (topic) => topic.key.startsWith("BIO") && topic.review === 3,
  );
  expect(q).toBeGreaterThanOrEqual(0);
  const p = { q, revised: false, data: samples(5, "one") } as Project;
  expect(journalAssessment(v, p, 0)).toMatchObject({
    high: true,
    criteria: { missing: 0, requiresRevision: false },
    factors: {
      groups: 1,
      evidenceDiscount: 0,
      singleGroupPenalty: 0.09,
      readingDiscount: 0.04,
    },
  });
  expect(journalAssessment(v, p, 2)).toMatchObject({
    criteria: { missing: 0, weak: true, requiresRevision: true },
  });
  p.data[4].g = "common";
  expect(journalAssessment(v, p, 0)).toMatchObject({
    high: false,
    factors: { groups: 2, singleGroupPenalty: 0 },
  });
  p.data = samples(5, "one", -0.4);
  expect(journalAssessment(v, p, 0).factors.evidenceDiscount).toBeGreaterThan(
    0,
  );
});

test("shared reading guidance distinguishes a new group from a repeat", () => {
  const w = createWorld("1900", 1, true, true, [0]);
  const v = projectView(w, 0);
  const open = legalActions(v).find((c) => c.type === "open" && c.d! >= 0)!;
  step(w, open);
  const lab = w.labs[0];
  const p = lab.projects[0];
  const options = () => {
    const current = projectView(w, 0);
    return researchOptions(current, p, legalActions(current));
  };
  p.data = samples(5, deviceGroup(lab, p.d));
  expect(options()).toMatchObject({
    shared: true,
    facility: true,
    ownReadingAddsGroup: false,
  });
  p.data = samples(5, "common");
  expect(options()).toMatchObject({ shared: false, ownReadingAddsGroup: true });
  p.data = samples(5, `data/${lab.id}/${p.q}/0`);
  p.d = -1;
  expect(options()).toMatchObject({
    shared: true,
    facility: false,
    ownReadingAddsGroup: true,
  });
});

test("command blockers track a booked facility, grant requirements, a rejection and restart resources", () => {
  const w = createWorld("1900", 1, true, true, [0]);
  const lab = w.labs[0];
  const actions = () => legalActions(projectView(w, 0));
  step(
    w,
    actions().find((c) => c.type === "open" && c.d! >= 0)!,
  );
  const p = lab.projects[0];
  lab.call = { q: p.q, type: "facilityCall", approval: w.t + 1 };
  p.reservedUntil = w.t + 2;
  p.rejectedAt = 2;
  p.data = samples(2, "one");
  expect(callRequirements("basicCall", p).missingReadings).toBe(1);
  expect(callRequirements("facilityCall", p).missingFacility).toBe(true);
  expect(submissionBlocks(lab, p)).toEqual({
    call: lab.call,
    facilityDue: w.t + 2,
    readingsNeeded: 1,
  });
  expect(actions().some((c) => c.type === "submit")).toBe(false);
  delete lab.call;
  delete p.reservedUntil;
  p.data.push({ g: "center/0/0/2", t: 2, y: 0.4, s: 0.4 });
  expect(callRequirements("facilityCall", p).missingFacility).toBe(false);
  expect(actions().filter((c) => c.type === "submit")).toHaveLength(3);

  p.status = "paused";
  const other = { ...p, q: p.q + 1, status: "active" };
  lab.projects.push(other);
  lab.devices[p.d].broken = true;
  const cash = lab.cash;
  lab.cash = 0;
  expect(resumeBlocks(lab, p)).toMatchObject({
    broken: true,
    noStaff: true,
    occupiedBy: other.q,
  });
  expect(resumeBlocks(lab, p).cashNeeded).toBeGreaterThan(0);
  expect(actions().some((c) => c.type === "resume")).toBe(false);
  lab.cash = cash;
  lab.devices[p.d].broken = false;
  lab.projects.pop();
  expect(actions().some((c) => c.type === "resume" && c.q === p.q)).toBe(true);
});
