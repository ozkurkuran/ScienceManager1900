import type { Lab } from "../../../../packages/contracts";
import { burn, choreBit, PACE_RESERVE_WEEKS, type Chore } from "../../../../packages/engine";

/**
 * Whether the team does this job by itself in the coming week. The limits are the
 * engine's own: what the yearly budget or the reserve does not cover stays with the player.
 */
export function teamHandles(lab: Lab, chore: Chore, cost: number): boolean {
  const pace = lab.features?.pace;
  if (!pace || !(pace.on & choreBit(chore))) return false;
  return cost <= Math.min(pace.cap - pace.now.spent, lab.cash - PACE_RESERVE_WEEKS * burn(lab));
}

export function pendingCall(lab: Pick<Lab, "call" | "projects">) {
  const call = lab.call;
  if (!call) return;
  const project = lab.projects.find((p) => p.q === call.q);
  if (!project) return;
  const paused = project.status === "paused";
  const declaration = call.approval === undefined;
  const booking =
    call.type === "facilityCall" &&
    !project.reservedUntil &&
    !project.data.some((r) => r.g.startsWith("center/"));
  if (paused || declaration || booking)
    return { q: call.q, paused, declaration, booking };
}
