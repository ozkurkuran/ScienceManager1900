import type { News } from "../../../../packages/contracts";
import type { View } from "../../../../packages/engine";

export type WeeklyProgress = ReturnType<typeof weeklyProgress>;

export function weeklyProgress(before: View, after: View) {
  const previous = new Map(
    before.lab.projects.map((project) => [project.q, project]),
  );
  const projects = after.lab.projects.flatMap((project) => {
    const prior = previous.get(project.q);
    const results = project.data.filter(
      (reading) => reading.t > before.t,
    ).length;
    const statusChanged = prior?.status !== project.status;
    if (
      !statusChanged &&
      !results &&
      project.status !== "active" &&
      project.status !== "review"
    )
      return [];
    return [
      {
        q: project.q,
        status: project.status,
        statusChanged,
        results,
        previousEffort: prior?.effort ?? 0,
        effort: project.effort,
        remainingReview: Math.max(0, project.due - after.t),
        blocked: !!after.lab.devices[project.d]?.broken,
      },
    ];
  });
  const news: News[] = after.lab.inbox.filter(
    (item) =>
      item.source === after.lab.id &&
      item.t > before.t &&
      item.kind !== "reading",
  );
  const paidWork = after.lab.ledger.filter(
    ([week, kind]) => week > before.t && kind === "paidWork",
  );
  return {
    cashChange: after.lab.cash - before.lab.cash,
    from: before.t + 1,
    to: after.t,
    projects,
    news,
    paidWork,
    audit: after.lab.auditWeek === after.t,
  };
}
