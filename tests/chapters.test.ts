import { expect, test } from "vitest";
import {
  chapterAt,
  chapterClosable,
  chapterGoals,
  chapterMastery,
  chapterProgress,
  chapterYears,
  createWorld,
  legalActions,
  projectView,
  restore,
  serialize,
  step,
  yearAt,
  CHAPTER_CHANGE,
  CHAPTER_DEFAULT,
  type ChapterNow,
} from "../packages/engine";
import { HISTORY_CHAPTERS } from "../packages/engine";
import type { Command, World } from "../packages/contracts";
import { nextStep } from "../apps/web/src/game/nextStep";

const FIRST_PAPER_LIMIT = 120;

/** Plays one advised move, or a week. */
function play(w: World): void {
  const view = projectView(w, 0);
  const acts = legalActions(view);
  const find = (type: string, q?: number) => acts.find((c) => c.type === type && (q === undefined || c.q === q));
  const n = nextStep(view, acts);
  const command: Command | undefined =
    find("grant") ??
    find("revise") ??
    (n?.kind === "start" ? find("open", n.q) : n?.kind === "submit" ? find("submit", n.q) : undefined);
  step(w, command);
}
function opened(seed = "chapters"): World {
  const w = createWorld(seed, 1, true, true, [0]);
  for (let i = 0; i < FIRST_PAPER_LIMIT && !w.labs[0].features?.chapters; i++) play(w);
  return w;
}
const stateOf = (w: World) => w.labs[0].features!.chapters!;
const nowOf = (w: World): ChapterNow => stateOf(w).now!;
const weeks = (w: World, n: number) => {
  for (let i = 0; i < n; i++) step(w);
};
const kinds = (w: World) => w.labs[0].inbox.map((n) => n.kind);
/** Keeps an idle test career solvent. */
const fund = (w: World) => void (w.labs[0].cash = 1e9);

test("the chapters cover every year once, in stretches of 7 to 16 years until 2026", () => {
  expect(chapterYears[0][0]).toBe(1900);
  expect(chapterYears[HISTORY_CHAPTERS - 1][1]).toBe(2026);
  expect(chapterYears.at(-1)![1]).toBe(2100);
  chapterYears.forEach(([from, to], i) => {
    if (i) expect(from).toBe(chapterYears[i - 1][1] + 1);
    expect(to - from + 1).toBeGreaterThanOrEqual(7);
    expect(to - from + 1).toBeLessThanOrEqual(i < HISTORY_CHAPTERS ? 16 : 30);
  });
});

test("the first chapter opens with the first paper and stops play", () => {
  const w = opened();
  expect(w.papers.some((p) => !p.a)).toBe(true);
  expect(yearAt(w.t)).toBe(1900);
  const now = nowOf(w);
  expect(now.start).toBe(w.t);
  expect(new Set(now.offers.map(([goal]) => goal)).size).toBe(3);
  for (const [goal, target] of now.offers) {
    expect(chapterGoals[goal]).toBeDefined();
    expect(Number.isInteger(target) && target > 0).toBe(true);
  }
  expect(now.rival).toBeGreaterThan(0);
  expect(w.labs[0].inbox.find((n) => n.kind === "chapterOpen")?.score).toBeGreaterThanOrEqual(90);
});

test("a choice can be changed only for a while and is checked strictly", () => {
  const w = opened();
  fund(w);
  const choose = (i: number): Command => ({ type: "chapter", x: 0, i });
  for (const bad of [
    { type: "chapter" },
    { type: "chapter", x: 0 },
    { type: "chapter", x: 0, i: 3 },
    { type: "chapter", x: 0, i: 0.5 },
    { type: "chapter", x: 0, i: 0, q: 1 },
    { type: "chapter", x: 1 },
    { type: "chapter", x: 2, i: 0 },
  ] as Command[])
    expect(() => step(w, bad)).toThrow();
  step(w, choose(1));
  expect(nowOf(w).pick).toBe(1);
  expect(() => step(w, choose(1))).toThrow();
  step(w, choose(2));
  expect(nowOf(w).pick).toBe(2);
  while (w.t < nowOf(w).start + CHAPTER_CHANGE) step(w);
  expect(() => step(w, choose(0))).toThrow();
});

