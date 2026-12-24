import {archive} from "../../../../packages/engine";
import {CareerBar,HaltNote} from "./CareerTools";
import type { ReactNode } from "react";
import { useView } from "../game/client";
import { questionsOf } from "../game/selectors";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { ProjectStatus, useKindLabel, useNames } from "../screens/common";

export function WeekReport() {
  const { view, weekReport } = useView();
  const { t, day, money, num, pick } = useI18n();
  const names = useNames();
  const kind = useKindLabel();
  if (!weekReport) return null;

  const { from, to, projects, news, paidWork, audit } = weekReport;
  const questions = questionsOf(view);
  return (
    <details className="week-report" open>
      <summary aria-live="polite">
        <strong>{t("week.summary")}</strong> ·{" "}
        {from === to ? day(to) : day(from) + " – " + day(to)}
        {" · "}{pick("Nakit değişimi|Cash change")} {weekReport.cashChange > 0 ? "+" : ""}{money(weekReport.cashChange)}
      </summary>
      <div className="week-report-body">
        <HaltNote/>
        {location.hash !== '#/' && (view.lab.life?.invitation || view.lab.features?.stories?.pending || news.some(n=>n.kind==='historic')) && <CareerBar />}
        {!projects.length && !news.length && !paidWork.length && <p>{t("week.noActivity")}</p>}
        <ul>
          {projects.map(
            ({
              q,
              status,
              statusChanged,
              results,
              previousEffort,
              effort,
              remainingReview,
              blocked,
            }) => {
              const notes: ReactNode[] = [];
              if (results)
                notes.push(
                  t(
                    questions[q].mode === 2
                      ? "week.analyses"
                      : "week.measurements",
                    { n: results },
                  ),
                );
              else if (status === "active" && effort > previousEffort)
                notes.push(t("research.effort", {
                  n: num(previousEffort / 1000, 3) + " → " + num(effort / 1000, 3),
                }));
              else if (status === "active")
                notes.push(
                  blocked
                    ? t("research.deviceBroken")
                    : audit
                      ? t("week.audit")
                      : t("week.idle"),
                );

              if (status === "review")
                notes.push(
                  t("week.review", {
                    time: t("common.weeks", { n: remainingReview }),
                  }),
                );
              if (statusChanged && status !== "active" && status !== "review")
                notes.push(<ProjectStatus status={status} />);

              return (
                <li key={q}>
                  <Link to={"/research/" + q}>{names.topic(q)}</Link>
                  {notes.map((note, index) => (
                    <span key={index}> · {note}</span>
                  ))}
                </li>
              );
            },
          )}
          {news.map((item) => (
            <li key={item.id}>
              {from !== to && <span className="muted">{day(item.t)} · </span>}
              {kind.news(item.kind)}
              {item.kind==="historic" && view.lab.history?.pending.length ? " · "+archive[view.lab.history.pending[0]].label : null}
              {item.q >= 0 && (
                <>
                  {" "}
                  ·{" "}
                  <Link to={"/research/" + item.q}>{names.topic(item.q)}</Link>
                </>
              )}
            </li>
          ))}
          {paidWork.map(([week, key, amount]) => (
            <li key={key + week}>
              {from !== to && <span className="muted">{day(week)} · </span>}
              {kind.ledger(key)} · +{money(amount)}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
