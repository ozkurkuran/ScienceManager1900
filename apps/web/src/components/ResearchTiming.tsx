import {
  planRate,
  plannedWeeks,
  reviewCriteria,
} from "../../../../packages/engine";
import type { Project } from "../../../../packages/contracts";
import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { questionsOf } from "../game/selectors";

type TimingView = ReturnType<typeof useView>["view"];

/** Planned weeks until `n` more readings at current staffing (no hidden draws). */
export function forecastWeeks(
  v: TimingView,
  {
    q,
    m,
    d,
    project,
    team,
  }: { q: number; m: number; d?: number; project?: Project; team: number[] },
  n: number,
) {
  const rate = planRate(v, v.lab, project ?? { q, d, team }, v.papers);
  const delay = Number(v.lab.auditWeek === v.t + 1);
  return delay + plannedWeeks(v.science, q, m, team, rate, n, project?.effort ?? 0);
}

export function ResearchTiming({
  q,
  m,
  d,
  project,
  lead,
  compact = false,
}: {
  q: number;
  m: number;
  d?: number;
  project?: Project;
  lead?: number;
  compact?: boolean;
}) {
  const { view: v } = useView();
  const { t } = useI18n();
  const analysis = questionsOf(v)[q].mode === 2;
  const team = project?.team ?? (lead === undefined ? [] : [lead]);
  const duration = (n: number) => t("research.approxWeeks", { n });
  const target = reviewCriteria(
    v.science,
    project ?? { q, data: [], revised: false },
    Math.max(0, project?.j ?? 0),
  );
  const blocked =
    project && (v.over || (d !== undefined && v.lab.devices[d]?.broken));

  if (blocked)
    return <span className="hint">{t("research.forecastBlocked")}</span>;
  if (!team.length)
    return <span className="hint">{t("research.forecastNeedsLead")}</span>;

  const weeks = (n: number) => forecastWeeks(v, { q, m, d, project, team }, n);
  const nextLabel = project?.data.length
    ? analysis
      ? "research.nextAnalysis"
      : "research.nextMeasurement"
    : analysis
      ? "research.firstAnalysis"
      : "research.firstMeasurement";
  const next = t(nextLabel, { time: duration(weeks(1)) });
  const goal = target.missing
    ? t(project ? "research.goalRemaining" : "research.goalEstimate", {
        time: duration(weeks(target.missing)),
        n: target.target,
      })
    : t(analysis ? "research.analysisGoalMet" : "research.ready");

  return (
    <span className="research-timing">
      <span>{next}</span>
      {!compact && <span>{goal}</span>}
    </span>
  );
}
