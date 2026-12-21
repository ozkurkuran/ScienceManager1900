import type { Lab } from "../../../../packages/contracts";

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
