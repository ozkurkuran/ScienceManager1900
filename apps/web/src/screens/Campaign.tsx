import { pendingCall } from "../game/delegation";
import { PaceSpeed } from "../features/pace";
import { adviseGroup, type GroupPolicy } from "../game/delegationAdvice";
import { Link } from "../router";
import { useMemo, useState } from "react";
import { useNames } from "./common";
import {
  policy,
  effectiveExpandCap,
  strategyNames,
  burn,
  careerStats,
  researchRate,
  focused,
  kinshipNoise,
  kinshipSpeed,
  endWeek,
  endYear,
  yearAt,
  MAX_DELEGATION_WEEKS, LONG_DELEGATIONS, INVESTMENT_INTERVAL,
  shareProblems,
  type SciencePlan,
} from "../../../../packages/engine";
import { disciplines, fields, names as fieldNames } from "../../../../packages/content";
import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { Card, Chip, ConsequenceLine } from "../components/ui";


/** Long career: hand the institute over for a few weeks at a time. */
export function CampaignCard() {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick, money } = useI18n();
  const names = useNames();
  const [strategy, setStrategy] = useState(1),
    [guard, setGuard] = useState(false);
  const [focus, setFocus] = useState(0);
  const [invest, setInvest] = useState(false);
  const [recurring, setRecurring] = useState(false);
  const [span, setSpan] = useState(4);
  const [useMultiPlan, setUseMultiPlan] = useState(false);
  const [autoExpand, setAutoExpand] = useState(true);
  const [holdBlocked, setHoldBlocked] = useState(false);
  const [planRows, setPlanRows] = useState<{ field: number; share: number }[]>([
    { field: 0, share: 60 },
    { field: 9, share: 25 },
    { field: 12, share: 15 },
  ]);
  const [advisoryLead, setAdvisoryLead] = useState(0);
  const [advisoryPolicy, setAdvisoryPolicy] = useState<GroupPolicy>("verification");
  const leadSlot = v.lab.staff.includes(advisoryLead)
    ? advisoryLead
    : (v.lab.staff[0] ?? 0);
  const advice = useMemo(
    () => adviseGroup(v, acts, leadSlot, advisoryPolicy),
    [v, acts, leadSlot, advisoryPolicy],
  );
  if (!v.campaign || v.over) return null;
  const pending = pendingCall(v.lab);
  const weeks = Math.min(span, endWeek(v) - v.t);
  const repeat = weeks > INVESTMENT_INTERVAL && recurring;
  const planIssues = useMultiPlan ? shareProblems(planRows) : [];
  const builtPlan: SciencePlan | undefined = useMultiPlan
    ? planIssues.length === 0
      ? {
          v: 1,
          shares: planRows.map((r) => [r.field, r.share] as [number, number]),
          expand: autoExpand ? 1 : 0,
          ...(holdBlocked ? { hold: 1 as const } : {}),
        }
      : undefined
    : !autoExpand
      ? { v: 1, expand: 0 }
      : undefined;
  return (
    <details className="card campaign-details">
      <summary>{t("campaign.title").replace("2026", String(endYear(v)))}</summary>
      <div className="campaign-body">
        <p className="hint">{t("campaign.purpose")}</p>
        <div className="campaign-form">
          <label className="field">
            <span>{t("campaign.span")}</span>
            <select value={span} onChange={(e) => { setSpan(+e.target.value); setRecurring(false); }}>
              {Array.from({ length: MAX_DELEGATION_WEEKS }, (_, i) => (
                <option key={i} value={i + 1}>
                  {t("common.weeks", { n: i + 1 })}
                </option>
              ))}
              {LONG_DELEGATIONS.map(n => (
                <option key={n} value={n}>{t("common.weeks", { n })}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t("campaign.focus")}</span>
            <select value={focus} onChange={(e) => setFocus(+e.target.value)}>
              <option value={0}>{t("campaign.balanced")}</option>
              {disciplines.map((f, i) =>
                (v.departments ? v.departments.includes(i) : i < fields.length) ? (
                  <option key={f} value={i + 1}>
                    {pick(fieldNames[f])}
                  </option>
                ) : null,
              )}
            </select>
          </label>
        </div>
        {v.lab.institute && (
          <>
            <label className="field">
              {t("campaign.strategy")}
              <select
                value={strategy}
                onChange={(e) => setStrategy(+e.target.value)}
              >
                {strategyNames.map((name, i) => (
                  <option value={i} key={i}>
                    {pick(name)}
                  </option>
                ))}
              </select>
            </label>
            <p className="hint">
              {t("campaign.reserve", {
                cash: money(policy.policies[strategy].reserve),
                n: effectiveExpandCap(v.lab, strategy),
              })}
            </p>
            <label>
              <input
                type="checkbox"
                checked={guard}
                onChange={(e) => setGuard(e.target.checked)}
              />{" "}
              {t("campaign.guard")}
            </label>
            {v.lab.cash < 12 * burn(v.lab) && (
              <p className="callout callout-warning">
                {t("stat.runway")} ·{" "}
                {t("common.weeks", { n: Math.floor(v.lab.cash / burn(v.lab)) })}
              </p>
            )}
          </>
        )}
        {v.edition === 2 && (
          <label>
            <input type="checkbox" checked={invest} onChange={(e) => { setInvest(e.target.checked); setRecurring(false); }} />{" "}
            {pick("Araştırma için en fazla bir cihaz alımına izin ver. Yönetici strateji rezervini ve en az 12 haftalık gideri korur.|Allow up to one device purchase for research. The manager keeps the strategy reserve and at least 12 weeks of expenses.")}
          </label>
        )}
        {weeks > INVESTMENT_INTERVAL && (
          <label>
            <input type="checkbox" checked={repeat} onChange={e => {
              setRecurring(e.target.checked);
              setInvest(false);
            }} />{" "}
            {pick("Devir boyunca en az 52 hafta arayla cihaz alımına izin ver. Strateji rezervi korunur.|Allow repeat purchases at least 52 weeks apart during delegation. The strategy reserve is protected.")}
          </label>
        )}
        <div className="stack" style={{ marginTop: 6 }}>
          <label>
            <input
              type="checkbox"
              checked={useMultiPlan}
              onChange={(e) => setUseMultiPlan(e.target.checked)}
            />{" "}
            {pick(
              "Çoklu dal araştırma payı planı (toplam 100 pay)|Multi-field research share plan (total 100 shares)",
            )}
          </label>
          <label>
            <input
              type="checkbox"
              checked={autoExpand}
              onChange={(e) => setAutoExpand(e.target.checked)}
            />{" "}
            {pick(
              "Serbest yönetimde otomatik bilimsel genişlemeye izin ver|Allow automatic scientific expansion in free management",
            )}
          </label>
          {useMultiPlan && (
            <div className="program-option stack">
              {planRows.map((row, idx) => (
                <div className="row" key={idx}>
                  <select
                    aria-label={pick("Plan dalı|Plan discipline") + " " + (idx + 1)}
                    value={row.field}
                    onChange={(e) =>
                      setPlanRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, field: Number(e.target.value) } : r,
                        ),
                      )
                    }
                  >
                    {disciplines.map((code, di) => (
                      <option key={code} value={di}>
                        {pick(fieldNames[code])}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    style={{ width: 72 }}
                    aria-label={pick("Pay|Share") + " " + (idx + 1)}
                    value={row.share}
                    onChange={(e) =>
                      setPlanRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, share: Number(e.target.value) } : r,
                        ),
                      )
                    }
                  />
                  {planRows.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        setPlanRows((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <div className="row">
                {planRows.length < 6 && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setPlanRows((prev) => [...prev, { field: 0, share: 10 }])
                    }
                  >
                    + {pick("Dal ekle|Add discipline")}
                  </button>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={holdBlocked}
                    onChange={(e) => setHoldBlocked(e.target.checked)}
                  />{" "}
                  {pick("Engelli dalda kapasiteyi beklet|Hold capacity when target is blocked")}
                </label>
              </div>
              {planIssues.length > 0 && (
                <p className="callout callout-warning">
                  {pick(
                    "Geçersiz pay planı: tekrarlı dal, sıfır/negatif pay veya 100 olmayan toplam reddedilir.|Invalid share plan: duplicate fields, non-positive shares, or totals other than 100 are rejected.",
                  )}
                </p>
              )}
            </div>
          )}
        </div>
        {pending && (
          <div role="alert" className="callout callout-warning">
            <p>{pick("Fon başvurusu dergiye gönderimi bekletiyor. Yönetici şu adımları sizin yerinize tamamlayamaz.|The funding application blocks journal submission. The manager cannot complete these steps for you.")}</p>
            <ul>
              {pending.paused && <li>{pick("Projeyi sürdürün.|Resume the project.")}</li>}
              {pending.declaration && <li>{pick("Etik beyanı gönderin.|Submit the ethics declaration.")}</li>}
              {pending.booking && <li>{pick("Ortak merkezden süre alın.|Book the shared facility.")}</li>}
            </ul>
            <Link className="btn" to={"/research/" + pending.q}>{pick("Projeyi aç ve başvuruyu incele|Open project and review application")}</Link>
          </div>
        )}
        <ConsequenceLine weeks={weeks} />
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={g.isBusy || g.isReady || !!g.room || planIssues.length > 0}
            onClick={() => {
              g.setSpeed(0);
              g.send({
                type: "delegate",
                i: endYear(v),
                m: useMultiPlan ? 0 : focus,
                x: strategy,
                n: weeks,
                ...(repeat ? { invest: 2 as const } : invest && v.edition === 2 ? { invest: 1 as const } : {}),
                ...(guard ? { y: 1 } : {}),
                ...(builtPlan ? { plan: builtPlan } : {}),
              });
            }}
          >
            {pending ? pick("Başvuruyu bekleterek devret|Delegate with application pending") : t("campaign.delegate")} · {t("common.weeksShort", { n: weeks })}
          </button>
        </div>
        <p className="hint">{t("campaign.note")}</p>
        <hr />
        <section
          className="stack"
          aria-label={pick("Grup politikası · Yalnız öneri|Group policy · Advisory only")}
        >
          <div className="row">
            <strong>
              {pick("Grup politikası · Yalnız öneri|Group policy · Advisory only")}
            </strong>
            <Chip tone="info">
              {pick("Dünyayı değiştirmez|Does not alter world")}
            </Chip>
          </div>
          <div className="campaign-form">
            <label className="field">
              <span>{pick("Sorumlu|Group lead")}</span>
              <select
                value={leadSlot}
                onChange={(e) => setAdvisoryLead(Number(e.target.value))}
              >
                {v.lab.staff.map((slot) => (
                  <option key={slot} value={slot}>
                    {names.person(slot)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{pick("Politika|Policy")}</span>
              <select
                value={advisoryPolicy}
                onChange={(e) =>
                  setAdvisoryPolicy(e.target.value as GroupPolicy)
                }
              >
                <option value="verification">
                  {pick("Bağımsız doğrulama|Independent verification")}
                </option>
                <option value="fast_publish">
                  {pick("Hızlı yayın|Fast publication")}
                </option>
                <option value="pioneer">
                  {pick("Öncü keşif|Pioneer discovery")}
                </option>
                <option value="theoretical">
                  {pick("Kuramsal çalışma|Theoretical work")}
                </option>
                <option value="applied">
                  {pick("Uygulamalı araştırma|Applied research")}
                </option>
                <option value="austerity">
                  {pick("Tasarruf|Austerity")}
                </option>
              </select>
            </label>
          </div>
          <div className="program-option">
            <p>
              <b>{advice.leadName}</b> ·{" "}
              {advice.q !== undefined ? (
                <Link to={advice.kind.startsWith("open_") ? "/research/new/" + advice.q : "/research/" + advice.q}>
                  {names.topic(advice.q)}
                </Link>
              ) : (
                pick("Uygun proje yok|No eligible project")
              )}
              {advice.estimatedWeeks !== null && (
                <>
                  {" · "}
                  <span className="mono">
                    {t("common.approxWeeks", { n: advice.estimatedWeeks })}
                  </span>
                </>
              )}
              {advice.estimatedCost > 0 && (
                <>
                  {" · "}
                  <span className="mono">{money(advice.estimatedCost)}</span>
                </>
              )}
            </p>
            <p>{pick(advice.rationale)}</p>
            {advice.constraint && (
              <p className="callout callout-warning">
                {pick("Engelleyen kısıt|Blocking constraint")}:{" "}
                {pick(advice.constraint)}
              </p>
            )}
            {advice.ruledOut.length > 0 && (
              <p className="hint">
                {pick("Elenen seçenek|Ruled out")}:{" "}
                {advice.ruledOut.map((r) => pick(r)).join(" ")}
              </p>
            )}
          </div>
        </section>
      </div>
    </details>
  );
}

/** Science record per field (counts, never percentages). */
export function ScienceRecord() {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  if (!v.campaign) return null;
  const stats = careerStats(v.lab, v.papers);
  return (
    <Card title={t("campaign.record")}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">{t("research.field")}</th>
              <th scope="col" className="num">
                {t("pub.published")}
              </th>
              <th scope="col" className="num">
                {t("campaign.firstReports")}
              </th>
              <th scope="col" className="num">
                {t("evidence.strong")}
              </th>
              <th scope="col" className="num">
                {t("campaign.supportH0")}
              </th>
              <th scope="col" className="num">
                {t("career.verifications")}
              </th>
              <th scope="col" className="num">
                {t("pub.citations")}
              </th>
              <th scope="col" className="num">
                {t("campaign.experience")}
              </th>
            </tr>
          </thead>
          <tbody>
            {stats.map((r) => (
              <tr key={r.field}>
                <th scope="row">{pick(fieldNames[r.field])}</th>
                <td className="num mono">{r.published}</td>
                <td className="num mono">{r.priority}</td>
                <td className="num mono">{r.supported}</td>
                <td className="num mono">{r.negative}</td>
                <td className="num mono">{r.replicated}</td>
                <td className="num mono">{r.citations}</td>
                <td className="num mono">{r.experience} / 10</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** Research efficiency factors for a question (long career only). */
export function Factors({ q }: { q: number }) {
  const { view: v } = useView();
  const { t, num, pick } = useI18n();
  if (!v.campaign) return null;
  const r = researchRate(v.lab, q, v.papers);
  return (
    <div className="factors">
      <p className="label">{t("campaign.efficiency")}</p>
      <p>
        <span className="mono">×{num(r.percent / 100, 2)}</span> ·{" "}
        {t("campaign.expertise", { n: r.experience })} ·{" "}
        {r.partner ?? t("campaign.prior")} +{r.transfer}
      </p>
      {v.lab.openFields && (
        <p className="hint">
          {pick(
            focused(v.lab, q)
              ? "Tek dal odağı|Single-field focus"
              : r.kinship >= 0.5
                ? "Yakın dallarda çalışıyorsun|Working in nearby fields"
                : r.kinship >= 0.25
                  ? "İlgili dallara yayıldın|Spread over related fields"
                  : "Uzak dallara dağıldın|Scattered over distant fields",
          )}{" "}
          · {pick("Hız|Speed")} ×{num(kinshipSpeed(r.kinship), 2)} ·{" "}
          {pick("Ölçüm belirsizliği|Measurement uncertainty")} ×
          {num(kinshipNoise(r.kinship), 2)}
          {r.related > 0 &&
            " · " +
              pick("Komşu dallardan deneyim|Experience from nearby fields") +
              " +" +
              r.related}
        </p>
      )}
      <PaceSpeed />
      {r.foundation ? (
        <Chip tone="success">{t("campaign.foundation")}</Chip>
      ) : (
        <Chip tone="warning">{t("campaign.noFoundation")}</Chip>
      )}
    </div>
  );
}

/** Archive year filter for long careers (news and ledger by arrival year). */
export function useArchiveYear() {
  const { view: v } = useView();
  const [year, setYear] = useState(0);
  const current = yearAt(v.t);
  const selected = v.campaign
    ? year && year <= current
      ? year
      : current
    : null;
  const select = v.campaign ? (
    <ArchiveSelect current={current} value={selected!} onChange={setYear} />
  ) : null;
  return { year: selected, select };
}

function ArchiveSelect({
  current,
  value,
  onChange,
}: {
  current: number;
  value: number;
  onChange: (y: number) => void;
}) {
  const { t } = useI18n();
  return (
    <label className="inline-field">
      <span>{t("campaign.archiveYear")}</span>
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {Array.from({ length: current - 1899 }, (_, i) => (
          <option key={i} value={current - i}>
            {current - i}
          </option>
        ))}
      </select>
    </label>
  );
}
