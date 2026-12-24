import { expect, test } from "vitest";
import {
  createWorld,
  member,
  projectView,
  restore,
  scientistName,
  serialize,
  setScenario,
  step,
  STORY,
  storyAssistant,
  storyCash,
  storyCast,
  storyLoss,
  storyPresent,
  storyScene,
  storyStakes,
  yearAt,
  type StoriesState,
} from "../packages/engine";
import type { World } from "../packages/contracts";
import { advanceTo } from "../apps/web/advance";

const career = (seed = "stories", start: "standard" | "university" = "standard") => {
  const w = createWorld(seed, 1, true, true, [0]);
  setScenario(w, start);
  return w;
};
const state = (w: World): StoriesState => w.labs[0].features!.stories!;
const kinds = (w: World) => w.labs[0].inbox.map((n) => n.kind);
/** Steps on until a story waits; the reserve is topped up, so only stories are under test. */
const untilStory = (w: World) => {
  for (let i = 0; i < 200 && !w.labs[0].features?.stories?.pending; i++) {
    w.labs[0].cash = 1e6;
    step(w);
  }
  return state(w).pending!;
};

test("the first story comes after the opening weeks and stops the clock", () => {
  const w = career();
  while (w.t < STORY.first - 1) step(w);
  expect(state(w).pending).toBeUndefined();
  const pending = untilStory(w);
  expect(pending.at).toBeGreaterThanOrEqual(STORY.first);
  expect(pending.at).toBeLessThan(STORY.first + 12);
  expect(w.labs[0].inbox.find((n) => n.kind === "story")!.score).toBeGreaterThanOrEqual(90);
  expect(w.labs[0].life!.invitation).toBeUndefined();
});

test("a targeted advance stops when a story arrives", () => {
  const w = career();
  while (!w.labs[0].features?.stories?.pending) advanceTo(w, "event");
  expect(state(w).pending!.at).toBe(w.t);
});

test("small lectures pay a fee without a decision or news", () => {
  const w = career();
  while (w.t < 13) step(w);
  const fees = w.labs[0].ledger.filter(([, kind]) => kind === "visit");
  expect(fees.length).toBe(1);
  expect(fees[0][2]).toBeGreaterThan(0);
  expect(member(w.labs[0].institute, 0).fame).toBe(1);
  expect(kinds(w)).not.toContain("invitation");
});

test("a decision applies its price once and replays from the save", () => {
  const w = career();
  const { at, id } = untilStory(w);
  const before = w.labs[0].cash;
  const cash = storyCash(w.labs[0], storyScene(id).choices[0].now.cash);
  step(w, { type: "story", n: at, i: 0 });
  expect(w.labs[0].cash).toBe(before + cash);
  expect(state(w)).toMatchObject({ log: [{ id, i: 0, cash }] });
  expect(state(w).pending).toBeUndefined();
  expect(() => step(w, { type: "story", n: at, i: 0 })).toThrow();
});

test("a career with stories is restored from its commands alone", () => {
  const w = career("replay");
  for (let i = 0; i < 160 && !w.labs[0].dead; i++) {
    const pending = w.labs[0].features?.stories?.pending;
    if (pending) step(w, { type: "story", n: pending.at, i: storyScene(pending.id).lapse });
    step(w);
  }
  expect(state(w).log.length).toBeGreaterThan(2);
  const again = restore(serialize(w));
  expect(state(again)).toEqual(state(w));
  expect(serialize(again)).toBe(serialize(w));
});

test("only an exact answer to the waiting story is accepted", () => {
  const w = career();
  const { at, id } = untilStory(w);
  const size = storyScene(id).choices.length;
  for (const bad of [
    { n: at, i: size },
    { n: at, i: -1 },
    { n: at, i: 0.5 },
    { n: at + 1, i: 0 },
    { n: at },
    { i: 0 },
    { n: at, i: 0, q: 1 },
  ])
    expect(() => step(w, { type: "story", ...bad } as never)).toThrow();
  expect(state(w).pending!.id).toBe(id);
});

test("a choice the institute cannot pay for is refused", () => {
  const w = career();
  untilStory(w);
  const s = state(w);
  s.pending = { id: "landlord", at: w.t, due: w.t + 6 };
  w.labs[0].cash = 10;
  expect(() => step(w, { type: "story", n: w.t, i: 0 })).toThrow();
  step(w, { type: "story", n: w.t, i: 1 });
  expect(w.labs[0].cash).toBe(10);
});

test("without an answer the stated choice stands after the deadline", () => {
  const w = career();
  const { due, id } = untilStory(w);
  while (w.t <= due) step(w);
  expect(state(w).pending).toBeUndefined();
  expect(state(w).log[0]).toMatchObject({ id, i: storyScene(id).lapse, lapsed: true });
  expect(state(w).log[0].cash).toBeGreaterThanOrEqual(0);
  expect(kinds(w)).toContain("storyLapsed");
});

