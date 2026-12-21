import { test, expect } from "vitest";
import {
  createWorld,
  step,
  serialize,
  restore,
  projectView,
  yearEnd,
} from "../packages/engine";
import { goalRecord, replicationTopic } from "../apps/web/src/game/goals";
const solo = () => createWorld("1900", 1, true, true);
const record = (w: ReturnType<typeof solo>) => goalRecord(projectView(w, 0));
test("badges remember week zero, staff departures and actual attendance and construction", () => {
  const w = solo();
  expect(record(w).total).toBe(0);
  step(w, { type: "grant", i: 0 });
  step(w, { type: "hire", i: 1 });
  step(w, { type: "dismiss", i: 1 });
  step(w, { type: "conference", i: 0 });
  step(w, { type: "expand" });
  expect(record(w).total).toBe(2);
  expect(record(w).badges[1].earned).toBe(0);
  const due = w.labs[0].institute!.events[0].due;
  while (w.t < due) step(w);
  expect(record(w).badges[4].earned).toBe(due);
  expect(record(w).badges[6].earned).toBe(8);
  expect(record(restore(serialize(w)))).toEqual(record(w));
});
test("all eight badges and ten challenges survive delegation, replay and expired alliances", () => {
  const w = createWorld("g3", 1, true, true, [0]);
  step(w, { type: "hire", i: 1 });
  step(w, { type: "dismiss", i: 1 });
  step(w, { type: "delegate", i: 2026, m: 0, x: 1 });
  const r = record(w);
  expect(r.total).toBe(8);
  expect(r.eras).toHaveLength(10);
  // The 1991 talk depends on drawn meeting fields, so the delegated manager
  // may miss a period or two; replay must still reproduce the record exactly.
  expect(
    r.eras.filter((e) => e.earned !== undefined).length,
  ).toBeGreaterThanOrEqual(8);
  expect(r.current?.start).toBe(2021);
  expect(record(restore(serialize(w)))).toEqual(r);
}, 90000);
test("period boundaries, incomplete outcomes and rivals do not inflate achievement totals", () => {
  const w = solo(),
    l = w.labs[0],
    t = yearEnd(1914);
  l.ledger.push([t, "grant", 1], [t + 1, "grant", 1]);
  w.t = t + 1;
  expect(record(w).current?.count).toBe(1);
  l.institute!.events.push({
    host: 1,
    kind: "letter",
    sent: t,
    due: t + 1,
    person: 0,
    q: 0,
    outcome: "declined",
  });
  // Old enough to have reached the player under the era's literature lag (INF).
  w.papers.push({
    a: 1,
    t: t - 10,
    q: 0,
    p: 1,
    j: 0,
    groups: 2,
    refs: [],
    verification: true,
  });
  expect(record(w).total).toBe(1);
  expect(replicationTopic(projectView(w, 0))).toBe(0);
  w.departments = [1];
  expect(replicationTopic(projectView(w, 0))).toBeUndefined();
  w.t = yearEnd(1929) + 1;
  expect(record(w).eras[1].earned).toBeUndefined();
  expect(record(w).current?.start).toBe(1930);
  expect(record(createWorld()).eras).toEqual([]);
});
