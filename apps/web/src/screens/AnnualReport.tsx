import "./AnnualReport.css";
import { useMemo, useState } from "react";
import { fieldOf, yearAt } from "../../../../packages/engine";
import { disciplines, names as fieldNames } from "../../../../packages/content";
import {
  annualReport,
  type AnnualHighlight,
  type AnnualRisk,
  type NextDecision,
} from "../game/annualReport";
import { paperKey } from "../game/citationIndex";
import { longTermImpact } from "../game/paperHistory";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { formatIdentityTitle } from "../locales/phrases/institutionCareer";
import { Link, useRouteParam } from "../router";
import { Card, Chip, EmptyState, PageHeader, StatTile } from "../components/ui";
import { CareerShareButton } from "../features/returning/Farewell";
import { useKindLabel, useNames } from "./common";

function HighlightLine({
  highlight,
}: {
  highlight: AnnualHighlight;
}) {
  const { pick, day } = useI18n();
  const names = useNames();
  switch (highlight.kind) {
    case "prize":
      return (
        <p>
          <strong>{pick("Yılın öne çıkan gelişmesi|Highlight of the year")}:</strong>{" "}
          {pick("Kurum bilimsel ödül kazandı|The institute won a science prize")}{" "}
          ({names.topic(highlight.prize.q)}) ·{" "}
          <Link to={highlight.link}>{pick("Ödülleri incele|Inspect awards")}</Link>
        </p>
      );
    case "external_verification":
      return (
        <p>
          <strong>{pick("Yılın öne çıkan gelişmesi|Highlight of the year")}:</strong>{" "}
          {pick(
            "{lab}, {topic} bulgunuzu bağımsız doğruladı ({date}).|{lab} independently verified your finding on {topic} ({date}).",
          )
            .replace("{lab}", names.lab(highlight.item.verifyingPaper.a))
            .replace("{topic}", names.topic(highlight.item.targetPaper.q))
            .replace("{date}", day(highlight.item.knownWeek))}{" "}
          <Link to={highlight.link}>{pick("Yayın künyesine git|Open paper record")}</Link>
        </p>
      );
    case "own_verification":
      return (
        <p>
          <strong>{pick("Yılın öne çıkan gelişmesi|Highlight of the year")}:</strong>{" "}
          {pick(
            "{topic} konusunda bağımsız doğrulama yayımlandı ({date}).|Published an independent verification on {topic} ({date}).",
          )
            .replace("{topic}", names.topic(highlight.paper.q))
            .replace("{date}", day(highlight.paper.t))}{" "}
          <Link to={highlight.link}>{pick("Yayın künyesine git|Open paper record")}</Link>
        </p>
      );
    case "new_finding":
      return (
        <p>
          <strong>{pick("Yılın öne çıkan gelişmesi|Highlight of the year")}:</strong>{" "}
          {pick(
            "{topic} konusunda yeni bulgu yayımlandı ({date}).|Published a new finding on {topic} ({date}).",
          )
            .replace("{topic}", names.topic(highlight.paper.q))
            .replace("{date}", day(highlight.paper.t))}{" "}
          <Link to={highlight.link}>{pick("Yayın künyesine git|Open paper record")}</Link>
        </p>
      );
    case "rival_paper":
      return (
        <p>
          <strong>{pick("Yılın öne çıkan gelişmesi|Highlight of the year")}:</strong>{" "}
          {pick(
            "{lab}, {topic} konusunda yeni yayın çıkardı ({date}).|{lab} published on {topic} ({date}).",
          )
            .replace("{lab}", names.lab(highlight.paper.a))
            .replace("{topic}", names.topic(highlight.paper.q))
            .replace("{date}", day(highlight.paper.t))}{" "}
          <Link to={highlight.link}>{pick("Yayın künyesine git|Open paper record")}</Link>
        </p>
      );
    case "none":
      return (
        <p className="hint">
          {pick(
            "Bu yıl için kayıtlı bir bilimsel yayın veya doğrulama gelişmesi bulunmuyor.|No published findings or verifications are recorded for this year.",
          )}
        </p>
      );
  }
}

