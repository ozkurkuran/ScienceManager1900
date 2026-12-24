// Cards from the design canvas that combine data other screens already show:
// upcoming dates (overview), plan against actual (budget) and the end-of-game
// comparison and timeline.
import { useState } from "react";
import { standings } from "../../../../packages/engine";
import { labName } from "../game/identity";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useView } from "../game/client";
import { runway } from "../game/selectors";
import {
  comparison,
  contributions,
  periodReport,
  upcoming,
} from "../game/design";
import { useKindLabel, useNames } from "../screens/common";
import { useSteps } from "./Listing";
import { Card, Chip, EmptyState } from "./ui";

const SOON = 26;

export function UpcomingCard({ limit = 5 }: { limit?: number }) {
  const { view: v, acts } = useView();
  const { pick, day } = useI18n();
  const names = useNames();
  const fundingOpen = acts.some((c) => ["grant", "basicCall", "facilityCall"].includes(c.type));
  const items = upcoming(v, pick, names.topic).filter(
    (u) => u.t - v.t <= SOON,
  );
  return (
    <Card title={pick("Yaklaşan son tarihler|Upcoming dates")}>
      {fundingOpen && (
        <p>
          <Link to="/finance/funds">
            {pick("Açık fon başvuruları var|Funding applications are open")}
          </Link>
        </p>
      )}
      {items.length ? (
        <ul className="upcoming">
          {items.slice(0, limit).map((u) => (
            <li key={u.key}>
              <span className="mono upcoming-date">{day(u.t)}</span>
              <Link to={u.to}>{u.text}</Link>
              <Chip tone={u.tone}>
                {pick("{n} hf kaldı|{n} wk left").replace(
                  "{n}",
                  String(u.t - v.t),
                )}
              </Chip>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={pick(
            "Önümüzdeki altı ayda bilinen bir tarih yok|No known dates in the next six months",
          )}
        />
      )}
    </Card>
  );
}

const PERIODS = [
  [4, "Ay|Month"],
  [13, "Çeyrek|Quarter"],
  [52, "Yıl|Year"],
] as const;

export function PeriodReport() {
  const { view: v } = useView();
  const { pick, money, dayShort } = useI18n();
  const kind = useKindLabel();
  const [weeks, setWeeks] = useState<number>(13);
  const report = periodReport(v, weeks);
  const left = runway(v.lab.cash, report.weekly);
  return (
    <Card
      title={pick("Plan ve gerçekleşen|Plan and actual")}
      action={
        <div
          className="segmented"
          role="group"
          aria-label={pick("Dönem|Period")}
        >
          {PERIODS.map(([n, label]) => (
            <button
              key={n}
              type="button"
              aria-pressed={weeks === n}
              title={pick("Son {n} hafta|Last {n} weeks").replace("{n}", String(n))}
              onClick={() => setWeeks(n)}
            >
              {pick(label)}
            </button>
          ))}
        </div>
      }
    >
      <p className={left !== null && left < 13 ? "tone-danger" : "hint"}>
        {left === null
          ? pick(
              "Gelir gideri karşılıyor; nakit azalmıyor.|Income covers costs; cash is not falling.",
            )
          : pick(
              "Bu gidişle nakit yaklaşık {date} tarihinde biter.|At this rate cash runs out around {date}.",
            ).replace("{date}", dayShort(v.t + left))}
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">{pick("Kalem|Item")}</th>
              <th scope="col" className="num">
                {pick("Plan|Plan")}
              </th>
              <th scope="col" className="num">
                {pick("Gerçekleşen|Actual")}
              </th>
              <th scope="col" className="num">
                {pick("Fark|Difference")}
              </th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map((r) => {
              const diff =
                r.planned === undefined ? undefined : r.actual - r.planned;
              return (
                <tr key={r.kind}>
                  <th scope="row">{kind.ledger(r.kind)}</th>
                  <td className="num mono">
                    {r.planned === undefined ? "—" : money(r.planned)}
                  </td>
                  <td
                    className={
                      "num mono " + (r.actual < 0 ? "tone-danger" : "tone-success")
                    }
                  >
                    {money(r.actual)}
                  </td>
                  <td className="num mono">
                    {diff === undefined || diff === 0 ? "—" : money(diff)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{pick("Gelir / gider|Income / spending")}</th>
              <td className="num mono" colSpan={3}>
                {money(report.income)} / {money(report.spend)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="hint">
        {pick(
          "Düzenli giderlerin planı bugünkü haftalık taahhüdün dönem boyunca sürmesidir.|The plan for recurring costs is today's weekly commitment over the period.",
        )}
      </p>
    </Card>
  );
}

export function EndComparison() {
  const { view: v } = useView();
  const { pick, t } = useI18n();
  const rows = comparison(v, standings(v.papers));
  return (
    <Card title={pick("Rakiplerle karşılaştırma|Compared with rivals")}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col" className="num">
                {pick("Sıra|Rank")}
              </th>
              <th scope="col">{pick("Kurum|Institute")}</th>
              <th scope="col" className="num">
                {t("pub.published")}
              </th>
              <th scope="col" className="num">
                {t("pub.citations")}
              </th>
              <th scope="col" className="num">
                {t("career.verifications")}
              </th>
              <th scope="col" className="num">
                {pick("Yayın puanı|Publication score")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.lab} className={r.lab === v.lab.id ? "row-own" : ""}>
                <td className="num mono">{r.rank}</td>
                <th scope="row">
                  {r.lab === v.lab.id
                    ? labName(v, r.lab) + " · " + t("common.you")
                    : labName(v, r.lab)}
                </th>
                <td className="num mono">{r.papers}</td>
                <td className="num mono">{r.citations}</td>
                <td className="num mono">{r.verified}</td>
                <td className="num mono">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        {pick(
          "Yalnız yayımlanmış kayıtlar karşılaştırılır; rakiplerin kasası ve kadrosu bilinmiyor.|Only published records are compared; rivals' cash and staff are unknown.",
        )}
      </p>
    </Card>
  );
}

const CONTRIBUTION_ROWS = 12;
export function EndTimeline() {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const names = useNames();
  const own = contributions(v);
  const { shown, more } = useSteps(own, CONTRIBUTION_ROWS);
  return (
    <Card title={pick("Katkıların|Your contributions")}>
      {own.length ? (
        <>
        <ol className="timeline-list">
          {shown.map((p) => (
            <li key={p.q}>
              <span className="mono">{day(p.t)}</span>
              <span>
                {names.topic(p.q)}{" "}
                <span className="muted">· {names.journal(p.j)}</span>
              </span>
              {p.verification && (
                <Chip tone="success">
                  {pick("Bağımsız doğrulandı|Independently verified")}
                </Chip>
              )}
            </li>
          ))}
        </ol>
        {more}
        </>
      ) : (
        <EmptyState title={pick("Yayımlanmış bir çalışma yok|No published work")} />
      )}
    </Card>
  );
}
