import type { Lab, Paper, World } from "../../contracts";
import { random } from "../math";
import { chapterGoals, measureChapter, type ChapterGoal } from "./chaptersMeasure";

const YEAR = 52.18;
/** The lab's own record is read over this many weeks. */
const RECORD = 417;

/** Goals a chapter can offer: one about the science, one about the institute, one about its name. */
const THEMES: readonly (readonly [ChapterGoal[], ChapterGoal[], ChapterGoal[]])[] = [
  [["priority", "rigor"], ["breadth", "school"], ["cited", "lead"]],
  [["verify", "priority"], ["breadth", "school"], ["prize", "lead"]],
  [["fresh", "rigor"], ["school", "breadth"], ["cited", "prize"]],
  [["priority", "fresh"], ["modern", "breadth"], ["prize", "lead"]],
  [["fresh", "rigor", "top"], ["school", "modern"], ["cited", "lead"]],
  [["priority", "fresh"], ["modern", "breadth"], ["prize", "lead"]],
  [["fresh", "rigor", "top"], ["school", "breadth"], ["cited", "prize"]],
  [["priority", "verify"], ["modern", "school"], ["lead", "prize"]],
  [["fresh", "rigor"], ["breadth", "modern"], ["prize", "cited"]],
  [["priority", "top"], ["school", "breadth"], ["lead", "prize"]],
  [["verify", "fresh"], ["breadth", "modern"], ["prize", "lead"]],
  [["priority", "rigor"], ["school", "modern"], ["cited", "lead"]],
  [["fresh", "top"], ["breadth", "school"], ["prize", "lead"]],
  [["verify", "priority"], ["modern", "school"], ["cited", "prize"]],
];

/** What a determined lab manages in a year, and the smallest and largest sensible target. */
const PACE: Record<ChapterGoal, { early: number; late: number; min: number; max: number }> = {
  priority: { early: 1, late: 0.45, min: 2, max: 10 },
  fresh: { early: 2.6, late: 1.1, min: 3, max: 24 },
  verify: { early: 0.55, late: 0.2, min: 2, max: 8 },
  rigor: { early: 1.1, late: 0.5, min: 3, max: 14 },
  top: { early: 0.7, late: 0.55, min: 2, max: 9 },
  breadth: { early: 0.6, late: 0.55, min: 3, max: 6 },
  school: { early: 1.8, late: 0.9, min: 4, max: 17 },
  modern: { early: 0.4, late: 0.25, min: 2, max: 5 },
  lead: { early: 20, late: 36, min: 52, max: 312 },
  cited: { early: 3, late: 0.55, min: 3, max: 30 },
  prize: { early: 1, late: 0.35, min: 2, max: 9 },
};
/** Share of the target taken from the lab's own recent record. */
const OWN = 0.5;
/** The record moves the target within these bounds of the era's pace. */
const RANGE = [0.6, 1.5] as const;

/** Target for `weeks` weeks from `t`, from the era's pace and the lab's own record. */
export function chapterTarget(
  goal: ChapterGoal,
  weeks: number,
  t: number,
  papers: Paper[],
  lab: Pick<Lab, "ledger" | "institute">,
  a = 0,
): number {
  const { early, late, min, max } = PACE[goal];
  const age = Math.min(1, t / YEAR / 40);
  const base = early + (late - early) * age;
  const span = Math.min(t, RECORD);
  let rate = base;
  // Standing and variety do not add up over time, and a young lab has no record.
  if (span >= RECORD / 2 && !["lead", "breadth", "modern", "school"].includes(goal)) {
    const own = measureChapter(goal, { papers, lab, start: t - span, since: 1900 + (t - span) / YEAR, led: [] }, a);
    const record = Math.min(base * RANGE[1], Math.max(base * RANGE[0], (own * YEAR) / span));
    rate = base * (1 - OWN) + record * OWN;
  }
  const raw = rate * (weeks / YEAR);
  const target = goal === "lead" ? Math.round(raw / 13) * 13 : Math.round(raw);
  return Math.min(max, Math.max(min, target));
}

/** Three goals of different kinds; one the lab chose before gives way to its alternative. */
export function chapterOffers(
  w: World,
  l: Lab,
  papers: Paper[],
  i: number,
  end: number,
  since: number,
  before: readonly number[],
): [goal: number, target: number][] {
  const last = before.length ? chapterGoals[before[before.length - 1]] : undefined;
  return THEMES[i].map((theme, k) => {
    const pool = theme.filter((g) => g !== last);
    const goal = pool[Math.floor(random(w.seed, "chapter-goal", since, k) * pool.length)];
    return [chapterGoals.indexOf(goal), chapterTarget(goal, end - w.t, w.t, papers, l)];
  });
}