function RiskLine({ risk }: { risk: AnnualRisk }) {
  const { pick, day } = useI18n();
  const names = useNames();
  if (!risk) return null;
  if (risk.kind === "shortfall") {
    return (
      <p>
        <Chip tone="warning">{pick("Yaklaşan risk|Upcoming risk")}</Chip>{" "}
        {pick(
          "Mevcut giderlerle {date} haftasında ödeme açığı bekleniyor.|At current burn, a cash shortfall is projected on {date}.",
        ).replace("{date}", day(risk.week))}{" "}
        <Link to={risk.link}>{pick("Finansı incele|Inspect finance")}</Link>
      </p>
    );
  }
  if (risk.kind === "revision") {
    return (
      <p>
        <Chip tone="warning">{pick("Yaklaşan risk|Upcoming risk")}</Chip>{" "}
        {pick(
          "{topic} projesi hakem revizyonu bekliyor.|{topic} is awaiting peer-review revision.",
        ).replace("{topic}", names.topic(risk.q))}{" "}
        <Link to={risk.link}>{pick("Projeye git|Open project")}</Link>
      </p>
    );
  }
  return (
    <p>
      <Chip tone="warning">{pick("Yaklaşan risk|Upcoming risk")}</Chip>{" "}
      {pick(
        "{n} arızalı cihaz araştırmayı yavaşlatıyor.|{n} broken device(s) may slow research.",
      ).replace("{n}", String(risk.count))}{" "}
      <Link to={risk.link}>{pick("Atölyeye git|Open workshop")}</Link>
    </p>
  );
}

function DecisionRow({ d }: { d: NextDecision }) {
  const { pick, day } = useI18n();
  const names = useNames();
  if (d.kind === "shortfall") {
    return (
      <div className="annual-decision-row">
        <span>
          {pick(
            "Ödeme açığını önle ({date}) — giderleri ve fon çağrılarını gözden geçir.|Prevent cash shortfall ({date}) — review costs and funding calls.",
          ).replace("{date}", day(d.week!))}
        </span>
        <Link className="btn" to={d.link}>
          {pick("Finans|Finance")}
        </Link>
      </div>
    );
  }
  if (d.kind === "revision") {
    return (
      <div className="annual-decision-row">
        <span>
          {pick(
            "{topic} için hakem revizyonunu tamamla.|Complete peer-review revision for {topic}.",
          ).replace("{topic}", names.topic(d.q!))}
        </span>
        <Link className="btn" to={d.link}>
          {pick("Projeyi aç|Open project")}
        </Link>
      </div>
    );
  }
  if (d.kind === "submit_ready") {
    return (
      <div className="annual-decision-row">
        <span>
          {pick(
            "{topic} ölçüm hedefine ulaştı; dergi seçeneklerini incele.|{topic} reached its measurement target; compare journals.",
          ).replace("{topic}", names.topic(d.q!))}
        </span>
        <Link className="btn" to={d.link}>
          {pick("Projeyi aç|Open project")}
        </Link>
      </div>
    );
  }
  if (d.kind === "broken_device") {
    return (
      <div className="annual-decision-row">
        <span>
          {pick(
            "Arızalı cihazı onar ({n} cihaz).|Repair broken equipment ({n} device(s)).",
          ).replace("{n}", String(d.count ?? 1))}
        </span>
        <Link className="btn" to={d.link}>
          {pick("Atölye|Workshop")}
        </Link>
      </div>
    );
  }
  return (
    <div className="annual-decision-row">
      <span>
        {pick(
          "Sıradaki araştırma teklifini incele: {topic}.|Inspect next research proposal: {topic}.",
        ).replace("{topic}", names.topic(d.q!))}
      </span>
      <Link className="btn" to={d.link}>
        {pick("Teklifi incele|Inspect proposal")}
      </Link>
    </div>
  );
}

/**
 * Annual Science Report (Yıllık bilim raporu).
 * Single browsable summary by calendar year; never mutates simulation state.
 */
