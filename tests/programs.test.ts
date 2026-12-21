import { expect, test } from "vitest";
import {
  breakRate,
  createWorld,
  step,
  legalActions,
  projectView,
  restore,
  serialize,
  member,
  programFees,
  protectedWeek,
  budgetPreview,
} from "../packages/engine";
import {
  citationIndex,
  failedRepeat,
} from "../apps/web/src/game/citationIndex";
import type { Paper } from "../packages/contracts";
import { b } from "../packages/content";
import { pendingCall } from "../apps/web/src/game/delegation";
const fixture = () => {
  const w = createWorld("ops", 1, true, true, [0]);
  const lab = w.labs[0];
  const acts = () => legalActions(projectView(w, 0));
  const open = acts().find((c) => c.type === "open" && c.d! >= 0)!;
  step(w, open);
  const q = open.q!;
  const p = lab.projects[0];
  const play = (type: string) => {
    const action = acts().find(
      (c) => c.type === type && (c.q === q || c.q === undefined),
    );
    expect(action, type).toBeDefined();
    step(w, action!);
  };
  return { w, lab, p, q, play, acts };
};
test("failed repeats require earlier positive references from another lab", () => {
  const a: Paper = {
    q: 1,
    a: 1,
    j: 0,
    t: 2,
    p: b.pre,
    verification: false,
    groups: 1,
    refs: [],
  };
  const r = { ...a, a: 2, t: 3, p: 0.2, refs: ["1/1"] };
  for (const source of [a, { ...a, t: 3 }, { ...a, p: 0.1 }, { ...a, q: 2 }]) {
    expect(failedRepeat(r, citationIndex([source, r]))).toBe(source === a);
  }
});
test("followed papers respect arrival, read state and open access", () => {
  const { w, lab, play, q, acts } = fixture();
  play("follow");
  const paper: Paper = {
    q,
    a: 1,
    j: 0,
    t: 0,
    p: 0.3,
    verification: false,
    groups: 1,
    refs: [],
  };
  w.papers.push(paper);
  lab.inbox.push({
    id: 600,
    source: 1,
    kind: "published",
    q,
    t: 0,
    arrival: 0,
    score: 70,
  });
  expect(projectView(w, 0).lab.inbox.some((n) => n.id === 600)).toBe(false);
  expect(acts().some((c) => c.type === "readTopic")).toBe(false);
  paper.openAccess = true;
  expect(projectView(w, 0).lab.inbox.some((n) => n.id === 600)).toBe(true);
  play("readTopic");
  expect(acts().some((c) => c.type === "readTopic")).toBe(false);
  play("unfollow");
  expect(lab.watching?.[q]).toBeUndefined();
});
test("blind work, outreach, audits, preprint and basic funding replay", () => {
  const { w, lab, p, play, acts } = fixture();
  play("follow");
  play("blind");
  play("outreach");
  play("audit");
  play("basicCall");
  expect(
    budgetPreview(projectView(w, 0), 54).some((row) => row.support > 0),
  ).toBe(true);
  expect(protectedWeek(lab, 52)).toBe(true);
  expect(protectedWeek(lab, 53)).toBe(false);
  step(w);
  expect(p.effort).toBe(0);
  for (let i = 0; i < 3; i++) play("shared");
  expect(acts().some((c) => c.type === "submit")).toBe(false);
  play("declaration");
  play("preprint");
  play("openAccess");
  expect(acts().some((c) => c.type === "preprint")).toBe(false);
  step(w);
  expect(lab.call).toBeDefined();
  step(w);
  expect(lab.call).toBeUndefined();
  expect(lab.ledger.filter((r) => r[1] === "basicCall")).toHaveLength(1);
  expect(restore(serialize(w))).toEqual(w);
});
test("facility booking charges the project once and delivers a separate reading", () => {
  const { w, lab, p, play, acts } = fixture();
  if (lab.devices.length < 2) play("buy");
  const before = p.spent!;
  play("facilityCall");
  play("declaration");
  play("facilityBooking");
  expect(p.spent).toBe(before + programFees.facilityBooking);
  expect(acts().some((c) => c.type === "facilityBooking")).toBe(false);
  step(w);
  expect(p.data.some((r) => r.g.startsWith("center/"))).toBe(false);
  step(w);
  expect(p.data.filter((r) => r.g.startsWith("center/"))).toHaveLength(1);
  expect(lab.fundedTopics).toEqual([p.q]);
  expect(restore(serialize(w))).toEqual(w);
});
test("a scholarship reinvests exactly one royalty", () => {
  const { lab, p, play, acts } = fixture();
  p.status = "published";
  p.royalty = 4500;
  const founder = member(lab.institute!, 0);
  const skill = founder.skill,
    cash = lab.cash;
  play("scholarship");
  expect(founder.skill).toBe(Math.min(20, skill + 2));
  expect(lab.cash).toBe(cash - 4500);
  expect(acts().some((c) => c.type === "scholarship")).toBe(false);
});

test("withdrawing restores submission without losing readings and audit prices expire", () => {
  const { w, lab, p, play, acts } = fixture();
  const risk = breakRate(lab, lab.devices[p.d].model, 1);
  play("audit");
  expect(breakRate(lab, lab.devices[p.d].model, 1)).toBe(risk / 2);
  expect(breakRate(lab, lab.devices[p.d].model, 53)).toBe(risk);
  play("basicCall");
  play("shared");
  play("withdrawCall");
  expect(p.data).toHaveLength(1);
  expect(acts().some((c) => c.type === "submit")).toBe(true);
  expect(restore(serialize(w))).toEqual(w);
});
test("optional policies stay out of classic saves", () => {
  const w = createWorld();
  const actions = legalActions(projectView(w, 0));
  expect(
    actions.some(
      (c) => Object.hasOwn(programFees, c.type) || c.type === "follow",
    ),
  ).toBe(false);
});

test("delegation only flags missing manual steps for the funded project", () => {
  const { lab, p, q } = fixture();
  expect(pendingCall(lab)).toBeUndefined();
  lab.call = { q, type: "facilityCall" };
  p.status = "paused";
  expect(pendingCall(lab)).toEqual({
    q,
    paused: true,
    declaration: true,
    booking: true,
  });
  p.status = "active";
  lab.call.approval = 2;
  expect(pendingCall(lab)?.booking).toBe(true);
  p.reservedUntil = 3;
  expect(pendingCall(lab)).toBeUndefined();
  delete p.reservedUntil;
  p.data.push({ g: "center/1", y: 1, s: 1, t: 3 });
  expect(pendingCall(lab)).toBeUndefined();
});
