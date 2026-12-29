import { useMemo } from "react";
import {
  encodeInstitutionPermissions,
  institutionSummary,
} from "../../../../packages/engine";
import { disciplines, names as fieldNames } from "../../../../packages/content";
import type { DecisionReasonCode, InstitutionPermissions } from "../../../../packages/contracts";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { localizeDecisionDetail } from "../locales/phrases/institutionCareer";
import { Card, Chip } from "./ui";

const PERM_ITEMS: [keyof InstitutionPermissions, string][] = [
  ["hire", "İşe alım|Hiring"],
  ["replace", "Ayrılanı yerine koyma|Replacement hiring"],
  ["expand", "Kampüs inşaatı|Campus expansion"],
  ["convertRoom", "Oda dönüşümü|Room conversion"],
  ["modernize", "Cihaz yenileme|Device modernization"],
  ["sellDevice", "Cihaz satışı|Device sale"],
  ["buildWing", "Özel kanat|Special wing"],
];

const REASON_LABELS: Record<DecisionReasonCode, string> = {
  approved: "Onaylandı|Approved",
  no_permission: "Yetki kapalı|Permission disabled",
  advisory_only: "Yalnız öneri modu|Advisory-only mode",
  insufficient_cash: "Nakit yetersiz|Insufficient cash",
  reserve_protected: "Rezerv koruması|Reserve protected",
  runway_protected: "Nakit akışı koruması|Cash runway protected",
  strategy_limit: "Strateji sınırı|Strategy limit",
  no_candidate: "Uygun aday yok|No eligible candidate",
  no_vacancy: "Boş kadro yok|No vacant post",
  role_closed: "Pozisyon kapatıldı|Role closed",
  successor_present: "Halef mevcut|Successor present",
  device_incompatible: "Cihaz uyumsuz|Device incompatible",
  device_not_needed: "Cihaz gerekli değil|Device not needed",
  last_working_device: "Son çalışan cihaz|Last working device",
  no_floor_space: "Boş alan yok|No floor space",
  cooldown_active: "Bekleme süresi|Cooldown active",
  scientific_not_ready: "Bilimsel koşul eksik|Scientific requirement unmet",
  construction_busy: "İnşaat sürüyor|Construction in progress",
  staff_busy: "Personel meşgul|Staff busy",
  group_cap_exceeded: "Grup bütçe sınırı|Group budget cap exceeded",
  locked_by_player: "Oyuncu kilidi|Locked by player",
  device_in_queue: "Cihaz sırada|Device in queue",
  already_active: "Zaten etkin|Already active",
};

const CATEGORY_LABELS: Record<string, string> = {
  hire: "İşe alım|Hiring",
  replace: "İkame alım|Replacement",
  train: "Eğitim|Training",
  device_buy: "Cihaz alımı|Device purchase",
  device_retrofit: "Modernizasyon|Retrofit",
  device_sell: "Cihaz satışı|Device sale",
  campus_expand: "Kampüs|Campus",
  wing_build: "Özel kanat|Special wing",
  room_convert: "Oda tahsisi|Room assignment",
  group_project: "Grup projesi|Group project",
  group_open: "Araştırma grubu|Research group",
};

/**
 * Institutional governance panel (K1–K5):
 * - Permission toggles (hire, replace, expand, convertRoom, modernize, sellDevice, buildWing)
 * - One-step "Neden alınmadı?" decision audit log (accepted & rejected with protected reserves)
 * - Lab room discipline allocation & non-destructive conversion
 * - Open & closed staff vacancies
 */
