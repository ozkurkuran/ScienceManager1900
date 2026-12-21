import {
  reviewCriteria,
  submissionBlocks,
  type View,
} from "../../../../packages/engine";
import type { Project } from "../../../../packages/contracts";

export type Goal = "reading" | "ready" | "review" | "event";
export type Halt = "critical" | "limit" | "blocked" | Goal;

export function ready(v: View, p: Project) {
  const blocks = submissionBlocks(v.lab, p);
  return (
    p.status === "active" &&
    !blocks.facilityDue &&
    !blocks.call &&
    !blocks.readingsNeeded &&
    !reviewCriteria(v.science, p, 0).missing
  );
}
export function eligible(v: View, p: Project, goal: Goal) {
  if (goal === "review") return p.status === "review";
  return (
    p.status === "active" &&
    !v.lab.devices[p.d]?.broken &&
    (goal !== "ready" || !ready(v, p))
  );
}
