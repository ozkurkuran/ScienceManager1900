import { useSyncExternalStore } from "react";
import { weekNumber, type Score } from "./challenge";
import { readRecord, writeRecord } from "./storage";

const KEY = "sm1900.challenge";
const MAX_WEEKS = 80;

export type Result = Score & { lab: string };
export type ChallengeLog = {
  /** Best result of each ISO week. */
  best: Record<string, Result>;
  /** Career whose result was already shown, and that result. */
  shown?: { career: string; id: string; result: Result };
  /** ISO week whose invitation the player put away. */
  hidden?: string;
};
const EMPTY: ChallengeLog = { best: {} };

const isCount = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0;
function readResult(x: unknown): Result | null {
  const o = (x ?? {}) as Partial<Result>;
  const { total, papers, evidence, reputation, cash, years, lab } = o;
  if (![total, papers, evidence, reputation, cash].every(isCount)) return null;
  if (!Array.isArray(years) || years.length > 10 || !years.every(isCount)) return null;
  if (typeof lab !== "string") return null;
  return {
    total: total!,
    papers: papers!,
    evidence: evidence!,
    reputation: reputation!,
    cash: cash!,
    years: [...years],
    bankrupt: o.bankrupt === true,
    lab: lab.slice(0, 40),
  };
}
/** Damaged entries are skipped, the rest of the history survives. */
export function parseLog(x: unknown): ChallengeLog {
  const o = (x ?? {}) as Partial<ChallengeLog>;
  const best: Record<string, Result> = {};
  for (const [id, value] of Object.entries(o.best ?? {})) {
    const result = readResult(value);
    if (result && weekNumber(id) !== null) best[id] = result;
  }
  const last = readResult(o.shown?.result);
  return {
    best,
    ...(last && typeof o.shown?.career === "string" && typeof o.shown.id === "string"
      ? { shown: { career: o.shown.career, id: o.shown.id, result: last } }
      : {}),
    ...(typeof o.hidden === "string" ? { hidden: o.hidden } : {}),
  };
}

/** Adds a finished career; a week keeps its best result. */
export function recordResult(log: ChallengeLog, id: string, career: string, result: Result): ChallengeLog {
  const old = log.best[id];
  const best = !old || result.total > old.total ? { ...log.best, [id]: result } : log.best;
  const kept = Object.entries(best)
    .sort(([a], [z]) => (a < z ? 1 : -1))
    .slice(0, MAX_WEEKS);
  return { ...log, best: Object.fromEntries(kept), shown: { career, id, result } };
}

/**
 * Consecutive weeks with a result, ending this week or last week: a week that
 * is still running never breaks the row.
 */
export function streak(log: ChallengeLog, current: string): number {
  const played = new Set(Object.keys(log.best).map(weekNumber));
  let n = weekNumber(current)!;
  if (!played.has(n)) n--;
  let count = 0;
  while (played.has(n - count)) count++;
  return count;
}

let cache: ChallengeLog | undefined;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= parseLog(readRecord(KEY)));
export function updateLog(change: (log: ChallengeLog) => ChallengeLog) {
  // Another tab may have written since: start from what is stored.
  cache = change(parseLog(readRecord(KEY)));
  writeRecord(KEY, cache);
  for (const listener of listeners) listener();
}
export const useChallengeLog = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot,
    () => EMPTY,
  );