export function AnnualReport() {
  const { view: v, acts } = useView();
  const { lang, pick, day, money, t } = useI18n();
  const names = useNames();
  const kindLabel = useKindLabel();
  const queryYear = useRouteParam("year");
  const currentYear = yearAt(v.t);
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const parsed = queryYear ? Number(queryYear) : NaN;
    return Number.isInteger(parsed) && parsed >= 1900 && parsed <= currentYear
      ? parsed
      : currentYear;
  });

  const clampedYear = Math.max(1900, Math.min(currentYear, selectedYear));
  const report = useMemo(
    () => annualReport(v, acts, clampedYear),
    [v, acts, clampedYear],
  );
  const longTerm = useMemo(() => longTermImpact(v), [v]);
  const { bounds, science, people, finance, previousYear, nextDecisions } = report;
  const totalVerifications =
    science.ownVerifications.length + science.externalVerifications.length;
  const yearEffort = v.lab.science?.years[bounds.year];
  const yearIdentities = (v.lab.science?.identity ?? []).filter(
    (rec) => rec.year === bounds.year || rec.decidedYear === bounds.year,
  );

  return (
    <>
      <PageHeader
        label={t("nav.career")}
        title={t("nav.annualReport")}
        purpose={pick(
          "Seçilen takvim yılındaki bilimsel gelişmeleri, kurumsal olayları ve gerçekleşen nakit hareketlerini tek sayfada uzlaştırır.|Reconciles the selected calendar year's scientific developments, institutional events and realized cash flows on one page.",
        )}
        actions={<CareerShareButton />}
      />

      <Card title={pick("Üst özet|Annual summary") + " · " + bounds.year}>
        <div className="annual-toolbar">
          <div className="annual-year-picker">
            <button
              type="button"
              className="btn"
              disabled={clampedYear <= 1900}
              onClick={() => setSelectedYear(clampedYear - 1)}
            >
              ‹ {pick("Önceki yıl|Prev year")}
            </button>
            <label htmlFor="annual-year-select" className="sr-only">
              {pick("Rapor yılı|Report year")}
            </label>
            <select
              id="annual-year-select"
              value={clampedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {report.availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn"
              disabled={clampedYear >= currentYear}
              onClick={() => setSelectedYear(clampedYear + 1)}
            >
              {pick("Sonraki yıl|Next year")} ›
            </button>
          </div>
          <div className="annual-badges">
            <Chip tone="neutral">
              {pick("Hafta {a}–{b}|Weeks {a}–{b}")
                .replace("{a}", String(bounds.start))
                .replace("{b}", String(bounds.end))}
            </Chip>
            {bounds.isClosing ? (
              <Chip tone="info">{pick("Kapanış yılı|Closing year")}</Chip>
            ) : bounds.partial ? (
              <Chip tone="info">{pick("Süren yıl · Yarım dönem|In progress · Partial year")}</Chip>
            ) : (
              <Chip tone="neutral">{pick("Tam yıl|Full year")}</Chip>
            )}
            {bounds.isArchive && (
              <Chip tone="neutral">{pick("Arşiv kaydı|Archive record")}</Chip>
            )}
          </div>
        </div>

        <HighlightLine highlight={report.highlight} />
        <RiskLine risk={report.risk} />

        {previousYear && (
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{pick("Ölçüt|Metric")}</th>
                  <th scope="col" className="num">{previousYear.year}</th>
                  <th scope="col" className="num">{bounds.year}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{pick("Kendi yayınları|Own publications")}</th>
                  <td className="num mono">{previousYear.ownPapers}</td>
                  <td className="num mono">{science.ownPapers.length}</td>
                </tr>
                <tr>
                  <th scope="row">{pick("Bağımsız doğrulamalar|Independent verifications")}</th>
                  <td className="num mono">{previousYear.independentVerifications}</td>
                  <td className="num mono">{totalVerifications}</td>
                </tr>
                <tr>
                  <th scope="row">{pick("Alınan atıf|Citations received")}</th>
                  <td className="num mono">{previousYear.citationsReceived}</td>
                  <td className="num mono">{science.citationsReceived.total}</td>
                </tr>
                <tr>
                  <th scope="row">{pick("Net nakit değişimi|Net cash change")}</th>
                  <td className="num mono">{money(previousYear.netCash)}</td>
                  <td className="num mono">{money(finance.net)}</td>
                </tr>
                <tr>
                  <th scope="row">{pick("Kapanış kasası|Closing cash")}</th>
                  <td className="num mono">{money(previousYear.closingCash)}</td>
                  <td className="num mono">{money(finance.closing)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title={pick("Bilim|Science") + " · " + bounds.year}>
        <div className="stats">
          <StatTile
            label={pick("Yeni yayın|New publications")}
            value={science.ownPapers.length}
          />
          <StatTile
            label={pick("Yeni bulgu|New findings")}
            value={science.newFindings.length}
          />
          <StatTile
            label={pick("Bağımsız doğrulama|Independent verifications")}
            value={totalVerifications}
            note={
              science.externalVerifications.some((x) => x.priorYear)
                ? pick(
                    "Önceki yıl yayınlarına bu yıl gelen doğrulamalar dahil|Includes verifications arriving this year for prior-year papers",
                  )
                : undefined
            }
          />
          <StatTile
            label={pick("Sonuçsuz / olumsuz|Inconclusive / negative")}
            value={science.inconclusive.length}
          />
          <StatTile
            label={pick("Alınan atıf|Citations received")}
            value={science.citationsReceived.total}
            note={pick("{ind} bağımsız · {self} öz|{ind} independent · {self} self")
              .replace("{ind}", String(science.citationsReceived.independent))
              .replace("{self}", String(science.citationsReceived.self))}
          />
        </div>

        {science.externalVerifications.length > 0 && (
          <details className="annual-details" open>
            <summary>
              {pick(
                "Bu yıl gelen bağımsız doğrulamalar ({n})|Independent verifications arriving this year ({n})",
              ).replace("{n}", String(science.externalVerifications.length))}
            </summary>
            <ul className="annual-list">
              {science.externalVerifications.map((item) => (
                <li key={paperKey(item.verifyingPaper)}>
                  <span className="mono">{day(item.knownWeek)}</span> ·{" "}
                  {names.lab(item.verifyingPaper.a)} →{" "}
                  <Link to={"/literature?paper=" + paperKey(item.targetPaper)}>
                    {names.topic(item.targetPaper.q)}
                  </Link>
                  {item.priorYear && (
                    <>
                      {" "}
                      <Chip tone="info">
                        {pick(
                          "{y} yayını (yeni yayın sayısına eklenmedi)|{y} paper (not recounted in new publications)",
                        ).replace("{y}", String(yearAt(item.targetPaper.t)))}
                      </Chip>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        )}

        {science.ownPapers.length > 0 ? (
          <details className="annual-details">
            <summary>
              {pick("Bu yılki yayınlarınız ({n})|Your publications this year ({n})").replace(
                "{n}",
                String(science.ownPapers.length),
              )}
            </summary>
            <ul className="annual-list">
              {science.ownPapers.map((p) => (
                <li key={paperKey(p)}>
                  <span className="mono">{day(p.t)}</span> ·{" "}
                  <Link to={"/literature?paper=" + paperKey(p)}>
                    {names.topic(p.q)}
                  </Link>{" "}
                  · {names.journal(p.j)}
                  {p.verification && (
                    <>
                      {" "}
                      <Chip tone="success">{t("pub.verification")}</Chip>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <p className="hint" style={{ marginTop: 8 }}>
            {pick(
              "Bu yıl kurumunuzdan hakemli yayın çıkmadı.|Your institute published no peer-reviewed papers this year.",
            )}
          </p>
        )}

        {yearEffort && yearEffort.some((n) => n > 0) && (
          <details className="annual-details" open>
            <summary>
              {pick(
                "Dal başına araştırma emeği (araştırmacı-hafta)|Research effort by discipline (researcher-weeks)",
              )}
            </summary>
            <div className="table-wrap" style={{ marginTop: 6 }}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{pick("Bilim dalı|Discipline")}</th>
                    <th scope="col" className="num">{pick("Araştırmacı-hf|Researcher-wk")}</th>
                    <th scope="col" className="num">{pick("Yayın|Papers")}</th>
                  </tr>
                </thead>
                <tbody>
                  {yearEffort
                    .map((weeks, f) => ({ weeks, f }))
                    .filter((x) => x.weeks > 0)
                    .sort((a, z) => z.weeks - a.weeks)
                    .map(({ weeks, f }) => {
                      const code = disciplines[f];
                      const papersInField = science.ownPapers.filter(
                        (p) => fieldOf(p.q, true) === f,
                      ).length;
                      return (
                        <tr key={code}>
                          <th scope="row">{pick(fieldNames[code])}</th>
                          <td className="num mono">{weeks}</td>
                          <td className="num mono">{papersInField}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </details>
        )}

        {yearIdentities.length > 0 && (
          <details className="annual-details" open>
            <summary>{pick("Bilimsel kimlik gelişmeleri|Scientific identity milestones")}</summary>
            <ul className="annual-list">
              {yearIdentities.map((rec, idx) => (
                <li key={idx}>
                  <span className="mono">{rec.year}</span> ·{" "}
                  <strong>
                    {formatIdentityTitle(
                      lang,
                      pick,
                      rec.title,
                      rec.fields.map((f) => pick(fieldNames[disciplines[f]] ?? disciplines[f])),
                      rec.kind,
                    )}
                  </strong>{" "}
                  (
                  {rec.status === "accepted"
                    ? pick("Kabul|Accepted")
                    : rec.status === "proposed"
                      ? pick("Önerildi|Proposed")
                      : pick("Reddedildi|Declined")}
                  )
                </li>
              ))}
            </ul>
          </details>
        )}

        {longTerm.byYear.length > 0 && (
          <details className="annual-details">
            <summary>
              {pick(
                "Uzun dönem atıf ve bağımsız kullanım dağılımı ({n} yıl)|Long-term citation and independent use distribution ({n} years)",
              ).replace("{n}", String(longTerm.byYear.length))}
            </summary>
            <div className="table-wrap" style={{ marginTop: 6 }}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{pick("Yıl|Year")}</th>
                    <th scope="col" className="num">{pick("Bağımsız atıf|Independent cites")}</th>
                    <th scope="col" className="num">{pick("Bağımsız doğrulama|Verifications")}</th>
                    <th scope="col" className="num">{pick("Öz atıf|Self-cites")}</th>
                    <th scope="col" className="num">{pick("Veri kullanımı|Data reuse")}</th>
                  </tr>
                </thead>
                <tbody>
                  {longTerm.byYear.map((row) => (
                    <tr key={row.year}>
                      <th scope="row" className="mono">{row.year}</th>
                      <td className="num mono">{row.independentCitations}</td>
                      <td className="num mono">{row.independentVerifications}</td>
                      <td className="num mono">{row.selfCitations}</td>
                      <td className="num mono">{row.reusedStudies}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </Card>

      <Card title={pick("İnsanlar ve kurumlar|People and institutes") + " · " + bounds.year}>
        <div className="stats">
          <StatTile label={pick("İşe alım|Hires")} value={people.hires} />
          <StatTile label={pick("Kuşak devri / emeklilik|Successions")} value={people.retirements} />
          <StatTile label={pick("Eğitim|Trainings")} value={people.trainings} />
          <StatTile label={pick("Yazışma / konferans|Exchanges")} value={people.exchanges.length} />
          <StatTile label={pick("Ödüller|Prizes")} value={people.prizes.length} />
          <StatTile label={pick("Ulaşan rakip yayını|Rival papers arrived")} value={people.rivalPapers.length} />
        </div>

        {people.prizes.length > 0 && (
          <details className="annual-details" open>
            <summary>
              {pick("Yılın ödülleri ({n})|Prizes of the year ({n})").replace(
                "{n}",
                String(people.prizes.length),
              )}
            </summary>
            <ul className="annual-list">
              {people.prizes.map((pr, idx) => (
                <li key={pr.year + "-" + pr.kind + "-" + pr.lab + "-" + idx}>
                  {pr.labName}
                  {pr.authorName ? " · " + pr.authorName : ""} ·{" "}
                  {names.topic(pr.q)} · <span className="mono">{money(pr.money)}</span>
                </li>
              ))}
            </ul>
          </details>
        )}

        {people.rivalPapers.length > 0 && (
          <details className="annual-details">
            <summary>
              {pick("Bu yıl kuruma ulaşan rakip yayınları ({n})|Rival papers reaching the institute ({n})").replace(
                "{n}",
                String(people.rivalPapers.length),
              )}
            </summary>
            <ul className="annual-list">
              {people.rivalPapers.map((p) => (
                <li key={paperKey(p)}>
                  <span className="mono">{day(p.t)}</span> · {names.lab(p.a)} ·{" "}
                  <Link to={"/literature?paper=" + paperKey(p)}>
                    {names.topic(p.q)}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Card>

      <Card title={pick("Finans uzlaştırması|Financial reconciliation") + " · " + bounds.year}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{pick("Kalem|Item")}</th>
                <th scope="col" className="num">{pick("Tutar|Amount")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{pick("Açılış kasası|Opening cash")}</th>
                <td className="num mono">{money(finance.opening)}</td>
              </tr>
              <tr>
                <th scope="row">{pick("Sürekli gelirler (yıllık ödenek)|Recurring inflows (annual support)")}</th>
                <td className="num mono">+{money(finance.recurringIn)}</td>
              </tr>
              <tr>
                <th scope="row">{pick("Tek seferlik gelirler (fon, telif, ödül, satış)|One-off inflows (grants, royalties, prizes, sales)")}</th>
                <td className="num mono">+{money(finance.oneOffIn)}</td>
              </tr>
              {finance.debtIn > 0 && (
                <tr>
                  <th scope="row">{pick("Borç girişi|Debt inflows")}</th>
                  <td className="num mono">+{money(finance.debtIn)}</td>
                </tr>
              )}
              <tr>
                <th scope="row">{pick("Sürekli giderler (işletme, bakım, maaş, proje)|Recurring outflows (overhead, upkeep, pay, run)")}</th>
                <td className="num mono">-{money(finance.recurringOut)}</td>
              </tr>
              <tr>
                <th scope="row">{pick("Tek seferlik giderler (cihaz, kurulum, işe alım, genişleme)|One-off outflows (devices, setup, hiring, expansion)")}</th>
                <td className="num mono">-{money(finance.oneOffOut)}</td>
              </tr>
              {finance.debtOut > 0 && (
                <tr>
                  <th scope="row">{pick("Borç ödemeleri|Debt repayments")}</th>
                  <td className="num mono">-{money(finance.debtOut)}</td>
                </tr>
              )}
              <tr>
                <th scope="row">
                  <strong>{pick("Kapanış kasası|Closing cash")}</strong>
                </th>
                <td className="num mono">
                  <strong>{money(finance.closing)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="hint" style={{ marginTop: 6 }}>
          {pick(
            "Yalnız deftere işlenen gerçekleşen hareketler gösterilir; gelecek 12 haftalık tahmin dahil değildir.|Only realized ledger entries are included; the 12-week forecast is excluded.",
          )}
        </p>

        {finance.byKind.length > 0 && (
          <details className="annual-details">
            <summary>
              {pick("Defter kalemleri ({n})|Ledger categories ({n})").replace(
                "{n}",
                String(finance.byKind.length),
              )}
            </summary>
            <ul className="annual-list">
              {finance.byKind.map((row) => (
                <li key={row.kind}>
                  {kindLabel.ledger(row.kind)} ·{" "}
                  <span className="mono">
                    {row.total >= 0 ? "+" : ""}
                    {money(row.total)}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Card>

      <Card title={pick("Sonraki karar|Next decisions")}>
        {bounds.isArchive || v.over ? (
          <EmptyState
            title={
              v.over
                ? pick(
                    "Kariyer tamamlandı · Yalnız inceleme|Career complete · Inspection only",
                  )
                : pick(
                    "Arşiv yılı · Yalnız inceleme|Archive year · Inspection only",
                  )
            }
          >
            {pick(
              "Geçmiş yılların raporları salt okunurdur; güncel kararlar için içinde bulunduğunuz yıla geçin.|Past-year reports are read-only; switch to the current year for active decisions.",
            )}
          </EmptyState>
        ) : nextDecisions.length ? (
          <div className="annual-decisions">
            {nextDecisions.map((d, idx) => (
              <DecisionRow key={d.kind + "-" + idx} d={d} />
            ))}
          </div>
        ) : (
          <p className="hint">
            {pick(
              "Acil bir engel görünmüyor; mevcut araştırmaları sürdürebilirsiniz.|No urgent blocker detected; you may continue current research.",
            )}
          </p>
        )}
      </Card>
    </>
  );
}
