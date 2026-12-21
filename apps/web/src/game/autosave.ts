// Shared by the worker and the client: why time stopped, and when to back up.
import type { News } from "../../../../packages/contracts";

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
