import type { Command, Lab, Paper, World } from "../../contracts";
import { b } from "../../content";
import { futureWeek, lastWeek, yearAt, yearEnd } from "../career";
import { incomeFactor } from "../edition";
import { encourage } from "../operations";
import { member } from "../academy";
import { random } from "../math";
import { literatureLag } from "../society";
import type { Feature, FeatureHooks } from "./types";
import {
  chapterGoals,
  duelGoal,
  leaders,
  measureChapter,
  standingsPoints,
  STANDINGS_WEEKS,
  type ChapterGoal,
  type Evidence,
} from "./chaptersMeasure";
import { chapterOffers, chapterTarget } from "./chaptersPlan";

export * from "./chaptersMeasure";
export { chapterTarget } from "./chaptersPlan";

/** First and last year of each chapter; together they cover the whole career. */
export const chapterYears = [
  [1900, 1907],
  [1908, 1914],
  [1915, 1921],
  [1922, 1929],
  [1930, 1945],
  [1946, 1960],
  [1961, 1975],
  [1976, 1990],
  [1991, 2000],
  [2001, 2010],
  [2011, 2026],
  [2027, 2040],
  [2041, 2070],
  [2071, 2100],
] as const;
/** Chapters of a career that ends in 2026; the rest need the choice to go on. */
export const HISTORY_CHAPTERS = 11;
export const chapterCount = (w: { future?: boolean }): number =>
  w.future ? chapterYears.length : HISTORY_CHAPTERS;

/** Weeks until an unanswered choice takes the first goal on the list. */
export const CHAPTER_DEFAULT = 8;
/** Weeks after the start in which the goal can still be changed. */
export const CHAPTER_CHANGE = 26;
/** A reached goal may close the chapter this long before its last week. */
export const CHAPTER_EARLY = 104;
/** With less time than this left, a career starts with the next chapter. */
const SHORTEST = 104;
/** Share of the chapter after which the rival writes. */
const LETTERS = [0.4, 0.78] as const;
/** Half of the target still earns a mention and a small sum. */
const PARTIAL = 0.5;
/** Raised target for a goal that is reached with time to spare. */
export const chapterMastery = (target: number) => Math.ceil(target * 1.5);

/** 0 missed, 1 partly, 2 reached, 3 surpassed. */
export type ChapterLevel = 0 | 1 | 2 | 3;
/** Awards are paid in tens of the shown currency. */
const ROUND_SUM = 1000;
/** Raw money as a share of the opening budget, reputation and morale by level. */
const REWARDS = [
  { money: 0, rep: 0, morale: 2 },
  { money: 0.02, rep: 1, morale: 4 },
  { money: 0.07, rep: 4, morale: 10 },
  { money: 0.1, rep: 6, morale: 14 },
] as const;

export type ChapterLetter = { t: number; phase: 0 | 1; you: number; them: number };
export type ChapterNow = {
  /** Index into `chapterYears`. */
  i: number;
  start: number;
  end: number;
  rival: number;
  /** Goal index and target, three to choose from. */
  offers: [goal: number, target: number][];
  /** Chosen offer; absent while the player has not decided. */
  pick?: number;
  /** The goal was taken by default. */
  auto?: true;
  /** Weeks each lab has led the standings in this chapter. */
  led: number[];
  /** Milestones already reported: thirds, the target, the raised target. */
  stage: number;
  letters: ChapterLetter[];
  /** Reputation at the start. */
  rep: number;
};
export type ChapterRecord = {
  i: number;
  start: number;
  end: number;
  goal: number;
  target: number;
  count: number;
  level: ChapterLevel;
  rival: number;
  /** What the two institutes are compared by: yours, theirs. */
  duel: [number, number];
  papers: [number, number];
  /** Money, reputation gained by the award, reputation gained in all. */
  money: number;
  rep: number;
  gained: number;
};
/** Each era as a chapter: a chosen goal, a rival and a finale. */
export type ChaptersState = { now?: ChapterNow; done: ChapterRecord[] };

const lastWeekOf = (i: number) =>
  Math.min(yearEnd(chapterYears[i][1]) + 1, (i < HISTORY_CHAPTERS ? lastWeek : futureWeek) - 1);
