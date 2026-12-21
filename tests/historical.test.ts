import { test, expect } from "vitest";
import {
  createWorld,
  setScenario,
  enableHistory,
  historicalChoices,
  historicalOptions,
  archive,
  step,
  quote,
  acceptance,
  historyWeek,
  yearEnd,
  yearAt,
  restore,
  serialize,
  teamFactor,
  reviewRisk,
  journalPolicy,
  reviewDuration,
  journalFor,
  projectView,
  validateCommand,
} from "../packages/engine";
import type { Project } from "../packages/contracts";
function start(field = 0) {
  const w = createWorld("history", 1, true, true, [field]);
  setScenario(w, "standard");
  enableHistory(w);
  return w;
}
type Career = ReturnType<typeof start>;
function act(
  w: Career,
  k: string,
  d = 0,
  i = historicalOptions(w.labs[0], w.t, k)[0],
) {
  step(w, { type: "history", i, d });
  return i;
}
function turn(w: Career, y: number) {
  w.t = yearEnd(y - 1) + 1;
  historyWeek(
    w,
    () => {},
    () => {},
  );
}
const paper = (): Project => ({
  status: "published",
  q: 0,
  d: 0,
  m: 0,
  j: 0,
  team: [0],
  effort: 1,
  data: [],
  due: 0,
  revised: false,
});
test("historical career choices replay across fields, old logs stay unchanged", () => {
  for (let field = 0; field < 5; field++) {
    const w = start(field),
      l = w.labs[0];
    expect(new Set(l.history!.rivals).size).toBe(w.labs.length);
    for (const k of ["ACC", "ETH", "ECO", "UNI", "EDU", "COM", "JRN"])
      act(w, k);
    for (let i = 0; i < 55; i++) step(w);
    expect(restore(serialize(w))).toEqual(w);
    expect(l.history!.supplier).toBeUndefined();
  }
  const w = createWorld("legacy", 1, true, true, [0]);
  setScenario(w, "standard");
  expect(restore(serialize(w)).labs[0].history).toBeUndefined();
});
test("trade, wartime restrictions and funding relief change engine quotes", () => {
  const w = start(),
    l = w.labs[0];
  turn(w, 1916);
  expect(l.history!.embargo).toBe(true);
  const before = quote(l, w.t, 0, 1);
  expect(before.weeks).toBe(12);
  act(w, "POL");
  act(w, "COM");
  expect(quote(l, w.t, 0, 1).weeks).toBeLessThan(8);
  expect(quote(l, w.t, 0, 1).price).toBeLessThan(before.price);
  turn(w, 1930);
  expect(l.history!.crisis).toBe(true);
  const a = acceptance(l, 1, w.t);
  act(w, "ECO");
  expect(acceptance(l, 1, w.t)).toBeGreaterThan(a);
});
test("partner, training, safety, ethics and public opinion interact", () => {
  const w = start(),
    l = w.labs[0];
  l.council = { students: [{ mentor: 0, due: 26 }] };
  const speed = teamFactor(l, [0], 0, true);
  act(w, "UNI");
  act(w, "EDU");
  expect(l.council.students![0].due).toBeLessThan(26);
  expect(l.council.guest).toBeDefined();
  expect(teamFactor(l, [0], 0, true)).toBeGreaterThan(speed);
  act(w, "ACC");
  act(w, "ETH");
  expect(l.safeUntil).toBe(52);
  expect(l.trust).toBe(1);
  turn(w, 1925);
  act(w, "SOC", 1);
  expect(l.trust).toBe(1);
});
test("publication policy, nomination, licensing and transfer limits", () => {
  const w = start(),
    l = w.labs[0];
  const j = act(w, "JRN");
  expect(journalFor(l, 0)).toBe(j);
  expect(journalFor(l, 1)).toBeUndefined();
  expect(reviewDuration(j, 8)).toBe(journalPolicy(j).journal);
  expect(reviewRisk({ ...paper(), historic: j }, 0)).toBeGreaterThan(
    reviewRisk(paper(), 0),
  );
  expect(historicalChoices(l, 0, -1)).toEqual([]);
  l.projects.push(paper());
  l.rep = 100;
  act(w, "AWD");
  expect(l.history!.awards).toHaveLength(1);
  const royalty = historicalChoices(l, 0, -1)[0].royalty!;
  act(w, "COM");
  act(w, "PAT");
  expect(l.history!.deals[0].royalty).toBeGreaterThan(royalty);
  let payments = 0;
  for (w.t = 1; w.t <= 117; w.t++)
    historyWeek(
      w,
      (k) => {
        if (k === "licence") payments++;
      },
      () => {},
    );
  expect(payments).toBe(8);
  expect(historicalChoices(l, w.t, -1)).toEqual([]);
  l.projects.push({ ...paper(), q: 1 });
  act(w, "PAT", 1);
  expect(l.history!.deals[1].royalty).toBe(0);
});
test("each dated event offers two choices, no replay or future records", () => {
  const w = start(),
    l = w.labs[0];
  for (let y = 1900; y <= 2026; y++) {
    if (y > 1900) turn(w, y);
    expect(yearAt(w.t)).toBe(y);
    for (const i of l.history!.pending) {
      expect(archive[i].start).toBeLessThanOrEqual(y);
      const choices = historicalChoices(l, w.t, i);
      expect(choices).toHaveLength(2);
      for (const e of choices)
        expect(
          Object.values(e)
            .filter((n) => typeof n === "number")
            .every(Number.isFinite),
        ).toBe(true);
    }
  }
  expect(l.history!.decisions.some((d) => d.automatic)).toBe(true);
  const fresh = start(),
    i = act(fresh, "COM");
  for (const candidate of [
    i,
    10000,
    -2,
    archive.findIndex((r) => r.start === 1901),
  ])
    expect(
      validateCommand(projectView(fresh, 0), {
        type: "history",
        i: candidate,
        d: 0,
      }),
    ).toBe(false);
});
