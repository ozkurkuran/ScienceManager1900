import { useView } from "../../game/client";
import { runway } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { PeriodReport } from "../../components/DesignCards";
import { useArchiveYear } from "../../screens/Campaign";
import { useKindLabel } from "../../screens/common";
import {
  active,
  budgetPreview,
  burn,
  carryingCosts,
  marketCycle,
  operatingCost,
  upkeep,
  yearAt,
} from "../../../../../packages/engine";
import { b } from "../../../../../packages/content";

const HISTORY_WEEKS = 12;
const LEDGER_ROWS = 60;
const CHART = { w: 500, h: 210, base: 200, top: 20 };

/** Cash at the end of each of the last weeks, rebuilt from the ledger. */
function history(cash: number, ledger: [number, string, number][], now: number) {
  return Array.from({ length: HISTORY_WEEKS }, (_, k) => {
    const week = now - (HISTORY_WEEKS - 1) + k;
    return {
      week,
      cash: cash - ledger.filter(([w]) => w > week).reduce((s, [, , n]) => s + n, 0),
    };
  }).filter((x) => x.week >= 0);
}

/** Past cash as bars and the forecast as a dashed line on one time axis. */
function CashCourse() {
  const { view: v } = useView();
  const { pick, money, dayShort } = useI18n();
  const past = history(v.lab.cash, v.lab.ledger as [number, string, number][], v.t);
  const ahead = budgetPreview(v).map((r) => ({ week: r.t, cash: r.cash }));
  const all = [...past, ...ahead];
  const hi = Math.max(1, ...all.map((x) => x.cash));
  const lo = Math.min(0, ...all.map((x) => x.cash));
  const y = (c: number) => CHART.base - ((c - lo) / (hi - lo)) * (CHART.base - CHART.top);
  const slots = HISTORY_WEEKS * 2;
  const step = CHART.w / slots;
  const x = (week: number) => (week - v.t + HISTORY_WEEKS - 1) * step + step / 2;
  const today = x(v.t) + step / 2;
  const last = ahead.at(-1);
  const line = [{ week: v.t, cash: v.lab.cash }, ...ahead]
    .map((p, k) => (k ? "L" : "M") + x(p.week).toFixed(1) + " " + y(p.cash).toFixed(1))
    .join(" ");
  const summary = last
    ? pick("Nakit seyri; tahmini bakiye|Cash course; projected balance") + " " + dayShort(last.week) + " " + money(last.cash)
    : pick("Nakit seyri|Cash course");
  return (
    <svg className="g-course" viewBox={`0 0 ${CHART.w} ${CHART.h}`} role="img" aria-label={summary}>
      <path className="g-course-axis" d={`M0 ${y(0)}H${CHART.w}`} />
      {past.map((p) => (
        <rect
          key={p.week}
          x={x(p.week) - step * 0.35}
          width={step * 0.7}
          y={Math.min(y(p.cash), y(0))}
          height={Math.max(1, Math.abs(y(0) - y(p.cash)))}
          className={p.cash < 0 ? "g-course-debt" : undefined}
        >
          <title>{dayShort(p.week) + " · " + money(p.cash)}</title>
        </rect>
      ))}
      <path className="g-course-today" d={`M${today} 8V${CHART.base}`} />
      <text className="g-course-label" x={today + 4} y={16}>
        {pick("bugün|today")}
      </text>
      {ahead.length > 0 && <path className="g-course-plan" d={line} />}
      {last && (
        <>
          <text className="g-course-label" x={CHART.w - 4} y={y(last.cash) - 8} textAnchor="end">
            {money(last.cash)}
          </text>
          <text className="g-course-label" x={CHART.w - 4} y={CHART.h - 2} textAnchor="end">
            {dayShort(last.week)}
          </text>
        </>
      )}
    </svg>
  );
}

