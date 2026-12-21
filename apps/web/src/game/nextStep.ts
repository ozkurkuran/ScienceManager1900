import type { Command } from "../../../../packages/contracts";
import type { View } from "../../../../packages/engine";
import { eligible, ready, type Goal } from "./advance";
import { startableTopic } from "./nextTopics";
import { freeStaff } from "./selectors";
import { unlockOptions } from "./unlockTopics";

/**
 * The one thing that moves the career forward now. Pending decisions have
 * their own queue; this covers what otherwise silently stalls a week.
 */
export type NextStep =
  | { kind: "submit"; q: number }
  | { kind: "resume"; q: number }
  | { kind: "start"; q: number }
  /** Out of topics: a hire or a device would open new ones. */
  | { kind: "unlock" }
  | { kind: "advance"; goal: Goal; q?: number };

export function nextStep(v: View, acts: Command[]): NextStep | null {
  if (v.over) return null;
  const projects = v.lab.projects;
  const submit = projects.find(
    (p) => ready(v, p) && acts.some((c) => c.type === "submit" && c.q === p.q),
  );
  if (submit) return { kind: "submit", q: submit.q };
  const paused = projects.find((p) => p.status === "paused");
  if (paused) return { kind: "resume", q: paused.q };
  if (freeStaff(v).length) {
    const q = startableTopic(v, acts);
    if (q !== undefined) return { kind: "start", q };
  }
  if (unlockOptions(v, acts).length) return { kind: "unlock" };
  return { kind: "advance", ...advanceTarget(v) };
}

/** Nearest research milestone; "Continue" always runs time towards it. */
export function advanceTarget(v: View): { goal: Goal; q?: number } {
  const projects = v.lab.projects;
  const running = projects.filter((p) => p.status === "active");
  const toReady = running.find((p) => eligible(v, p, "ready"));
  if (toReady) return { goal: "ready", q: toReady.q };
  const toReading = running.find((p) => eligible(v, p, "reading"));
  if (toReading) return { goal: "reading", q: toReading.q };
  const inReview = projects.find((p) => p.status === "review");
  if (inReview) return { goal: "review", q: inReview.q };
  return { goal: "event" };
}
