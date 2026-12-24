import { useInterface } from "../components/Interface";
import { SlotSketch } from "../ui/grafik/sketch";
import { StaffDesk, skill } from "../ui/grafik/StaffDesk";
import { FinanceDesk } from "../ui/grafik/FinanceDesk";
import { CompactRow, useListLayout } from "../components/CompactRow";
import { rating } from "../game/ratings";
import { specialties, researchScale, grantRetryWeeks } from "../../../../packages/engine";
import { Recruitment } from "../components/Development";
import { researchParts, PersonProfile } from "./Profiles";
import {
  member, operatingCost, carryingCosts, marketCycle, idleSurcharge,
  upkeep,
  burn,
  active,
  budgetPreview,
  paidWorkOffer,
} from "../../../../packages/engine";
import { b, demo, names as fieldNames } from "../../../../packages/content";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useView } from "../game/client";
import { grantChance, likelihood, runway } from "../game/selectors";
import {
  grantAmount,
  publicFunding,
  tightCause,
  yearAt,
  tightFunding,
} from "../../../../packages/engine";
import { useState } from "react";
import { useSteps } from "../components/Listing";
import { useArchiveYear } from "./Campaign";
import { EraConditions } from "../components/EraConditions";
import { PeriodReport } from "../components/DesignCards";
import { StaffState } from "../components/Operations";
import { ProjectFunding } from "./Programs";
import {
  Card,
  Chip,
  ConsequenceLine,
  EmptyState,
  KeyValue,
  PageHeader,
  Segmented,
  StatTile,
} from "../components/ui";
import { useKindLabel, useNames } from "./common";