export function InstitutionPanel() {
  const { view: v, send, isBusy } = useView();
  const { lang, pick, day, money } = useI18n();
  const summary = useMemo(() => institutionSummary(v), [v]);

  if (!v.campaign || !summary) return null;

  const permMask = encodeInstitutionPermissions(summary.permissions);
  const openFields = v.lab.openFields ?? [];
  const disabled = isBusy || v.over;

  return (
    <Card
      title={pick(
        "Kurumsal yönetim ve karar gerekçeleri|Institutional governance and decision rationale",
      )}
    >
      <div className="stack">
        <div className="row">
          <Chip tone="info">
            {pick("Laboratuvar odası|Lab rooms")}: {summary.rooms.length}
          </Chip>
          <Chip tone="neutral">
            {pick("Eşzamanlı proje sınırı|Concurrent project limit")}:{" "}
            {summary.scale.maxActiveProjects}
          </Chip>
          <Chip tone="neutral">
            {pick("Onaylanan / Reddedilen|Approved / Deferred")}:{" "}
            {summary.acceptedCount} / {summary.rejectedCount}
          </Chip>
        </div>

        {/* One-step "Neden alınmadı?" answer */}
        <section
          className="program-option"
          aria-label={pick("Neden alınmadı?|Why was it not taken?")}
        >
          <strong>{pick("Neden alınmadı? · Son karar özeti|Why was it not taken? · Latest decision")}</strong>
          {summary.lastRejection ? (
            <div className="stack" style={{ marginTop: 4 }}>
              <div className="row">
                <Chip tone="warning">
                  {pick(REASON_LABELS[summary.lastRejection.reason])}
                </Chip>
                <span>
                  {pick(CATEGORY_LABELS[summary.lastRejection.category] ?? summary.lastRejection.category)}
                </span>
                <span className="mono">{day(summary.lastRejection.week)}</span>
              </div>
              <p>{localizeDecisionDetail(lang, pick, summary.lastRejection.detail)}</p>
              <p className="hint">
                {summary.lastRejection.upfrontCost > 0 && (
                  <>
                    {pick("Peşin maliyet|Upfront cost")}:{" "}
                    <span className="mono">{money(summary.lastRejection.upfrontCost)}</span> ·{" "}
                  </>
                )}
                {pick("Korunan rezerv|Protected reserve")}:{" "}
                <span className="mono">{money(summary.lastRejection.protectedReserve)}</span>
                {summary.lastRejection.recheckWeek !== undefined && (
                  <>
                    {" · "}
                    {pick("Sonraki inceleme|Next review")}:{" "}
                    <span className="mono">{day(summary.lastRejection.recheckWeek)}</span>
                  </>
                )}
              </p>
            </div>
          ) : (
            <p className="hint" style={{ marginTop: 4 }}>
              {pick(
                "Henüz reddedilen veya ertelenen bir otomatik yönetim kararı bulunmuyor.|No automated management decision has been rejected or deferred yet.",
              )}
            </p>
          )}
        </section>

        {/* Institutional permissions (K1) */}
        <div
          className="row"
          role="group"
          aria-label={pick("Kurumsal yetkiler|Institutional permissions")}
        >
          {PERM_ITEMS.map(([key, label], idx) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={summary.permissions[key]}
                disabled={disabled}
                onChange={() =>
                  send({
                    type: "institution",
                    m: 0,
                    y: permMask ^ (1 << idx),
                  })
                }
              />{" "}
              {pick(label)}
            </label>
          ))}
        </div>

        {/* Lab rooms (K4) */}
        <details className="program-option" open={summary.rooms.length > 1}>
          <summary>
            {pick("Laboratuvar odaları ve dal tahsisi|Laboratory rooms and discipline allocation")}{" "}
            ({summary.rooms.length})
          </summary>
          <div className="stack" style={{ marginTop: 6 }}>
            {summary.rooms.map((room) => (
              <div className="row" key={room.id} style={{ justifyContent: "space-between" }}>
                <span>
                  <strong>
                    {pick("Oda|Room")} #{room.id}
                  </strong>
                  {" · "}
                  {room.field !== undefined
                    ? pick(fieldNames[disciplines[room.field]])
                    : pick("Genel laboratuvar|General laboratory")}
                  {room.groupId !== undefined && (
                    <>
                      {" · "}
                      <span className="mono">#G{room.groupId}</span>
                    </>
                  )}
                  {room.convertingUntil !== undefined && (
                    <>
                      {" "}
                      <Chip tone="warning">
                        {pick("Dönüşüm|Converting")} → {day(room.convertingUntil)}
                      </Chip>
                    </>
                  )}
                </span>
                {openFields.length > 0 && room.convertingUntil === undefined && (
                  <label>
                    <span className="sr-only">
                      {pick("Oda dalı|Room discipline")} #{room.id}
                    </span>
                    <select
                      disabled={disabled}
                      value={room.field ?? -1}
                      onChange={(e) =>
                        send({
                          type: "institution",
                          m: 1,
                          i: room.id,
                          d: Number(e.target.value),
                          x: room.groupId ?? 0,
                        })
                      }
                    >
                      <option value={-1}>{pick("Genel|General")}</option>
                      {openFields.map((f) => (
                        <option key={f} value={f}>
                          {pick(fieldNames[disciplines[f]])}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            ))}
          </div>
        </details>

        {/* Staff vacancies (K2) */}
        {(summary.openVacancies.length > 0 || summary.closedVacancies.length > 0) && (
          <details className="program-option">
            <summary>
              {pick("Kadro talepleri|Staff vacancies")} ({summary.openVacancies.length}{" "}
              {pick("açık|open")})
            </summary>
            <div className="stack" style={{ marginTop: 6 }}>
              {[...summary.openVacancies, ...summary.closedVacancies].map((vac) => (
                <div className="row" key={vac.id} style={{ justifyContent: "space-between" }}>
                  <span>
                    {pick("Kadro|Post")} #{vac.slot}
                    {vac.field !== undefined
                      ? " · " + pick(fieldNames[disciplines[vac.field]])
                      : ""}{" "}
                    ·{" "}
                    <Chip tone={vac.closed ? "neutral" : "warning"}>
                      {vac.closed
                        ? pick("Kapatıldı|Closed")
                        : pick("Açık · İnceleme|Open · Review") + " " + day(vac.recheckWeek)}
                    </Chip>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={disabled}
                    onClick={() =>
                      send({
                        type: "institution",
                        m: 2,
                        i: vac.id,
                        x: vac.closed ? 1 : 0,
                      })
                    }
                  >
                    {vac.closed
                      ? pick("Yeniden aç|Reopen")
                      : pick("Kapat|Close")}
                  </button>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* Recent decisions log */}
        {summary.recentDecisions.length > 0 && (
          <details className="program-option">
            <summary>
              {pick("Son yönetim kararları|Recent management decisions")} (
              {summary.recentDecisions.length})
            </summary>
            <ul className="annual-list" style={{ marginTop: 6 }}>
              {summary.recentDecisions.slice(0, 12).map((d, idx) => (
                <li key={idx}>
                  <span className="mono">{day(d.week)}</span> ·{" "}
                  <Chip tone={d.accepted ? "success" : "warning"}>
                    {pick(REASON_LABELS[d.reason])}
                  </Chip>{" "}
                  {localizeDecisionDetail(lang, pick, d.detail)}
                  {d.upfrontCost > 0 && (
                    <>
                      {" "}
                      (<span className="mono">{money(d.upfrontCost)}</span>)
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Card>
  );
}