test("an undecided player gets the first goal, which can be confirmed or changed", () => {
  const w = opened();
  fund(w);
  weeks(w, CHAPTER_DEFAULT);
  expect(nowOf(w)).toMatchObject({ pick: 0, auto: true });
  expect(kinds(w)).toContain("chapterDefault");
  step(w, { type: "chapter", x: 0, i: 0 });
  expect(nowOf(w).pick).toBe(0);
  expect(nowOf(w).auto).toBeUndefined();
});

test("an idle career passes from chapter to chapter without a week in between", () => {
  const w = opened();
  while (stateOf(w).done.length < 3) {
    fund(w);
    step(w);
    expect(nowOf(w)).toBeDefined();
  }
  const { done } = stateOf(w);
  done.slice(1).forEach((r, i) => expect(r.start).toBe(done[i].end));
  done.forEach((r) => expect(r.level).toBeLessThan(2));
  expect(kinds(w).filter((k) => k === "chapterLetter").length).toBeGreaterThanOrEqual(2);
});

test("the rival's number comes from its published papers", () => {
  const w = opened();
  fund(w);
  step(w, { type: "chapter", x: 0, i: 0 });
  weeks(w, 200);
  const now = nowOf(w);
  const p = chapterProgress(now, w.labs[0], projectView(w, 0).papers)!;
  const published = projectView(w, 0).papers.filter((r) => r.a === now.rival && r.t > now.start);
  expect(p.papers[1]).toBe(published.length);
});

test("a reached goal pays once, and only near the end may the chapter be closed early", () => {
  const w = opened();
  fund(w);
  step(w, { type: "chapter", x: 0, i: 0 });
  const now = nowOf(w);
  now.offers[0] = [chapterGoals.indexOf("school"), 1];
  const train = () => legalActions(projectView(w, 0)).find((c) => c.type === "train" || c.type === "study");
  for (let i = 0; i < 80 && now.stage < 3; i++) step(w, train());
  expect(now.stage).toBeGreaterThanOrEqual(3);
  expect(chapterClosable(now, w.t)).toBe(false);
  expect(() => step(w, { type: "chapter", x: 1 })).toThrow();
  while (!chapterClosable(now, w.t)) {
    fund(w);
    step(w);
  }
  const ledger = w.labs[0].ledger.length;
  step(w, { type: "chapter", x: 1 });
  const [record] = stateOf(w).done;
  expect(record.level).toBeGreaterThanOrEqual(2);
  expect(record.count).toBeGreaterThanOrEqual(record.target);
  expect(w.labs[0].ledger.slice(ledger).filter(([, kind]) => kind === "chapterGrant")).toHaveLength(1);
  expect(nowOf(w)).toMatchObject({ i: 1, start: record.end });
});

test("the last chapter runs to the end of the career", () => {
  const last = { i: chapterYears.length - 1, pick: 0, stage: 4, end: 100 } as ChapterNow;
  expect(chapterClosable(last, 99)).toBe(false);
  expect(chapterClosable({ ...last, i: 3 }, 99)).toBe(true);
});

test("an older career joins the running chapter, or the next when it is nearly over", () => {
  const saved = JSON.parse(serialize(opened("older")));
  delete saved.renewalStart;
  const w = restore(JSON.stringify(saved));
  expect(w.labs[0].features?.chapters).toBeUndefined();
  step(w);
  expect(nowOf(w)).toMatchObject({ i: 0, start: w.t });
  const at = (year: number) => Math.round((year - 1900) * 52.18);
  expect(chapterAt(at(1934))).toBe(4);
  expect(chapterAt(at(1945))).toBe(5);
  expect(chapterAt(at(2026))).toBe(HISTORY_CHAPTERS);
});

test("a career with chapter commands is replayed exactly", () => {
  const w = opened("replay");
  step(w, { type: "chapter", x: 0, i: 2 });
  for (let i = 0; i < 150; i++) play(w);
  const saved = serialize(w);
  const again = restore(saved);
  expect(serialize(again)).toBe(saved);
  expect(again.labs[0].features).toEqual(w.labs[0].features);
});

test("rivals and careers without a solo player have no chapters", () => {
  const w = opened();
  expect(w.labs.slice(1).every((l) => !l.features?.chapters)).toBe(true);
  expect(projectView(w, 1).lab.features?.chapters).toBeUndefined();
});

test("mastery asks for half as much again", () => {
  expect([1, 2, 5, 9].map(chapterMastery)).toEqual([2, 3, 8, 14]);
});
