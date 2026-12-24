import {
  chapterChangeable,
  chapterClosable,
  chapterGoals,
  chapterMastery,
  chapterProgress,
  chapterYears,
  yearAt,
  CHAPTER_CHANGE,
  CHAPTER_DEFAULT,
  type ChapterGoal,
  type ChapterNow,
  type ChapterProgress,
  type ChapterRecord,
  type View,
} from "../../../../../packages/engine";
import { demo } from "../../../../../packages/content";
import { CHAPTERS, GOALS, HEADS, WORDS } from "./content";

const WEEKS_IN_YEAR = 52;
/** A rival group gets a new head after these years. */
const HANDOVER = [1930, 1961, 1991, 2027, 2041, 2071];

export type ChapterStanding = {
  now: ChapterNow;
  index: number;
  from: number;
  to: number;
  progress?: ChapterProgress;
  /** Next number to aim for: the target, then half as much again each time. */
  aim: number;
  reached: boolean;
  closable: boolean;
  changeable: boolean;
  weeksLeft: number;
  /** Weeks until the first goal is taken by default. */
  weeksToDecide: number;
  changeUntil: number;
};

/** The running chapter as the player sees it; undefined before the first paper. */
export function chapterStanding(v: View): ChapterStanding | undefined {
  const now = v.renewed ? v.lab.features?.chapters?.now : undefined;
  if (!now) return undefined;
  const progress = chapterProgress(now, v.lab, v.papers);
  const target = progress?.target ?? 0;
  const count = progress?.count ?? 0;
  const [from, to] = chapterYears[now.i];
  return {
    now,
    index: now.i,
    from,
    to,
    progress,
    aim: nextAim(count, target),
    reached: now.stage >= 3,
    closable: chapterClosable(now, v.t),
    changeable: chapterChangeable(now, v.t),
    weeksLeft: Math.max(0, now.end - v.t),
    weeksToDecide: Math.max(0, now.start + CHAPTER_DEFAULT - v.t),
    changeUntil: now.start + CHAPTER_CHANGE,
  };
}

/** After the target there is always a further mark, so play never runs out of one. */
export function nextAim(count: number, target: number): number {
  if (count < target || !target) return target;
  let aim = chapterMastery(target);
  const step = Math.max(1, aim - target);
  while (aim <= count) aim += step;
  return aim;
}

export const chapterRecords = (v: View): ChapterRecord[] =>
  v.renewed ? (v.lab.features?.chapters?.done ?? []) : [];

/** Week the first chapter of this career opened; undefined before the first paper. */
export const chaptersSince = (v: View): number | undefined =>
  chapterRecords(v)[0]?.start ?? (v.renewed ? v.lab.features?.chapters?.now?.start : undefined);

/** Reached goals leave an object on the shelf, oldest first. */
export const chapterTrophies = (v: View): ChapterGoal[] =>
  chapterRecords(v).filter((r) => r.level >= 2).map((r) => chapterGoals[r.goal]);

/** The laboratory's furniture follows the chapter, also when it opened a little early. */
export function roomYear(v: View): number {
  const now = v.renewed ? v.lab.features?.chapters?.now : undefined;
  return Math.max(yearAt(v.t), now ? chapterYears[now.i][0] : 0);
}

export const goalText = (goal: number) => GOALS[chapterGoals[goal]];
export const chapterText = (i: number) => CHAPTERS[i];
export const spanOf = (r: { start: number; end: number }) => `${yearAt(r.start)}–${yearAt(r.end - 1)}`;

export type Rival = { group: string; head: string; manner: string };
export function rivalOf(a: number, t: number): Rival {
  const head = HEADS[a] ?? HEADS[1];
  const n = HANDOVER.filter((year) => yearAt(t) >= year).length;
  return { group: demo.labs[a], head: head.names[n], manner: head.manner };
}

/** 0 they lead, 1 level, 2 you lead. */
export const mood = (you: number, them: number): 0 | 1 | 2 => (you === them ? 1 : you > them ? 2 : 0);
/** Line from the rival: phase 0 and 1 are letters, 2 is what the newspaper quotes. */
export const rivalWords = (a: number, phase: 0 | 1 | 2, you: number, them: number): string =>
  (WORDS[a] ?? WORDS[1])[phase][mood(you, them)];

/** Whole years while there are at least two, then weeks. */
export const timeLeft = (weeks: number): { years: number } | { weeks: number } =>
  weeks >= 2 * WEEKS_IN_YEAR ? { years: Math.floor(weeks / WEEKS_IN_YEAR) } : { weeks };

/** Trades with one unit are clearer in weeks or plain counts, so ratios stay within 0 and 1. */
export const ratio = (n: number, of: number): number => (of > 0 ? Math.min(1, n / of) : 0);
