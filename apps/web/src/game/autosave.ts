// Shared by the worker and the client: why time stopped, and when to back up.
import type { News } from "../../../../packages/contracts";
import { PACE_YEAR, staffAvailable, yearAt, type View } from "../../../../packages/engine";

/** Event groups the player can exclude from auto-pause (Settings › Time). */
export type StopReason = "breakdown" | "decision" | "rival" | "cash" | "other";
export const STOP_REASONS: StopReason[] = [
  "breakdown",
  "decision",
  "rival",
  "cash",
  "other",
];

const DECISIONS = new Set([
  "historic",
  "invitation",
  "flood",
  "revision",
  "rejected",
  "offer",
  "contract",
  "left",
  "story",
  "chapterOpen",
  "bondReply",
  "rescueOpen",
  "rescueWarn",
]);
const CASH = new Set(["low", "bankrupt", "tight"]);

/** Classifies a critical news item for the auto-pause settings. */
export function stopReason(n: Pick<News, "kind" | "source">, self: number): StopReason {
  if (n.kind === "bankrupt") return "other"; // Game over always stops.
  if (n.source !== self) return "rival";
  if (n.kind === "broken") return "breakdown";
  if (DECISIONS.has(n.kind)) return "decision";
  if (CASH.has(n.kind)) return "cash";
  return "other";
}

/** Weight from which news pauses time while it runs towards a research target. */
export const STOP_WEIGHT = 90;
/** Late in a career these are routine: the next report tells them, time goes on. */
const LATE_ROUTINE = new Set(["published", "joint", "raceWin", "raceDraw", "raceLoss"]);
/** These wait for somebody free to act on them; until then the project's next stop is enough. */
const NEEDS_STAFF = new Set(["rejected", "revision"]);

type Own = Pick<News, "kind" | "source" | "score">;
type Now = Pick<View, "t" | "renewed" | "lab">;
const isLate = (n: Own, v: Now) =>
  !!v.renewed && yearAt(v.t) >= PACE_YEAR && n.source === v.lab.id;

/** News that no longer pauses time once the institute is established (from 1920). */
export const isRoutine = (n: Own, v: Now) =>
  isLate(n, v) &&
  (LATE_ROUTINE.has(n.kind) ||
    (NEEDS_STAFF.has(n.kind) && !v.lab.staff.some((i) => staffAvailable(v.lab, i))));

/** Whether news pauses a run towards a target, or continuous play. */
export const pausesTime = (n: Own, v: Now) =>
  !isRoutine(n, v) && (n.score >= STOP_WEIGHT || (n.kind === "era" && isLate(n, v)));

/** True when a multiple of `every` weeks lies in (from, to]. */
export const crossed = (from: number, to: number, every: number) =>
  every > 0 && Math.floor(to / every) > Math.floor(from / every);

export type PauseOn = Record<StopReason, boolean>;
export const ALL_PAUSES: PauseOn = {
  breakdown: true,
  decision: true,
  rival: true,
  cash: true,
  other: true,
};

/** Whether a stop should pause time under the player's settings. */
export function shouldPause(reasons: StopReason[] | undefined, on: PauseOn) {
  // Stops without a reason (loads, errors, delegation) always pause.
  if (!reasons?.length) return true;
  return reasons.some((r) => on[r]);
}
