import type { Command } from "../../../../packages/contracts";
import type { View } from "../../../../packages/engine";
import { eligible, ready, type Goal } from "./advance";
import { startableTopic } from "./nextTopics";
import { freeStaff } from "./selectors";

/**
 * The one thing that moves the career forward now. Pending decisions have
 * their own queue; this covers what otherwise silently stalls a week.
 */
export type NextStep =
  | { kind: "submit"; q: number }
  | { kind: "resume"; q: number }
  | { kind: "start"; q: number }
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
  // Nothing to do this week: offer the nearest research milestone.
  const running = projects.filter((p) => p.status === "active");
  const toReady = running.find((p) => eligible(v, p, "ready"));
  if (toReady) return { kind: "advance", goal: "ready", q: toReady.q };
  const toReading = running.find((p) => eligible(v, p, "reading"));
  if (toReading) return { kind: "advance", goal: "reading", q: toReading.q };
  const inReview = projects.find((p) => p.status === "review");
  if (inReview) return { kind: "advance", goal: "review", q: inReview.q };
  return { kind: "advance", goal: "event" };
}