/** The history and the future each end a career, so their last chapter runs to its end. */
const isFinale = (i: number) => i === HISTORY_CHAPTERS - 1 || i === chapterYears.length - 1;

/** Papers the player can read, reaching back to `since`; the same rule as the view. */
function readable(w: World, since: number): Paper[] {
  const lag = literatureLag(w.edition === 2, yearAt(w.t));
  let i = w.papers.length;
  while (i > 0 && w.papers[i - 1].t > since) i--;
  return w.papers.slice(i).filter((p) => !p.a || p.openAccess || p.t + lag <= w.t);
}

const evidenceOf = (now: ChapterNow, lab: Evidence["lab"], papers: Paper[]): Evidence => ({
  papers,
  lab,
  start: now.start,
  since: chapterYears[now.i][0],
  led: now.led,
});

export type ChapterProgress = {
  goal: ChapterGoal;
  target: number;
  count: number;
  /** The same count for the rival, or both labs' papers when theirs is private. */
  duel: [number, number];
  papers: [number, number];
};

/** Standing of the chosen goal; undefined until there is one. */
export function chapterProgress(
  now: ChapterNow,
  lab: Evidence["lab"],
  papers: Paper[],
  pick = now.pick,
): ChapterProgress | undefined {
  const offer = pick === undefined ? undefined : now.offers[pick];
  if (!offer) return undefined;
  const e = evidenceOf(now, lab, papers);
  const goal = chapterGoals[offer[0]];
  const pair = (k: ChapterGoal | "papers"): [number, number] => [measureChapter(k, e), measureChapter(k, e, now.rival)];
  return { goal, target: offer[1], count: measureChapter(goal, e), duel: pair(duelGoal(goal)), papers: pair("papers") };
}

/** The goal is reached, the end is near and another chapter follows: the player may close it. */
export const chapterClosable = (now: ChapterNow | undefined, t: number): boolean =>
  !!now && !isFinale(now.i) && now.pick !== undefined && now.stage >= 3 && now.end - t <= CHAPTER_EARLY;

export const chapterChangeable = (now: ChapterNow | undefined, t: number): boolean =>
  !!now && now.stage < 3 && (now.pick === undefined || t < now.start + CHAPTER_CHANGE);

/** The living lab with the strongest recent record that was not the last rival. */
function chooseRival(w: World, papers: Paper[], last?: number): number {
  const points = standingsPoints(papers, w.labs.length, w.t);
  const others = w.labs.slice(1).filter((l) => !l.dead).map((l) => l.id);
  const fresh = others.filter((a) => a !== last);
  const pool = fresh.length ? fresh : others.length ? others : [1];
  const ranked = [...pool].sort((x, y) => points[y] - points[x] || x - y);
  return ranked.length > 1 && random(w.seed, "chapter-rival", w.t) < 0.35 ? ranked[1] : ranked[0];
}

function begin(w: World, l: Lab, s: ChaptersState, i: number, hooks: FeatureHooks): void {
  if (i >= chapterCount(w)) return;
  const end = lastWeekOf(i);
  const history = readable(w, -1);
  s.now = {
    i,
    start: w.t,
    end,
    rival: chooseRival(w, history, s.done.at(-1)?.rival),
    offers: chapterOffers(w, l, history, i, end, chapterYears[i][0], s.done.map((r) => r.goal)),
    led: w.labs.map(() => 0),
    stage: 0,
    letters: [],
    rep: l.rep,
  };
  hooks.news("chapterOpen", 94);
}

function levelOf(count: number, target: number): ChapterLevel {
  if (count >= chapterMastery(target)) return 3;
  if (count >= target) return 2;
  return count >= target * PARTIAL ? 1 : 0;
}

