import { projectView, step } from "../../packages/engine";
import type { World } from "../../packages/contracts";
import { isRoutine, pausesTime, stopReason, type StopReason } from "./src/game/autosave";
import { ready, eligible, type Halt, type Goal } from "./src/game/advance";

/** `until` ends the run at a week the player must not jump over (weekly challenge). */
export function advanceTo(w: World, goal: Goal, q?: number, until?: number) {
  const reasons = new Set<StopReason>();
  const result = (halt: Halt) => ({ halt, reasons });
  const initial = projectView(w, 0);
  const project = initial.lab.projects.find((p) => p.q === q);
  if (
    w.human !== 1 ||
    initial.over ||
    !["event", "reading", "ready", "review"].includes(goal) ||
    (goal !== "event" && (!project || !eligible(initial, project, goal)))
  )
    throw Error("Invalid target");
  const count = project?.data.length;
  const low = initial.timeline?.lowSince !== undefined;
  for (let i = 0; i < 52; i++) {
    const seq = w.seq;
    step(w);
    const v = projectView(w, 0);
    const p = v.lab.projects.find((p) => p.q === q);
    for (const e of v.lab.inbox) {
      if (e.id <= seq && !(e.arrival === v.t && e.t < v.t)) continue;
      const reason = stopReason(e, 0);
      if (
        (goal === "event" ? e.score >= 75 : pausesTime(e, v)) ||
        (["breakdown", "decision", "cash"].includes(reason) && !isRoutine(e, v))
      )
        reasons.add(reason);
    }
    if (!low && v.timeline?.lowSince !== undefined) reasons.add("cash");
    if (v.over) reasons.add("other");
    if (goal === "event" && reasons.size) return result("event");
    if (goal === "review" && p && p.status !== "review")
      return result("review");
    if (goal === "reading" && p && p.data.length > count!)
      return result("reading");
    if (goal === "ready" && p && ready(v, p)) return result("ready");
    if (reasons.size) return result("critical");
    if (goal !== "event" && (!p || !eligible(v, p, goal)))
      return result("blocked");
    if (w.t === until) return result("event");
  }
  return result("limit");
}
