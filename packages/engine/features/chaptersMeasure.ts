import type { Lab, Paper } from "../../contracts";
import { b } from "../../content";
import { paperScore } from "../edition";
import { discipline, unlockYear } from "../career";

/**
 * What a chapter goal counts, in saved order: the state stores the index, so
 * new kinds go to the end.
 */
export const chapterGoals = [
  "priority",
  "fresh",
  "verify",
  "rigor",
  "top",
  "breadth",
  "school",
  "modern",
  "lead",
  "cited",
  "prize",
] as const;
export type ChapterGoal = (typeof chapterGoals)[number];

/** Goals read from the player's own books; the rival is then compared by papers. */
const PRIVATE: readonly ChapterGoal[] = ["school", "modern"];
export const duelGoal = (goal: ChapterGoal): ChapterGoal | "papers" =>
  PRIVATE.includes(goal) ? "papers" : goal;

const MODERN = ["buy", "prototype", "orderDevice", "retrofit"];

/** Everything a goal can be measured from; both the engine and the UI have it. */
export type Evidence = {
  /** Papers the player can read, in publication order. */
  papers: Paper[];
  lab: Pick<Lab, "ledger" | "institute">;
  /** Week the chapter began; later events count. */
  start: number;
  /** First calendar year whose questions count as new. */
  since: number;
  /** Weeks each lab has led the standings. */
  led: readonly number[];
};

function recent<T extends { t: number }>(rows: T[], start: number): T[] {
  let i = rows.length;
  while (i > 0 && rows[i - 1].t > start) i--;
  return rows.slice(i);
}

/** Counts a goal for one institute from the chapter's evidence. */
export function measureChapter(goal: ChapterGoal | "papers", e: Evidence, a = 0): number {
  if (goal === "lead") return e.led[a] ?? 0;
  if (goal === "prize") return e.lab.institute.prizes.filter((p) => p.lab === a && prizeWeek(p.year) > e.start).length;
  if (goal === "school" || goal === "modern") {
    if (a) return 0;
    const kinds = goal === "school" ? ["train"] : MODERN;
    let n = 0;
    for (let i = e.lab.ledger.length - 1; i >= 0 && e.lab.ledger[i][0] >= e.start; i--)
      if (kinds.includes(e.lab.ledger[i][1])) n++;
    return n;
  }
  const papers = recent(e.papers, e.start);
  if (goal === "cited")
    return papers.reduce((n, p) => n + (p.a === a ? 0 : p.refs.filter((r) => r.startsWith(a + "/")).length), 0);
  const own = papers.filter((p) => p.a === a);
  switch (goal) {
    case "papers":
      return own.length;
    case "priority":
      return own.filter((p) => p.priority).length;
    case "fresh":
      return own.filter((p) => unlockYear(p.q, true) >= e.since).length;
    case "verify":
      return own.filter((p) => p.verification).length;
    case "rigor":
      return own.filter((p) => p.groups >= 2 && p.p >= b.pre).length;
    case "top":
      return own.filter((p) => p.j === 2).length;
    case "breadth": {
      // One paper is a visit; two make a research line.
      const seen = own.map((p) => discipline(p.q));
      return new Set(seen.filter((code, i) => seen.indexOf(code) < i)).size;
    }
  }
}

/** Last week of the prize's year: the jury meets then. */
const prizeWeek = (year: number) =>
  Math.ceil((Date.UTC(year + 1, 0, 1) - Date.UTC(1900, 0, 1)) / 604800000) - 1;

/** The standings look back this far: five years of papers. */
export const STANDINGS_WEEKS = 260;

/** Quality-weighted papers of the last five years, plus half a point per citation. */
export function standingsPoints(papers: Paper[], labs: number, t: number): number[] {
  const points = Array.from({ length: labs }, () => 0);
  for (const p of recent(papers, t - STANDINGS_WEEKS)) {
    points[p.a] += paperScore(p);
    for (const ref of p.refs) {
      const cited = Number(ref.split("/")[0]);
      if (cited !== p.a && cited < labs) points[cited] += 0.5;
    }
  }
  return points;
}

/** Institutes at the head of the standings; more than one on a tie. */
export function leaders(points: readonly number[]): number[] {
  const best = Math.max(...points);
  return best > 0 ? points.flatMap((n, a) => (n === best ? [a] : [])) : [];
}
