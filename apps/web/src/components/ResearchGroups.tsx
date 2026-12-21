import { useMemo, useState } from "react";
import {
  encodePermissions,
  institutionalMilestones,
  MAX_RESEARCH_GROUPS,
  member,
  previewCloseGroup,
  previewOpenGroup,
  resolveDeviceQueue,
  type GroupPermissions,
  type GroupPolicyId,
  type MilestoneId,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { personName } from "../game/identity";
import { useI18n } from "../i18n";
import { useNames } from "../screens/common";
import { Card, Chip } from "./ui";

const MILESTONE_LABELS: Record<MilestoneId, [string, string]> = {
  founder: [
    "Kurucu|Founder",
    "Doğrudan deney kontrolü, sınırlı zaman.|Direct experimental control, limited time.",
  ],
  laboratory: [
    "Laboratuvar|Laboratory",
    "Uzmanlık, ücret ve bakım yükü.|Specialization, payroll and maintenance load.",
  ],
  research_group: [
    "Araştırma grubu|Research group",
    "Yetki devri ve sorumlu zamanı.|Delegation and lead coordination time.",
  ],
  institute: [
    "Enstitü|Institute",
    "Paralel araştırma ve ortak cihaz sırası.|Parallel research and shared device queue.",
  ],
  international_center: [
    "Uluslararası merkez|International center",
    "Uzun süreli ortaklıklar ve erişim.|Long-term partnerships and global reach.",
  ],
};

const PERM_LABELS: [keyof GroupPermissions, string][] = [
  ["topic", "Konu seçimi|Topic choice"],
  ["staff", "Personel tahsisi|Staff assignment"],
  ["spend", "Harcama|Spending"],
  ["submit", "Dergiye gönderme|Journal submission"],
  ["device", "Cihaz alımı|Device purchase"],
];

/**
 * Institutional growth milestones, two-group delegation permissions,
 * open/close previews, and shared device reservation queue (Phase D · Sections 2 & 3).
 */
export function ResearchGroups() {
  const { view: v, send, isBusy } = useView();
  const { pick, day, money } = useI18n();
  const names = useNames();
  const [newLead, setNewLead] = useState(0);
  const [newPolicy, setNewPolicy] = useState<GroupPolicyId>("verification");
  const [newCap, setNewCap] = useState(3000);
  const [reserveDevice, setReserveDevice] = useState(0);

  const milestones = useMemo(() => institutionalMilestones(v), [v]);
  const activeGroups = useMemo(
    () => (v.lab.groups?.list ?? []).filter((g) => g.active),
    [v.lab.groups],
  );
  const queue = useMemo(
    () => resolveDeviceQueue(v.lab, v.t),
    [v.lab, v.t],
  );

  if (!v.campaign) return null;

  const assignedLeadIds = new Set(activeGroups.map((g) => g.leadId));
  const eligibleLeads = v.lab.staff.filter(
    (slot) => !assignedLeadIds.has(member(v.lab.institute, slot).id),
  );
  const selectedLead = eligibleLeads.includes(newLead)
    ? newLead
    : eligibleLeads[0];
  const openPreview =
    selectedLead !== undefined ? previewOpenGroup(v, selectedLead) : null;

  return (
    <Card title={pick("Kurumsal gelişim ve araştırma grupları|Institutional growth and research groups")}>
      <div className="row" role="list" aria-label={pick("Kariyer aşamaları|Career milestones")}>
        {milestones.map((m) => (
          <Chip key={m.id} tone={m.reached ? "success" : "neutral"}>
            {pick(MILESTONE_LABELS[m.id][0])}
          </Chip>
        ))}
      </div>
      <p className="hint">
        {pick(
          "Aşamalar mevcut faaliyetinizi açıklar; bir kademe atlamak için başarılı projenizi bırakmanız gerekmez. Yeni grup açmak isteğe bağlıdır.|Milestones reflect your current activity; you never have to abandon a successful project to advance. Opening a second group is optional.",
        )}
      </p>

      {activeGroups.length > 0 && (
        <div className="stack">
          <div className="row">
            <strong>
              {pick("Etkin araştırma grupları|Active research groups")} ({activeGroups.length}/{MAX_RESEARCH_GROUPS})
            </strong>
            <button
              type="button"
              className="btn"
              disabled={isBusy}
              onClick={() => send({ type: "group", m: 4 })}
            >
              {pick("Tüm izinleri geri al|Revoke all permissions")}
            </button>
          </div>
          {activeGroups.map((g) => {
            const closePrev = previewCloseGroup(v, g.id);
            const permMask = encodePermissions(g.permissions);
            const policyBit = g.policy === "fast_publish" ? 2 : 0;
            const modeBit = g.mode === "execute_permitted" ? 1 : 0;
            return (
              <article className="program-option" key={g.id}>
                <div className="row">
                  <strong className="mono">#G{g.id}</strong>
                  <span>{personName(v, g.leadId)}</span>
                  <Chip tone={g.mode === "execute_permitted" ? "warning" : "info"}>
                    {g.mode === "execute_permitted"
                      ? pick("İzin verilenleri uygula|Execute permitted")
                      : pick("Yalnız öner|Advisory only")}
                  </Chip>
                  <Chip tone="neutral">
                    {g.policy === "verification"
                      ? pick("Bağımsız doğrulama|Independent verification")
                      : pick("Hızlı yayın|Fast publication")}
                  </Chip>
                </div>
                <p className="hint">
                  {pick("Kuruluş|Created")}: <span className="mono">{day(g.createdWeek)}</span> ·{" "}
                  {pick("Bütçe sınırı|Budget cap")}: <span className="mono">{money(g.budgetCap)}</span> ·{" "}
                  {pick("Harcanan|Spent")}: <span className="mono">{money(g.spent)}</span>
                </p>
                <div className="row">
                  <button
                    type="button"
                    className="btn"
                    disabled={isBusy}
                    onClick={() =>
                      send({
                        type: "group",
                        m: 1,
                        i: g.id,
                        x: (modeBit ? 0 : 1) | policyBit,
                        y: permMask,
                      })
                    }
                  >
                    {g.mode === "execute_permitted"
                      ? pick("Yalnız öneriye dön|Switch to advisory only")
                      : pick("İzin verilenleri uygula|Enable permitted execution")}
                  </button>
                  {v.lab.devices.length > 0 && (
                    <button
                      type="button"
                      className="btn"
                      disabled={isBusy}
                      onClick={() =>
                        send({
                          type: "group",
                          m: 3,
                          i: g.id,
                          d: Math.min(reserveDevice, v.lab.devices.length - 1),
                        })
                      }
                    >
                      {pick("Cihaz sırasına gir|Queue for device")} #{Math.min(reserveDevice, v.lab.devices.length - 1) + 1}
                    </button>
                  )}
                </div>
                <div className="row" role="group" aria-label={pick("Grup izinleri|Group permissions")}>
                  {PERM_LABELS.map(([key, label], idx) => (
                    <label key={key}>
                      <input
                        type="checkbox"
                        checked={g.permissions[key]}
                        disabled={isBusy}
                        onChange={() => {
                          const nextMask = permMask ^ (1 << idx);
                          send({
                            type: "group",
                            m: 1,
                            i: g.id,
                            x: modeBit | policyBit,
                            y: nextMask,
                          });
                        }}
                      />{" "}
                      {pick(label)}
                    </label>
                  ))}
                </div>
                <details>
                  <summary>{pick("Grubu kapatma / birleştirme önizlemesi|Close / merge group preview")}</summary>
                  <p className="hint">
                    {pick(
                      "Kapatma mevcut projeleri ({p}), taslakları ({d}) ve öğrencileri ({s}) korur; {r} cihaz sırası kaydını temizler. Önceki ölçümler ve yazarlıklar değişmez.|Closing preserves active projects ({p}), drafts ({d}) and students ({s}); clears {r} device queue entries. Past measurements and authorship stay intact.",
                    )
                      .replace("{p}", String(closePrev.keptProjects.length))
                      .replace("{d}", String(closePrev.draftsPreserved))
                      .replace("{s}", String(closePrev.keptStudents))
                      .replace("{r}", String(closePrev.reservationsCleared))}
                  </p>
                  <button
                    type="button"
                    className="btn"
                    disabled={isBusy}
                    onClick={() => send({ type: "group", m: 2, i: g.id })}
                  >
                    {pick("Grubu kapat|Close group")} #G{g.id}
                  </button>
                </details>
              </article>
            );
          })}
        </div>
      )}

      {queue.length > 0 && (
        <div className="stack" style={{ marginTop: 8 }}>
          <strong>{pick("Ortak cihaz sırası|Shared device queue")}</strong>
          {queue.map((q) => (
            <div className="program-option" key={q.deviceIndex}>
              <p>
                {names.model(v.lab.devices[q.deviceIndex].model)} (#{q.deviceIndex + 1}) ·{" "}
                {q.broken ? (
                  <Chip tone="warning">{pick("Cihaz arızalı|Device broken")}</Chip>
                ) : q.holderGroupId !== null ? (
                  <span>
                    {pick("Kullanımda|In use")}: <strong className="mono">#G{q.holderGroupId}</strong>
                  </span>
                ) : null}
              </p>
              {q.waiting.length > 0 && (
                <p className="hint">
                  {pick("Bekleyen gruplar|Waiting groups")}:{" "}
                  {q.waiting
                    .map(
                      (w) =>
                        `#G${w.groupId} (${w.waitedWeeks} ${pick("hf|wk")}${w.longWait ? " · " + pick("uzun bekleme|long wait") : ""})`,
                    )
                    .join(", ")}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {activeGroups.length < MAX_RESEARCH_GROUPS && selectedLead !== undefined && openPreview && (
        <details className="program-option" style={{ marginTop: 8 }}>
          <summary>
            + {pick("Yeni araştırma grubu aç|Open a research group")}
          </summary>
          <div className="campaign-form">
            <label className="field">
              <span>{pick("Grup sorumlusu|Group lead")}</span>
              <select
                value={selectedLead}
                onChange={(e) => setNewLead(Number(e.target.value))}
              >
                {eligibleLeads.map((slot) => (
                  <option key={slot} value={slot}>
                    {names.person(slot)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{pick("Başlangıç politikası|Initial policy")}</span>
              <select
                value={newPolicy}
                onChange={(e) => setNewPolicy(e.target.value as GroupPolicyId)}
              >
                <option value="verification">
                  {pick("Bağımsız doğrulama|Independent verification")}
                </option>
                <option value="fast_publish">
                  {pick("Hızlı yayın|Fast publication")}
                </option>
              </select>
            </label>
            <label className="field">
              <span>{pick("Grup bütçe sınırı|Group budget cap")}</span>
              <input
                type="number"
                min={0}
                step={500}
                value={newCap}
                onChange={(e) => setNewCap(Math.max(0, Number(e.target.value)))}
              />
            </label>
          </div>
          {v.lab.devices.length > 1 && (
            <label className="field">
              <span>{pick("Ortak cihaz seçimi|Shared device")}</span>
              <select
                value={reserveDevice}
                onChange={(e) => setReserveDevice(Number(e.target.value))}
              >
                {v.lab.devices.map((z, idx) => (
                  <option key={idx} value={idx}>
                    #{idx + 1} · {names.model(z.model)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p className="hint">
            {pick(
              "Önizleme · Müsait personel: {f} · Ek haftalık eşgüdüm gideri: {c} · Etkilenen aktif proje: {p}. Yeni grup yalnız öneri modunda başlar; bedelsiz personel veya fon üretmez.|Preview · Free staff: {f} · Added weekly coordination cost: {c} · Affected active projects: {p}. New groups start in advisory-only mode and grant no free staff or funds.",
            )
              .replace("{f}", String(openPreview.freeStaffCount))
              .replace("{c}", money(openPreview.addedOverhead))
              .replace("{p}", String(openPreview.affectedProjects.length))}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isBusy || !openPreview.canOpen}
            onClick={() =>
              send({
                type: "group",
                m: 0,
                i: selectedLead,
                x: newPolicy === "fast_publish" ? 1 : 0,
                y: Math.round(newCap),
              })
            }
          >
            {pick("Grubu oluştur|Create group")}
          </button>
        </details>
      )}
    </Card>
  );
}