/** The roster table: text mode, and the graphical roster's table view. */
export function StaffTable() {
  const { mode } = useInterface();
  const g = useView();
  const { view: v, acts } = g;
  const { t, money, pick } = useI18n();
  const names = useNames();
  const disabled = g.isBusy || v.over || g.isReady;
  const hired = demo.names
    .map((_, i) => i)
    .filter((i) => v.lab.staff.includes(i));
  const jobOf = (i: number) =>
    v.lab.projects.find((p) => active(p) && p.team.includes(i));
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">{t("staff.name")}</th>
            <th scope="col">{t("staff.role")}</th>
            <th scope="col" className="num">
              {t("staff.salary")}
            </th>
            <th scope="col" className="num">
              {t("staff.skill")}
            </th>
            <th scope="col">{t("staff.workload")}</th>
            <th scope="col">{t("staff.action")}</th>
          </tr>
        </thead>
        <tbody>
          {hired.map((i) => {
            const job = jobOf(i);
            const booking = v.lab.paidWork?.slot === i ? v.lab.paidWork : undefined;
            const workAction = mode === "text"
              ? acts.find((c) => c.type === "paidWork" && c.i === i)
              : undefined;
            const offer = workAction && paidWorkOffer(v.lab, v.t, i);
            const dismiss = acts.find(
              (c) => c.type === "dismiss" && c.i === i,
            );
            return (
              <tr key={i}>
                <th scope="row"><SlotSketch slot={i} />{names.person(i)}</th>
                <td>{i ? t("staff.researcher") : t("staff.founder")}</td>
                <td className="num mono">
                  {i ? money(b.salary[i - 1]) : "—"}
                </td>
                <td className="num mono">
                  {v.lab.institute
                    ? member(v.lab.institute, i).skill + " / 20"
                    : skill(i) + " / 100"}
                </td>
                <td>
                  {job ? (
                    <Link to={"/research/" + job.q}>
                      {names.topic(job.q)}
                    </Link>
                  ) : booking ? (
                    <span>
                      {pick("Ücretli iş|Paid work")} · {pick(booking.title)} · +{money(booking.payment)}
                    </span>
                  ) : (
                    <Chip tone="success">{t("staff.free")}</Chip>
                  )}
                  <StaffState i={i} />
                </td>
                <td>
                  {offer && workAction && (
                    <div className="stack">
                      <span>
                        {pick(offer.title)} ·{" "}
                        {pick("1 hafta · Hafta sonunda ödenir|1 week · Paid at the end of the week")}{" "}
                        · +{money(offer.payment)}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={disabled}
                        onClick={() => g.send(workAction)}
                      >
                        {pick("Ücretli işi kabul et|Accept paid work")}
                      </button>
                    </div>
                  )}
                  {dismiss ? (
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={disabled}
                      onClick={() => g.send(dismiss)}
                    >
                      {t("staff.dismiss")}
                    </button>
                  ) : offer ? null : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Staff() {
  const {mode}=useInterface();
  const g = useView();
  const { view: v, acts } = g;
  const { t, money, pick } = useI18n();
  const names = useNames();
  const weekly = burn(v.lab);
  const before = runway(v.lab.cash, weekly);
  const disabled = g.isBusy || v.over || g.isReady;
  const list = useListLayout();
  const hired = demo.names
    .map((_, i) => i)
    .filter((i) => v.lab.staff.includes(i));
  const candidates = demo.names
    .map((_, i) => i)
    .filter((i) => !v.lab.staff.includes(i));
  const jobOf = (i: number) =>
    v.lab.projects.find((p) => active(p) && p.team.includes(i));
  if (mode === "graphic") return <StaffDesk />;
  return (
    <>
      <PageHeader
        label={t("nav.institute")}
        title={t("nav.staff")}
        purpose={t("staff.purpose")}
        actions={
          <Link className="btn" to="/scientists">
            {t("nav.scientists")}
          </Link>
        }
      />
      <Card title={t("staff.current")}>
        <StaffTable />
        <PersonProfile i={0} />
        <p className="hint">{t("staff.assignHint")}</p>
      </Card>
      {v.science && v.lab.institute && <Recruitment />}
      <Card title={t("staff.hiring")}>
        {v.lab.management && <p className="hint">{pick("Projede çalışmayan her yeni araştırmacı için maaşa ek haftalık gider|Extra weekly cost per idle hire, on top of salary")} · {money(idleSurcharge(v.lab, "staff"))}</p>}
        {candidates.length ? (
          <div className={list ? "record-list" : "grid-cards"}>
            {candidates.map((i) => {
              const hire = acts.find((c) => c.type === "hire" && c.i === i);
              const cost = b.salary[i - 1] * b.hireWeeks;
              const p = v.lab.institute && member(v.lab.institute, i);
              return (
                <CompactRow
                  key={i}
                  name={names.person(i)}
                  list={list}
                  meta={
                    (p ? specialties(p).map((f) => pick(fieldNames[f])).join(" · ") + " · " : "") + t("staff.salary")
                  }
                  score={p ? rating(researchParts(i, p)) : skill(i)}
                  price={money(b.salary[i - 1])}
                >
                  <article className="candidate">
                    <h3>{names.person(i)}</h3>
                    <PersonProfile i={i} />
                    <KeyValue
                      rows={[
                        [
                          t("staff.salary"),
                          <span className="mono">
                            {money(b.salary[i - 1])} / {t("common.weekWord")}
                          </span>,
                        ],
                        [
                          t("staff.skill"),
                          <span className="mono">
                            {v.lab.institute
                              ? member(v.lab.institute, i).skill + " / 20"
                              : skill(i) + " / 100"}
                          </span>,
                        ],
                        [
                          t("staff.hireCost"),
                          <span className="mono">{money(cost)}</span>,
                        ],
                      ]}
                    />
                    <ConsequenceLine
                      runwayBefore={before}
                      runwayAfter={runway(
                        v.lab.cash - cost,
                        weekly + b.salary[i - 1] + idleSurcharge(v.lab, "staff"),
                      )}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      disabled={disabled || !hire}
                      onClick={() => hire && g.send(hire)}
                    >
                      {t("staff.hire")}
                    </button>
                  </article>
                </CompactRow>
              );
            })}
          </div>
        ) : (
          <EmptyState title={t("staff.noCandidates")} />
        )}
      </Card>
    </>
  );
}

export function Finance() {
  const { mode } = useInterface();
  if (mode === "graphic") return <FinanceDesk />;
  return <FinanceSheet />;
}

function FinanceSheet() {
  const { view: v } = useView();
  const { t, money, dayShort, pick } = useI18n();
  const idle = carryingCosts(v.lab);
  const cycle = marketCycle(yearAt(v.t));
  const kind = useKindLabel();
  const weekly = burn(v.lab);
  const weeks = runway(v.lab.cash, weekly);
  const salaries = v.lab.staff
    .slice(1)
    .reduce((s, i) => s + b.salary[i - 1], 0);
  const running = v.lab.projects.filter(active).length * b.run;
  const archive = useArchiveYear();
  const forecast = budgetPreview(v);
  const closing = forecast.at(-1);
  const recent = v.lab.ledger
    .filter(([w]) => archive.year === null || yearAt(w) === archive.year)
    .reverse()
    .slice(0, archive.year === null ? 60 : undefined);
  // Weekly cash for the last 12 weeks, from the ledger (capacity-type chart).
  const series = Array.from({ length: 12 }, (_, k) => {
    const week = v.t - 11 + k;
    return {
      week,
      cash:
        v.lab.cash -
        v.lab.ledger.filter(([w]) => w > week).reduce((s, [, , n]) => s + n, 0),
    };
  }).filter((x) => x.week >= 0);
  const max = Math.max(1, ...series.map((s) => s.cash));
  return (
    <>
      <PageHeader
        label={t("nav.institute")}
        title={t("nav.finance")}
        purpose={t("finance.purpose")}
        actions={
          <Link className="btn btn-primary" to="/finance/funds">
            {t("nav.funds")}
          </Link>
        }
      />
      <div className="stats">
        <StatTile
          label={t("stat.cash")}
          value={money(v.lab.cash)}
          note={t("finance.weeklyNet", { money: money(-weekly) })}
        />
        <StatTile
          label={t("stat.runway")}
          value={weeks === null ? "—" : t("common.approxWeeks", { n: weeks })}
          note={t("finance.runwayNote")}
          tone={weeks !== null && weeks < 4 ? "danger" : undefined}
        />
        <StatTile
          label={t("finance.weekly")}
          value={money(weekly)}
          note={t("finance.committed")}
        />
      </div>
      <div className="split">
        <Card title={t("finance.breakdown")}>
          <KeyValue
            rows={[
              [
                t("finance.overhead"),
                <span className="mono">{money(operatingCost(v.lab))}</span>,
              ],
              [
                t("ledger.upkeep"),
                <span className="mono">{money(upkeep(v.lab))}</span>,
              ],
              [
                t("finance.salaries"),
                <span className="mono">{money(salaries)}</span>,
              ],
              [
                t("finance.running"),
                <span className="mono">{money(running)}</span>,
              ],
              [t("finance.total"), <b className="mono">{money(weekly)}</b>],
            ]}
          />
          {v.lab.management && <p className="hint">
            {pick("Genel gidere dahil haftalık atıl kapasite maliyeti (fiyat artışları öncesi)|Weekly idle costs included in overhead (before price adjustments)")} ·
            {" "}{pick("Cihaz|Equipment")} {money(idle.equipment)} · {pick("Personel|Staff")} {money(idle.staff)}<br />
            {pick("Birikimli fiyat artışı|Cumulative inflation")} +{cycle.inflation}% · {pick("Kriz ek maliyeti|Crisis surcharge")} +{cycle.crisis}%
          </p>}
          {closing && (
            <>
              <p className="label">{t("finance.plan")}</p>
              <p className={closing.cash < 0 ? "tone-danger" : "mono"}>
                {t(
                  closing.cash < 0 ? "finance.shortfall" : "finance.expected",
                  {
                    date: dayShort(closing.t),
                    amount: money(Math.abs(closing.cash)),
                  },
                )}
              </p>
              <p className="hint">
                {t("finance.planNote", {
                  support: money(forecast.reduce((n, r) => n + r.support, 0)),
                  levy: money(forecast.reduce((n, r) => n + r.levy, 0)),
                })}
              </p>
            </>
          )}
          <p className="label">{t("finance.cashTrend")}</p>
          <div className="bars" role="img" aria-label={t("finance.cashTrend")}>
            {series.map((s) => (
              <div
                key={s.week}
                className="bar"
                title={dayShort(s.week) + " · " + money(s.cash)}
              >
                <span
                  style={{
                    transform:
                      "scaleY(" +
                      Math.max(0.02, Math.max(0, s.cash) / max) +
                      ")",
                  }}
                />
              </div>
            ))}
          </div>
        </Card>
        <Card title={t("finance.ledger")} action={archive.select}>
          <div className="table-wrap table-scroll">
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
                {recent.map(([w, k, n], i) => (
                  <tr key={i}>
                    <td className="mono">{dayShort(w)}</td>
                    <td>{kind.ledger(k)}</td>
                    <td
                      className={
                        "num mono " + (n < 0 ? "tone-danger" : "tone-success")
                      }
                    >
                      {money(n)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <PeriodReport />
    </>
  );
}

export function Funds() {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick, money, day } = useI18n();
  const disabled = g.isBusy || v.over || g.isReady;
  return (
    <>
      <PageHeader
        label={t("nav.institute")}
        title={t("nav.funds")}
        purpose={t("funds.purpose")}
      />
      {v.lab.openFields && (
        <p className="hint">
          {pick("Yayın çeşitliliği|Publication diversity")} ×{researchScale(v.lab).grantFactor}
          {" · "}{pick("İlkinden sonraki her yayın dalı taban fonun onda birini ekler. Aşağıdaki tutarlara dahildir.|Each additional published discipline adds one tenth of the base grant. Included in the amounts below.")}
        </p>
      )}
      {v.campaign && v.lab.institute && (
        <Card
          title={
            tightFunding(v.t, v.edition === 2) ? t("tight") : t("nav.funds")
          }
        >
          <p>{t(v.edition === 2 ? "funds.policyHistoric" : "funds.policy")}</p>
          {v.edition === 2 &&
            tightFunding(v.t, true) &&
            tightCause(yearAt(v.t)) && (
              <p className="hint">
                {t("funds.tightCause", { cause: tightCause(yearAt(v.t)) })}
              </p>
            )}
          {v.edition === 2 && (
            <p className="hint">
              {t("funds.climate", {
                level: t(
                  publicFunding(yearAt(v.t)) >= 1.1
                    ? "funds.generous"
                    : publicFunding(yearAt(v.t)) <= 0.9
                      ? "funds.lean"
                      : "funds.normal",
                ),
              })}
            </p>
          )}
        </Card>
      )}
      {v.edition === 2 && v.lab.institute && <EraConditions />}
      {v.campaign && (
        <p className="hint">
          {pick("Reddedilen fona {n} hafta sonra yeniden başvurabilirsin. Tablodaki başvuru aralığı kabul edilen başvurular içindir.|A refused fund reopens after {n} weeks. The application interval applies to approved requests.")
            .replace("{n}", String(grantRetryWeeks))}
        </p>
      )}
      <div className="grid-cards">
        {demo.funds.map((n, i) => {
          const c = acts.find((x) => x.type === "grant" && x.i === i);
          const waiting = v.lab.grants[i] > v.t;
          const blocks = [
            i > 0 && v.lab.rep < 2 &&
              pick("İtibarın yetersiz: en az 2 gerekiyor, şu an {n}.|Not enough reputation: at least 2 required, you have {n}.")
                .replace("{n}", String(v.lab.rep)),
            waiting &&
              pick("Bekleme süresi dolmadı: {date} tarihinde yeniden başvurabilirsin ({n} hafta sonra).|Still waiting: you can apply again on {date} (in {n} weeks).")
                .replace("{date}", day(v.lab.grants[i]))
                .replace("{n}", String(v.lab.grants[i] - v.t)),
          ].filter((reason): reason is string => !!reason);
          if (!c && !blocks.length)
            blocks.push(t("funds.notEligible"));
          return (
            <Card key={n} title={pick(n)}>
              <KeyValue
                rows={[
                  [
                    t("funds.amount"),
                    <span className="mono">
                      {money(grantAmount(v.lab, i, yearAt(v.t)))}
                    </span>,
                  ],
                  [
                    t("funds.interval"),
                    t("funds.everyWeeks", { n: b.cooldown[i] }),
                  ],
                  [
                    t("funds.requirement"),
                    i ? t("funds.needsRep") : t("funds.open"),
                  ],
                  [
                    t("funds.status"),
                    waiting
                      ? t("funds.nextOn", { date: day(v.lab.grants[i]) })
                      : c
                        ? t("funds.available")
                        : t("funds.notEligible"),
                    waiting || !c ? "warning" : "success",
                  ],
                ]}
              />
              {c ? (
                <ConsequenceLine likelihood={likelihood(grantChance(v, i))} />
              ) : (
                <div className="fund-blocked" id={"fund-blocked-" + i}>
                  <strong>{pick("Başvuru yapılamaz|You cannot apply")}</strong>
                  <ul>
                    {blocks.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                type="button"
                className="btn btn-primary"
                disabled={disabled || !c}
                aria-describedby={c ? undefined : "fund-blocked-" + i}
                onClick={() => c && g.send(c)}
              >
                {t("funds.apply")}
              </button>
            </Card>
          );
        })}
      </div>
      <ProjectFunding />
      <FundHistory />
    </>
  );
}

const APPLICATION_ROWS = 12;
/** Past grant applications, newest first (campaign careers record them). */
function FundHistory() {
  const { view: v } = useView();
  const { pick, day, money } = useI18n();
  const [result, setResult] = useState<"" | "won" | "refused">("");
  const rows = [...(v.lab.applications ?? [])].reverse();
  const won = rows.filter((r) => r[2] > 0);
  const list = result ? rows.filter((r) => r[2] > 0 === (result === "won")) : rows;
  const { shown, more } = useSteps(list, APPLICATION_ROWS, result);
  if (!v.campaign) return null;
  return (
    <Card title={pick("Başvuru geçmişi|Application history")}>
      {rows.length ? (
        <>
          <p className="hint">
            {pick("{n} başvuru, {k} kabul · toplam {m}|{n} applications, {k} approved · {m} in total")
              .replace("{n}", String(rows.length))
              .replace("{k}", String(won.length))
              .replace("{m}", money(won.reduce((s, r) => s + r[2], 0)))}
          </p>
          {rows.length > APPLICATION_ROWS && (
            <Segmented
              label={pick("Sonuç|Result")}
              value={result}
              options={[
                ["", pick("Tümü|All")],
                ["won", pick("Kabul|Approved")],
                ["refused", pick("Ret|Declined")],
              ]}
              onChange={setResult}
            />
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">{pick("Tarih|Date")}</th>
                  <th scope="col">{pick("Fon|Fund")}</th>
                  <th scope="col">{pick("Sonuç|Result")}</th>
                  <th scope="col" className="num">{pick("Tutar|Amount")}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(([t, i, amount], k) => (
                  <tr key={k}>
                    <td className="mono">{day(t)}</td>
                    <th scope="row">{pick(demo.funds[i])}</th>
                    <td>
                      <Chip tone={amount ? "success" : "danger"}>
                        {pick(amount ? "Kabul|Approved" : "Ret|Declined")}
                      </Chip>
                    </td>
                    <td className="num mono">{amount ? money(amount) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {more}
        </>
      ) : (
        <EmptyState
          title={pick("Henüz fon başvurusu yok.|No grant applications yet.")}
        />
      )}
    </Card>
  );
}
