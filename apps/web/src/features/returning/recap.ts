import { reviewCriteria, type View } from "../../../../../packages/engine";
import type { Command, News, Project } from "../../../../../packages/contracts";
import { ready } from "../../game/advance";
import { nextStep, type NextStep } from "../../game/nextStep";
import { newsByArrival, ownPapers, pendingDecisions, type Decision } from "../../game/selectors";

/** A break of this length deserves a reminder of where things stood. */
export const ABSENCE = 4 * 3600 * 1000;
const MAX_PROJECTS = 3;
const MAX_NEWS = 3;
const MAX_DECISIONS = 3;

export type LastSeen = { at: number; career: string };
export function parseSeen(x: unknown): LastSeen | null {
  const o = (x ?? {}) as Partial<LastSeen>;
  return Number.isFinite(o.at) && typeof o.career === "string" ? { at: o.at!, career: o.career } : null;
}

/** Milliseconds away when the same career is opened after a long break, otherwise null. */
export function absence(seen: LastSeen | null, career: string, now: number): number | null {
  if (!seen || seen.career !== career) return null;
  const away = now - seen.at;
  return away >= ABSENCE ? away : null;
}

/** Largest whole unit of a break, for "3 days". */
export function awayFor(ms: number): { n: number; unit: "hour" | "day" | "month" } {
  const hours = Math.floor(ms / 3600000);
  if (hours < 24) return { n: hours, unit: "hour" };
  const days = Math.floor(hours / 24);
  return days < 60 ? { n: days, unit: "day" } : { n: Math.floor(days / 30), unit: "month" };
}

export type RecapProject = {
  q: number;
  status: "active" | "ready" | "paused" | "review";
  /** Readings taken and needed for the first journal. */
  done: number;
  needed: number;
  /** Week the review ends. */
  due?: number;
};
export type Recap = {
  projects: RecapProject[];
  moreProjects: number;
  news: News[];
  decisions: Decision[];
  moreDecisions: number;
  papers: number;
  step: NextStep | null;
};

const STATUS = ["active", "paused", "review"];
function projectState(v: View, p: Project): RecapProject {
  const { target } = reviewCriteria(v.science, p, 0);
  return {
    q: p.q,
    status: p.status === "review" ? "review" : p.status === "paused" ? "paused" : ready(v, p) ? "ready" : "active",
    done: Math.min(target, p.data.length),
    needed: target,
    ...(p.status === "review" ? { due: p.due } : {}),
  };
}

/** News that tell nothing after a break. */
const ROUTINE = new Set(["welcome", "reading", "era", "opened", "resumed"]);

export function recapOf(v: View, acts: Command[]): Recap {
  const projects = v.lab.projects.filter((p) => STATUS.includes(p.status));
  const closeness = (p: RecapProject) => (p.status === "ready" ? 2 : p.status === "review" ? 1 : p.done / Math.max(1, p.needed));
  const states = projects.map((p) => projectState(v, p)).sort((a, z) => closeness(z) - closeness(a));
  const decisions = pendingDecisions(v, acts);
  return {
    projects: states.slice(0, MAX_PROJECTS),
    moreProjects: Math.max(0, states.length - MAX_PROJECTS),
    news: newsByArrival(v)
      .filter((n) => n.source === v.lab.id && !ROUTINE.has(n.kind))
      .slice(0, MAX_NEWS),
    decisions: decisions.slice(0, MAX_DECISIONS),
    moreDecisions: Math.max(0, decisions.length - MAX_DECISIONS),
    papers: ownPapers(v).length,
    step: nextStep(v, acts),
  };
}

/**
 * Extension point: another feature may add one short, already translated line
 * ("A student is waiting for your answer"), or null while it has nothing to say.
 */
export type RecapLine = (v: View, pick: (text: string) => string) => string | null;
const extra: RecapLine[] = [];
export function addRecapLine(line: RecapLine): void {
  extra.push(line);
}
export const recapLines = (v: View, pick: (text: string) => string): string[] =>
  extra.flatMap((line) => line(v, pick) ?? []);