test("the consequence comes in its time and remembers the decision", () => {
  const w = career();
  untilStory(w);
  state(w).pending = { id: "brewer", at: w.t, due: w.t + 6 };
  step(w, { type: "story", n: w.t, i: 1 });
  const [{ at }] = state(w).later;
  const years = (at - w.t) / 52;
  expect(years).toBeGreaterThanOrEqual(1);
  expect(years).toBeLessThanOrEqual(3);
  state(w).later[0].at = w.t + 1;
  step(w);
  const [entry] = state(w).log;
  expect(entry.back).toMatchObject({ at: w.t, branch: 0 });
  expect(entry.back!.cash).toBeGreaterThan(0);
  expect(entry.open).toBeUndefined();
  expect(kinds(w)).toContain("storyEcho");
});

test("a follow-up scene belongs to the decision it came from", () => {
  const w = career();
  untilStory(w);
  state(w).pending = { id: "exhibit", at: w.t, due: w.t + 6 };
  step(w, { type: "story", n: w.t, i: 0 });
  state(w).later[0].at = w.t + 1;
  step(w);
  expect(state(w).pending).toMatchObject({ id: "exhibit2", up: 0 });
  step(w, { type: "story", n: w.t, i: 1 });
  expect(state(w).log[1]).toMatchObject({ id: "exhibit2", up: 0 });
});

test("a story closes quietly when its person has left", () => {
  const w = career("people", "university");
  untilStory(w);
  const l = w.labs[0];
  const person = member(l.institute, l.staff[1]).id;
  state(w).pending = { id: "glass", at: w.t, due: w.t + 6, person };
  l.staff = l.staff.filter((_, i) => i !== 1);
  step(w);
  expect(state(w).log[0]).toMatchObject({ id: "glass", i: -1, person, cash: 0 });
  expect(state(w).pending?.id).not.toBe("glass");
});

test("real scientists never appear in invented scenes", () => {
  const w = career("cast", "university");
  const l = w.labs[0];
  const [, first, second] = l.staff.map((slot) => member(l.institute, slot));
  expect(storyCast(l, {}).length).toBe(2);
  l.institute.historical = { [first.id]: { ...first, slot: 1 }, [second.id]: { ...second, slot: 2 } };
  expect(storyCast(l, {})).toEqual([]);
});

test("an assistant plays the part when no fictional colleague is there", () => {
  const l = career().labs[0];
  const person = storyAssistant(0.5);
  expect(storyPresent(l, person)).toBe(true);
  expect(storyPresent(l, 3)).toBe(false);
  expect(storyStakes({ cash: -1, mood: -10, fame: 3 }, person)).toEqual({ cash: -1, team: -5 });
  expect(storyStakes({ mood: -10 }, 1)).toEqual({ mood: -10 });
  expect(storyAssistant(0.999)).not.toBe(storyAssistant(0));
  for (const chance of [0, 0.3, 0.999]) expect(scientistName(storyAssistant(chance))).not.toContain("undefined");
});

test("a consequence cannot empty the reserve", () => {
  const w = career();
  const l = w.labs[0];
  l.cash = 0;
  expect(storyLoss(l, -5)).toBe(0);
  l.cash = 1e6;
  expect(storyLoss(l, -5)).toBe(storyCash(l, -5));
});

test("a career from before the rules keeps its waiting invitation and then gets stories", () => {
  const w = career("older", "university");
  w.renewalStart = 1e6;
  for (let i = 0; i < 15 && !w.labs[0].life!.invitation; i++) step(w);
  expect(w.labs[0].life!.invitation).toBeDefined();
  expect(w.labs[0].features?.stories).toBeUndefined();
  w.renewalStart = w.log.length;
  const again = restore(serialize(w));
  step(again);
  expect(again.labs[0].life!.invitation).toBeDefined();
  expect(state(again).pending).toBeUndefined();
  step(again, { type: "visit", i: 1 });
  expect(again.labs[0].ledger.at(-1)![1]).toBe("visit");
  untilStory(again);
  expect(yearAt(again.t)).toBe(1900);
  expect(projectView(again, 0).lab.features!.stories!.pending).toBeDefined();
});

test.each([
  ["long", 2026],
  ["second", 1930],
  ["third", 1930],
] as const)("career %s never tells the same story twice", (seed, until) => {
  const w = career(seed, "university");
  const l = w.labs[0];
  while (yearAt(w.t) < until) {
    l.cash = 1e6;
    const pending = l.features?.stories?.pending;
    if (pending) {
      const { choices } = storyScene(pending.id);
      step(w, { type: "story", n: pending.at, i: pending.at % choices.length });
    }
    step(w);
  }
  const { log } = state(w);
  const roots = log.filter((e) => e.up === undefined);
  expect(new Set(log.map((e) => e.id)).size).toBe(log.length);
  expect(roots.length).toBeGreaterThan(until > 2000 ? 40 : 15);
  for (const e of log) {
    const { from, to } = storyScene(e.id);
    if (from !== undefined) expect(yearAt(e.at) >= from && yearAt(e.at) <= to! + 1, e.id).toBe(true);
    if (e.back) expect(e.back.at).toBeGreaterThan(e.at);
  }
}, 120_000);
