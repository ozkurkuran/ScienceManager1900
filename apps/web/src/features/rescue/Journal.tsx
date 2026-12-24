import { RESCUE, recentFalls, settledWeeks } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useNames } from "../../screens/common";
import { PATHS } from "./HomeCard";
import "./rescue.css";

/** Past agreements with creditors and today's agreements with the staff. */
export function Journal() {
  const { view: v, room } = useView();
  const { pick, day, t } = useI18n();
  const names = useNames();
  const s = v.lab.features?.rescue;
  if (room || !v.renewed || !s) return null;
  const promised = v.lab.staff.filter((i) => i && settledWeeks(v.lab, i, v.t) > 0);
  const falls = recentFalls(s, v.t);
  if (!promised.length && !s.falls?.length) return null;
  return (
    <article className="rescue-journal">
      <h3>{pick("Verilen sözler|Promises made")}</h3>
      {promised.length > 0 && (
        <>
          <p>
            {pick(
              "Bu kişilerle anlaştın. Süre dolana kadar başka laboratuvarlar onlara teklif götürmez, uzun mesai de küstürmez.|You settled with these people. Until the term ends other laboratories make them no offers, and long hours do not sour them.",
            )}
          </p>
          <ul>
            {promised.map((i) => (
              <li key={i}>
                {names.person(i)} · {t("common.weeks", { n: settledWeeks(v.lab, i, v.t) })}
              </li>
            ))}
          </ul>
        </>
      )}
      {!!s.past?.length && (
        <ul>
          {s.past.map((r) => (
            <li key={r.from}>
              {day(r.from)} – {day(r.to)} · {pick(PATHS[r.path])} ·{" "}
              {r.saved ? pick("borçlar kapandı|settled in full") : pick("yarım kaldı|broken off")}
            </li>
          ))}
        </ul>
      )}
      {!!s.falls?.length && (
        <p>
          {format(pick("Son on yılda kurtarma: {n}/{limit}|Rescues in the last ten years: {n}/{limit}"), {
            n: falls.length,
            limit: RESCUE.limit,
          })}
        </p>
      )}
    </article>
  );
}