/** Finance as one desk: strongbox, weekly spending, cash course and the ledger. */
export function FinanceDesk() {
  const { view: v } = useView();
  const { t, pick, money, dayShort } = useI18n();
  const kind = useKindLabel();
  const archive = useArchiveYear();
  const l = v.lab;
  const weekly = burn(l);
  const weeks = runway(l.cash, weekly);
  const idle = carryingCosts(l);
  const cycle = marketCycle(yearAt(v.t));
  const parts: [string, number, string][] = [
    [t("finance.overhead"), operatingCost(l), "var(--ink-blue)"],
    [t("finance.running"), l.projects.filter(active).length * b.run, "var(--brass)"],
    [t("ledger.upkeep"), upkeep(l), "var(--rust)"],
    [t("finance.salaries"), l.staff.slice(1).reduce((s, i) => s + b.salary[i - 1], 0), "#5b8c5a"],
  ];
  const spread = Math.max(1e-9, parts.reduce((s, [, n]) => s + n, 0));
  const rows = l.ledger
    .filter(([w]) => archive.year === null || yearAt(w) === archive.year)
    .slice()
    .reverse()
    .slice(0, archive.year === null ? LEDGER_ROWS : undefined);
  return (
    <>
      <div className="g-finance-top">
        <Link className="btn btn-primary" to="/finance/funds">
          {pick("Fon çağrılarına git|Go to funding calls")}
        </Link>
      </div>
      <div className="g-finance">
        <section className="g-strongbox" aria-label={t("stat.cash")}>
          <p className="g-plate">{t("stat.cash")}</p>
          <p className="g-strongbox-cash mono">{money(l.cash)}</p>
          <p>
            {t("finance.weeklyNet", { money: money(-weekly) })}
          </p>
          <div className="g-strongbox-runway" data-low={(weeks !== null && weeks < 4) || undefined}>
            <p className="g-plate">{t("stat.runway")}</p>
            <p className="mono">{weeks === null ? "—" : t("common.approxWeeks", { n: weeks })}</p>
            <small>
              {t("finance.runwayNote")}
              {weeks !== null && " · ≈ " + dayShort(v.t + weeks)}
            </small>
          </div>
        </section>

        <section className="g-ledger-card g-spend" aria-labelledby="g-spend-title">
          <h2 id="g-spend-title">
            {t("finance.weekly")} <b className="mono">{money(weekly)}</b>
          </h2>
          <div className="g-spend-bar" aria-hidden>
            {parts.map(([label, n, color]) =>
              n > 0 ? <span key={label} style={{ flexGrow: n / spread, background: color }} /> : null,
            )}
          </div>
          <ul className="g-spend-legend">
            {parts.map(([label, n, color]) => (
              <li key={label}>
                <i style={{ background: n > 0 ? color : "transparent" }} />
                <span>{label}</span>
                <b className="mono">{money(n)}</b>
              </li>
            ))}
          </ul>
          {l.management && (
            <p className="hint">
              {pick(
                "Genel gidere dahil atıl kapasite|Idle capacity included in overhead",
              )}
              : {pick("cihaz|equipment")} {money(idle.equipment)} · {pick("personel|staff")} {money(idle.staff)}.{" "}
              {pick("Birikimli fiyat artışı|Cumulative inflation")} +{cycle.inflation}% ·{" "}
              {pick("Kriz ek maliyeti|Crisis surcharge")} +{cycle.crisis}%
            </p>
          )}
        </section>

        <section className="g-ledger-card g-course-card" aria-labelledby="g-course-title">
          <h2 id="g-course-title">
            {pick("Nakit seyri · 12 hafta geri, 12 hafta ileri|Cash course · 12 weeks back, 12 ahead")}
          </h2>
          <CashCourse />
          <p className="hint">
            {pick(
              "Çubuklar geçmiş nakit, kesikli çizgi tahmindir. Yeni fon ve yayın gelirleri hariç.|Bars are past cash, the dashed line is the forecast. New grants and paper income excluded.",
            )}
          </p>
        </section>

        <section className="g-ledger-book" aria-labelledby="g-book-title">
          <header>
            <h2 id="g-book-title">{t("finance.ledger")}</h2>
            {archive.select}
          </header>
          <div className="g-ledger-lines">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("common.date")}</th>
                  <th scope="col">{t("finance.item")}</th>
                  <th scope="col" className="num">
                    {t("finance.amount")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([w, k, n], i) => (
                  <tr key={i}>
                    <td className="mono">{dayShort(w)}</td>
                    <td>{kind.ledger(k)}</td>
                    <td className={"num mono " + (n < 0 ? "tone-danger" : "tone-success")}>{money(n)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="g-ledger-card g-period">
          <PeriodReport />
        </section>
      </div>
    </>
  );
}
