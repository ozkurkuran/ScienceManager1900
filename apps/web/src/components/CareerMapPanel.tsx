import { useMemo, useState } from "react";
import {
  careerGraph,
  careerRoutes,
  encodeMaintenanceConfig,
  expansionReview,
  maintenanceConfig,
  realized,
  subspecialtyCounts,
} from "../../../../packages/engine";
import { disciplines, names as fieldNames } from "../../../../packages/content";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { formatIdentityTitle } from "../locales/phrases/institutionCareer";
import { useNames } from "../screens/common";
import { Card, Chip } from "./ui";

/**
 * B1–B3, B5 & B7 Scientific Career Map, Transition Guide, Identity & Maintenance Panel.
 * Pure projection over `View`; zero RNG, zero percentage formatting (ui-rules compliant).
 */
export function CareerMapPanel() {
  const { view: v, acts, send, isBusy } = useView();
  const { lang, pick, day, money } = useI18n();
  const names = useNames();
  const [selectedCode, setSelectedCode] = useState<string>("NAN");

  const graph = useMemo(
    () => careerGraph(v.lab, v.papers),
    [v.lab, v.papers],
  );
  const routes = useMemo(
    () => careerRoutes(v.lab, v.t, v.papers, selectedCode),
    [v.lab, v.t, v.papers, selectedCode],
  );
  const clusters = useMemo(
    () => subspecialtyCounts(selectedCode, v.future),
    [selectedCode, v.future],
  );
  const recentWeeks = useMemo(
    () => realized(v.lab, v.t),
    [v.lab, v.t],
  );
  const nextExpansions = useMemo(() => {
    const recruits = acts.filter((a) => a.type === "recruit");
    return expansionReview(v.lab, v.t, recruits, v.papers).slice(0, 4);
  }, [v.lab, v.t, acts, v.papers]);

  if (!v.campaign) return null;

  const disabled = isBusy || v.over;
  const science = v.lab.science;
  const pendingIdentity = science?.identity?.find((r) => r.status === "proposed");
  const identityHistory = science?.identity ?? [];
  const acceptedIdentity = [...identityHistory].reverse().find((r) => r.status === "accepted");
  const renderIdentityTitle = (title: string, flds?: number[], kind?: 0 | 1 | 2 | 3) =>
    formatIdentityTitle(
      lang,
      pick,
      title,
      flds?.map((f) => pick(fieldNames[disciplines[f]] ?? disciplines[f])),
      kind,
    );
  const maintCfg = maintenanceConfig(v.lab);
  const maintMask = encodeMaintenanceConfig(maintCfg);
  const maintStats = science?.maintenanceStats;
  const selectedIdx = disciplines.indexOf(selectedCode);
  const totalRecentWeeks = recentWeeks.reduce((a, b) => a + b, 0);
  const waitingEntries = Object.entries(science?.waiting ?? {});

  return (
    <Card
      title={pick(
        "Bilimsel kariyer haritası, kimlik ve bakım|Scientific career map, identity and maintenance",
      )}
    >
      <div className="stack">
        {/* B5: Scientific Identity Proposal & History */}
        <section
          className="program-option"
          aria-label={pick("Kurumsal bilimsel kimlik|Institutional scientific identity")}
        >
          <div className="row">
            <strong>{pick("Bilimsel kimlik|Scientific identity")}</strong>
            {science?.activeTitle ? (
              <Chip tone="success">
                {renderIdentityTitle(
                  science.activeTitle,
                  acceptedIdentity?.fields,
                  acceptedIdentity?.kind,
                )}
              </Chip>
            ) : (
              <Chip tone="neutral">
                {pick("Başlangıç kimliği|Founding identity")}
              </Chip>
            )}
          </div>
          {pendingIdentity && (
            <div className="stack" style={{ marginTop: 6 }}>
              <p>
                {pick(
                  "Yeni bilimsel unvan önerisi ({y}):|New scientific title proposal ({y}):",
                ).replace("{y}", String(pendingIdentity.year))}{" "}
                <strong>
                  {renderIdentityTitle(
                    pendingIdentity.title,
                    pendingIdentity.fields,
                    pendingIdentity.kind,
                  )}
                </strong>
              </p>
              <p className="hint">
                {pick(
                  "Özel kurum adınız izniniz olmadan değiştirilmez; kabul veya ret kaydı kimlik geçmişinde saklanır.|Your custom institute name is never changed without consent; acceptance or refusal is stored in identity history.",
                )}
              </p>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={disabled}
                  onClick={() => send({ type: "science", m: 1, i: 1 })}
                >
                  {pick("Unvanı kabul et|Accept title")}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={disabled}
                  onClick={() => send({ type: "science", m: 1, i: 0 })}
                >
                  {pick("Mevcut adı koru|Keep current name")}
                </button>
              </div>
            </div>
          )}
          {identityHistory.length > 0 && (
            <details style={{ marginTop: 6 }}>
              <summary>
                {pick("Kimlik geçmişi|Identity history")} ({identityHistory.length})
              </summary>
              <ul className="annual-list">
                {identityHistory.map((rec, idx) => (
                  <li key={idx}>
                    <span className="mono">{rec.year}</span> ·{" "}
                    <strong>
                      {renderIdentityTitle(rec.title, rec.fields, rec.kind)}
                    </strong> ·{" "}
                    <Chip
                      tone={
                        rec.status === "accepted"
                          ? "success"
                          : rec.status === "proposed"
                            ? "info"
                            : "neutral"
                      }
                    >
                      {rec.status === "accepted"
                        ? pick("Kabul|Accepted")
                        : rec.status === "proposed"
                          ? pick("Önerildi|Proposed")
                          : pick("Reddedildi|Declined")}
                    </Chip>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        {/* B1: 22-Discipline Career Map & Transition Guide */}
        <section
          className="program-option"
          aria-label={pick("22 dal kariyer haritası|22-discipline career map")}
        >
          <div className="row" style={{ justifyContent: "space-between" }}>
            <strong>{pick("22 dal kariyer haritası ve geçiş rehberi|22-discipline career map and transition guide")}</strong>
            {science?.intent !== undefined && (
              <Chip tone="info">
                {pick("Hedef niyeti|Target intent")}:{" "}
                {pick(fieldNames[disciplines[science.intent]])}
              </Chip>
            )}
          </div>
          <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
            {graph.nodes.map((node) => (
              <button
                key={node.code}
                type="button"
                className={
                  "btn btn-sm" +
                  (node.code === selectedCode ? " btn-primary" : "")
                }
                onClick={() => setSelectedCode(node.code)}
              >
                {pick(fieldNames[node.code])}
                {node.open ? " · " + node.papers : ""}
              </button>
            ))}
          </div>

          <div className="row" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              disabled={disabled}
              onClick={() =>
                send({
                  type: "science",
                  m: 0,
                  d: science?.intent === selectedIdx ? -1 : selectedIdx,
                })
              }
            >
              {science?.intent === selectedIdx
                ? pick("Hedef niyetini temizle|Clear target intent")
                : pick("Hedef dal niyeti olarak kaydet|Save as target discipline intent")}
            </button>
          </div>

          <div className="stack" style={{ marginTop: 8 }}>
            {routes.map((route, idx) => (
              <article className="program-option" key={idx}>
                <div className="row">
                  <strong>
                    {route.via.length === 0
                      ? pick("Doğrudan geçiş|Direct transition")
                      : pick("Ara dal üzerinden|Via intermediate")}
                    :{" "}
                    {[route.from, ...route.via, route.target]
                      .map((c) => pick(fieldNames[c]))
                      .join(" → ")}
                  </strong>
                  <Chip tone="neutral">
                    {pick("Taşınan deneyim|Carried exp")}: +{route.carried}
                  </Chip>
                  <Chip tone="neutral">
                    {pick("Yatırım|Investment")}: {money(route.investment)}
                  </Chip>
                  {route.firstYear !== undefined && (
                    <Chip tone="info">
                      {pick("İlk ölçüm yılı|First reading year")}: {route.firstYear}
                    </Chip>
                  )}
                </div>
                {route.steps.map((st) => (
                  <p className="hint" key={st.code}>
                    <b>{pick(fieldNames[st.code])}</b>:{" "}
                    {st.open
                      ? pick("Açık|Open")
                      : st.specialist
                        ? `${pick("Uzman|Specialist")}: ${st.specialist.name} (${money(st.specialist.cost)})`
                        : pick("Uygun uzman bekleniyor|Waiting for specialist") +
                          (st.specialistYear ? ` (${st.specialistYear})` : "")}
                    {st.firstTopic && (
                      <>
                        {" · "}
                        {pick("İlk konu|First topic")}: {names.topic(st.firstTopic.q)} (
                        {st.firstTopic.year})
                      </>
                    )}
                    {st.blockers.length > 0 && (
                      <>
                        {" · "}
                        {pick("Engel|Blocker")}:{" "}
                        {st.blockers.map((b) => b.kind).join(", ")}
                      </>
                    )}
                  </p>
                ))}
              </article>
            ))}
          </div>

          {clusters.length > 0 && (
            <p className="hint" style={{ marginTop: 6 }}>
              {pick("İlgili alt uzmanlık kümeleri|Related subspecialty clusters")}:{" "}
              {clusters
                .map((cl) => `${pick(cl.name)} (${cl.topics})`)
                .join(" · ")}
            </p>
          )}
        </section>

        {/* B2/B3: Realized Effort, Waiting Bottlenecks & Auto-Expansion Candidates */}
        <details className="program-option">
          <summary>
            {pick(
              "Son 52 hafta araştırma emeği ve genişleme adayları|Trailing 52-week effort and expansion candidates",
            )}{" "}
            ({totalRecentWeeks} {pick("araştırmacı-hf|researcher-wk")})
          </summary>
          <div className="stack" style={{ marginTop: 6 }}>
            {totalRecentWeeks > 0 ? (
              <ul className="annual-list">
                {recentWeeks
                  .map((w, f) => ({ w, f }))
                  .filter((x) => x.w > 0)
                  .sort((a, z) => z.w - a.w)
                  .map(({ w, f }) => (
                    <li key={f}>
                      {pick(fieldNames[disciplines[f]])}:{" "}
                      <span className="mono">
                        {w} / {totalRecentWeeks} {pick("hf|wk")}
                      </span>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="hint">
                {pick(
                  "Son 52 haftada kayıtlı araştırma emeği bulunmuyor.|No researcher-weeks recorded in the trailing 52 weeks.",
                )}
              </p>
            )}
            {waitingEntries.length > 0 && (
              <p className="hint">
                {pick("Bekleyen hedef dallar|Waiting target disciplines")}:{" "}
                {waitingEntries
                  .map(
                    ([f, wk]) =>
                      `${pick(fieldNames[disciplines[Number(f)]])} (${day(wk)})`,
                  )
                  .join(", ")}
              </p>
            )}
            {nextExpansions.length > 0 && (
              <p className="hint">
                {pick("Otomatik genişleme adayları|Auto-expansion candidates")}:{" "}
                {nextExpansions
                  .map(
                    (c) =>
                      `${pick(fieldNames[disciplines[c.field]])} (${c.topics} ${pick("konu|topics")}${c.blocker ? " · " + c.blocker : ""})`,
                  )
                  .join(" · ")}
              </p>
            )}
          </div>
        </details>

        {/* B7: Maintenance Load & Controls */}
        <details className="program-option">
          <summary>
            {pick("Bakım yükü ve rutin onarım ayarları|Maintenance load and routine repair controls")}
            {maintStats ? ` (${maintStats.uniqueBreakdowns} ${pick("arıza|breakdowns")})` : ""}
          </summary>
          <div className="stack" style={{ marginTop: 6 }}>
            <div className="row" role="group" aria-label={pick("Bakım seçenekleri|Maintenance options")}>
              <label>
                <input
                  type="checkbox"
                  checked={maintCfg.autoMinorRepair}
                  disabled={disabled}
                  onChange={() =>
                    send({ type: "science", m: 2, y: maintMask ^ 1 })
                  }
                />{" "}
                {pick("İzinli rutin küçük onarım|Permitted auto minor repair")}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={maintCfg.coalesceNotices}
                  disabled={disabled}
                  onChange={() =>
                    send({ type: "science", m: 2, y: maintMask ^ 2 })
                  }
                />{" "}
                {pick("Yinelenen bildirimleri birleştir|Coalesce repeated notices")}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={maintCfg.preventiveCare}
                  disabled={disabled}
                  onChange={() =>
                    send({ type: "science", m: 2, y: maintMask ^ 4 })
                  }
                />{" "}
                {pick("Önleyici bakım|Preventive maintenance")}
              </label>
            </div>
            {maintStats && (
              <p className="hint">
                {pick("Benzersiz arıza|Unique breakdowns")}:{" "}
                <span className="mono">{maintStats.uniqueBreakdowns}</span> ·{" "}
                {pick("Aktif cihaz-hf|Active device-wk")}:{" "}
                <span className="mono">{maintStats.activeDeviceWeeks}</span> ·{" "}
                {pick("Kayıp deney-hf|Lost exp-wk")}:{" "}
                <span className="mono">{maintStats.lostExperimentWeeks}</span> ·{" "}
                {pick("Otomatik onarım|Auto repairs")}:{" "}
                <span className="mono">{maintStats.autoRepairs}</span> ·{" "}
                {pick("Birleştirilen bildirim|Coalesced notices")}:{" "}
                <span className="mono">{maintStats.coalescedNotices}</span>
              </p>
            )}
          </div>
        </details>
      </div>
    </Card>
  );
}