function close(w: World, l: Lab, s: ChaptersState, hooks: FeatureHooks): void {
  const now = s.now!;
  const p = chapterProgress(now, l, readable(w, now.start))!;
  const level = levelOf(p.count, p.target);
  const reward = REWARDS[level];
  const money = Math.round((b.cash * reward.money * incomeFactor(l, yearAt(w.t))) / ROUND_SUM) * ROUND_SUM;
  s.done.push({
    i: now.i,
    start: now.start,
    end: w.t,
    goal: now.offers[now.pick!][0],
    target: p.target,
    count: p.count,
    level,
    rival: now.rival,
    duel: p.duel,
    papers: p.papers,
    money,
    rep: reward.rep,
    gained: l.rep - now.rep,
  });
  delete s.now;
  if (money) hooks.book("chapterGrant", money);
  l.rep += reward.rep;
  for (const slot of l.staff) encourage(member(l.institute, slot), reward.morale);
  hooks.news("chapterEnd", 94);
  begin(w, l, s, now.i + 1, hooks);
}

const MILESTONES = [1 / 3, 2 / 3, 1, 1.5] as const;

/** Reports thirds quietly; the target itself stops the clock. */
function report(l: Lab, now: ChapterNow, count: number, target: number, hooks: FeatureHooks): void {
  let stage = now.stage;
  while (stage < MILESTONES.length && count >= Math.ceil(target * MILESTONES[stage])) stage++;
  if (stage === now.stage) return;
  now.stage = stage;
  if (stage < 3) {
    for (const slot of l.staff) encourage(member(l.institute, slot), 2);
    hooks.news("chapterStage", 80);
  } else hooks.news(stage === 3 ? "chapterMet" : "chapterBest", stage === 3 ? 94 : 88);
}

function write(w: World, now: ChapterNow, duel: [number, number], hooks: FeatureHooks): void {
  const phase = now.letters.length as 0 | 1;
  if (phase >= LETTERS.length) return;
  if (w.t < now.start + (now.end - now.start) * LETTERS[phase]) return;
  now.letters.push({ t: w.t, phase, you: duel[0], them: duel[1] });
  hooks.news("chapterLetter", 82);
}

/** The chapter a career joins now: the running one, or the next if it is nearly over. */
export function chapterAt(t: number, future = false): number {
  const count = chapterCount({ future });
  const i = chapterYears.slice(0, count).findIndex((_, n) => lastWeekOf(n) - t >= SHORTEST);
  return i < 0 ? count : i;
}

export const chapters: Feature = {
  valid(v, c: Command) {
    const now = v.lab.features?.chapters?.now;
    if (!now) return false;
    const keys = Object.keys(c).length;
    if (c.x === 1) return keys === 2 && chapterClosable(now, v.t);
    return (
      c.x === 0 && keys === 3 && Number.isInteger(c.i) && c.i! >= 0 && c.i! < now.offers.length &&
      (c.i !== now.pick || !!now.auto) && chapterChangeable(now, v.t)
    );
  },
  act(w, l, c, hooks) {
    const s = l.features!.chapters!;
    if (c.x === 1) return close(w, l, s, hooks);
    s.now!.pick = c.i;
    delete s.now!.auto;
  },
  week(w, l, hooks) {
    const s = l.features?.chapters;
    if (!s) {
      if (!w.papers.some((p) => !p.a) || chapterAt(w.t, w.future) >= chapterCount(w)) return;
      const fresh: ChaptersState = { done: [] };
      l.features = { ...l.features, chapters: fresh };
      return begin(w, l, fresh, chapterAt(w.t, w.future), hooks);
    }
    // The first week after the choice to go on opens the next chapter.
    if (!s.now && w.future && w.t > lastWeek) begin(w, l, s, chapterAt(w.t, true), hooks);
    const now = s.now;
    if (!now) return;
    const papers = readable(w, Math.min(now.start, w.t - STANDINGS_WEEKS));
    for (const a of leaders(standingsPoints(papers, w.labs.length, w.t))) now.led[a]++;
    if (now.pick === undefined && w.t >= now.start + CHAPTER_DEFAULT) {
      now.pick = 0;
      now.auto = true;
      hooks.news("chapterDefault", 80);
    }
    if (w.t >= now.end) {
      now.pick ??= 0;
      return close(w, l, s, hooks);
    }
    const p = chapterProgress(now, l, papers);
    if (!p) return;
    report(l, now, p.count, p.target, hooks);
    write(w, now, p.duel, hooks);
  },
};
