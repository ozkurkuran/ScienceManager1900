import { useState } from "react";
import type { Command, Lab } from "../../../../../../packages/contracts";
import {
  campusCosts,
  campusStages,
  campusWeeks,
  grid,
  growthRequirements,
  maintenance,
  MAX_INSTITUTE_LEVEL,
} from "../../../../../../packages/engine";
import { useI18n } from "../../../i18n";
import { Link } from "../../../router";
import { v4EraForYear, v4GrowthCutaway, v4GrowthFacade } from "./assets";
import { LiveDiorama } from "./LiveDiorama";

type RoomCard = {
  key: string;
  to: string;
  tone: string;
  title: string;
  subtitle: string;
  meta: string;
};

function roomsForLevel(
  lab: Lab,
  level: 1 | 2 | 3 | 4,
  pick: (s: string) => string,
  money: (n: number) => string,
): RoomCard[] {
  const active = lab.projects.filter((p) => p.status === "active").length;
  const published = lab.projects.filter((p) => p.status === "published").length;
  const broken = lab.devices.filter((d) => d.broken).length;
  const unread = lab.inbox.length;

  const lab1: RoomCard = {
    key: "lab1",
    to: "/labs",
    tone: "lab",
    title: level >= 3 ? pick("Laboratuvar I|Laboratory I") : pick("Laboratuvar|Laboratory"),
    subtitle: pick("Deney tezgahı ve cihaz düzeni|Bench and instrument layout"),
    meta: pick(
      `${lab.devices.length}/${grid(lab) ** 2} cihaz · ${active} aktif proje|${lab.devices.length}/${grid(lab) ** 2} devices · ${active} active`,
    ),
  };
  const office: RoomCard = {
    key: "office",
    to: "/staff",
    tone: "office",
    title: pick("Ofis|Office"),
    subtitle: pick("Personel ve akademik yönetim|Staff and academic management"),
    meta: pick(`${lab.staff.length} araştırmacı|${lab.staff.length} researchers`),
  };
  const library: RoomCard = {
    key: "library",
    to: "/literature",
    tone: "library",
    title: pick("Kütüphane|Library"),
    subtitle: pick("Literatür, dergiler ve arşiv|Literature, journals and archive"),
    meta: pick(`${published} yayın|${published} publications`),
  };
  const lab2: RoomCard = {
    key: "lab2",
    to: "/research",
    tone: "lab",
    title: pick("Laboratuvar II|Laboratory II"),
    subtitle: pick("Paralel araştırma ve analiz|Parallel research and analysis"),
    meta: pick(`${active} aktif proje|${active} active projects`),
  };
  const showroom: RoomCard = {
    key: "showroom",
    to: "/devices/market",
    tone: "showroom",
    title: pick("Cihaz salonu|Device hall"),
    subtitle: pick("Pazar, kalibrasyon ve atölye|Market, calibration and workshop"),
    meta: broken
      ? pick(`${broken} arızalı cihaz|${broken} broken devices`)
      : pick(`${lab.devices.length} çalışır cihaz|${lab.devices.length} working devices`),
  };
  const finance: RoomCard = {
    key: "finance",
    to: "/finance",
    tone: "finance",
    title: pick("Finans odası|Finance office"),
    subtitle: pick("Bütçe, fonlar ve defter|Budget, grants and ledger"),
    meta: money(lab.cash),
  };
  const mail: RoomCard = {
    key: "mail",
    to: "/inbox",
    tone: "mail",
    title: pick("Posta ve haberler|Mail and news"),
    subtitle: pick("Hakem kararları ve yazışmalar|Peer review and correspondence"),
    meta: pick(`${unread} kayıt|${unread} entries`),
  };

  if (level === 1) return [lab1];
  if (level === 2) return [lab1, office, library];
  if (level === 3) return [lab1, lab2, showroom, office, library];
  return [lab1, lab2, showroom, office, library, finance, mail];
}

/**
 * Grafik v4 institute growth & cutaway panel (GR_A / GR_B).
 * Reads live game state (level, construction, rep, published papers, cash),
 * displays interactive 3D cutaway + room cells + 4-stage growth path,
 * and triggers the engine's `expand` command when requirements are met.
 */
export function GrowthPanel({
  lab,
  week,
  year,
  expandCmd,
  disabled,
  onExpand,
}: {
  lab: Lab;
  week: number;
  year: number;
  expandCmd?: Command;
  disabled: boolean;
  onExpand: () => void;
}) {
  const { pick, money, day } = useI18n();
  const [view, setView] = useState<"cutaway" | "path">("cutaway");
  const s = lab.institute;
  const levelIdx = Math.max(0, Math.min(MAX_INSTITUTE_LEVEL, s.level));
  const current = (levelIdx + 1) as 1 | 2 | 3 | 4;
  const stage = campusStages[levelIdx];
  const era = v4EraForYear(year);
  const req = growthRequirements(lab);
  const building = !!s.construction;
  const weeksTotal = building ? campusWeeks[levelIdx] : undefined;
  const weeksDone =
    building && weeksTotal && s.construction
      ? Math.max(0, Math.min(weeksTotal, weeksTotal - (s.construction - week)))
      : undefined;
  const rooms = roomsForLevel(lab, current, pick, money);

  return (
    <section className="card" style={{ display: "grid", gap: 14 }}>
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontFamily: "var(--font-serif)" }}>
            {pick("Bina kesiti ve büyüme|Building cutaway and growth")}
          </h2>
          <p className="hint" style={{ margin: "4px 0 0" }}>
            {pick(stage.name)} ·{" "}
            {pick(`Aşama ${current} / 4|Stage ${current} / 4`)} ·{" "}
            {pick(stage.rooms)}
          </p>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            className={"btn" + (view === "cutaway" ? " primary" : "")}
            onClick={() => setView("cutaway")}
          >
            {pick("Kesit ve odalar|Cutaway and rooms")}
          </button>
          <button
            type="button"
            className={"btn" + (view === "path" ? " primary" : "")}
            onClick={() => setView("path")}
          >
            {pick("Büyüme yolu|Growth path")}
          </button>
        </div>
      </header>

      {building && s.construction && weeksTotal !== undefined && weeksDone !== undefined && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(226, 184, 102, 0.14)",
            border: "1px solid #d4b168",
          }}
        >
          <strong>
            {pick("Devam eden inşaat|Active construction")}
            {req ? " · " + pick(req.stage.name) : ""}
          </strong>
          <span className="mono">
            {weeksDone} / {weeksTotal} {pick("hf|wk")}
          </span>
          <span className="hint">
            {pick("Açılış|Opening")} · {day(s.construction)}
          </span>
          <div
            className="v4-week-boxes"
            aria-label={pick(
              `${weeksTotal} haftanın ${weeksDone} haftası tamamlandı|${weeksDone} of ${weeksTotal} weeks complete`,
            )}
          >
            {Array.from({ length: Math.min(weeksTotal, 24) }, (_, idx) => (
              <span
                key={idx}
                className="v4-week-box"
                data-done={idx < weeksDone}
              />
            ))}
          </div>
        </div>
      )}

      {view === "cutaway" ? (
        <div style={{ display: "grid", gap: 14 }}>
          <div className="v4-cutaway-box">
            <LiveDiorama
              set="cutaway"
              era={era}
              level={current}
              fallbackSrc={v4GrowthCutaway(current, current === 3)}
              alt={pick(
                `Enstitü kesiti, aşama ${current}: ${stage.rooms.split("|")[0]}|Institute cutaway, stage ${current}: ${stage.rooms.split("|")[1]}`,
              )}
            />
          </div>

          <div className="v4-room-grid" aria-label={pick("Bina odaları|Building rooms")}>
            {rooms.map((room) => (
              <Link
                key={room.key}
                to={room.to}
                className={`v4-room-cell v4-room-${room.tone}`}
              >
                <strong>{room.title}</strong>
                <span className="hint">{room.subtitle}</span>
                <span className="mono v4-room-meta">{room.meta}</span>
              </Link>
            ))}

            {!building && req && (
              <div className="v4-room-cell v4-room-next">
                <strong>
                  + {pick(req.stage.name)}
                </strong>
                <span className="hint">{pick(req.stage.opens)}</span>
                <div className="v4-growth-reqs">
                  <span className="v4-growth-req mono" data-ok={req.cashOk}>
                    {pick("Nakit|Cash")}: {money(req.cash)} / {money(req.cost)}
                  </span>
                  {req.minRep > 0 && (
                    <span className="v4-growth-req mono" data-ok={req.repOk}>
                      {pick("İtibar|Reputation")}: {req.rep} / {req.minRep}
                    </span>
                  )}
                  {req.minPapers > 0 && (
                    <span className="v4-growth-req mono" data-ok={req.papersOk}>
                      {pick("Yayın|Papers")}: {req.papers} / {req.minPapers}
                    </span>
                  )}
                </div>
                {expandCmd ? (
                  <button
                    type="button"
                    className="btn primary"
                    disabled={disabled}
                    onClick={onExpand}
                    style={{ marginTop: 6 }}
                  >
                    {levelIdx < 2
                      ? pick("Yeni kanat inşa et|Build a wing")
                      : pick("Enstitüye genişlet|Expand to institute")}{" "}
                    · {money(req.cost)} · {req.weeks} {pick("hf|wk")}
                  </button>
                ) : (
                  <span className="hint" style={{ marginTop: 4 }}>
                    {!req.scientificReady
                      ? pick(
                          "Önce itibar ve yayın koşullarını tamamla.|Meet the reputation and publication requirements first.",
                        )
                      : pick(
                          "Bütçe veya kalan süre yetersiz.|Insufficient budget or time left.",
                        )}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="v4-growth-grid">
          {campusStages.map((st) => {
            const done = st.level < levelIdx;
            const active = st.level === levelIdx;
            const nextStage = st.level === levelIdx + 1;
            const locked = st.level > levelIdx;
            const cost = st.level > 0 ? campusCosts[st.level - 1] : 0;
            const wks = st.level > 0 ? campusWeeks[st.level - 1] : 0;
            const statusText = done
              ? pick("Tamam|Done")
              : active
                ? pick("Şu an|Current")
                : nextStage && req?.ready && !building
                  ? pick("Hazır|Ready")
                  : pick("Kilitli|Locked");
            return (
              <article
                key={st.stage}
                className="v4-growth-card"
                data-active={active}
                data-locked={locked && !(nextStage && req?.ready)}
              >
                <img
                  src={v4GrowthFacade(st.stage)}
                  alt={pick(st.name)}
                />
                <div style={{ display: "grid", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <strong>
                      {st.stage}. {pick(st.name)}
                    </strong>
                    <span className="chip">{statusText}</span>
                  </div>
                  <div className="hint">{pick(st.rooms)}</div>
                  <div className="hint">{pick(st.opens)}</div>
                  <div className="mono hint">
                    {4 + st.level}×{4 + st.level} · {pick("Bakım|Upkeep")}{" "}
                    {money(maintenance[st.level])}/{pick("hf|wk")} · +{st.level * 3}{" "}
                    {pick("verim|prod")}
                  </div>
                  {st.level > 0 && (
                    <div className="mono hint">
                      {money(cost)} · {wks} {pick("hf|wk")}
                      {st.minRep > 0 ? ` · ${pick("İtibar|Rep")} ${st.minRep}` : ""}
                      {st.minPapers > 0 ? ` · ${pick("Yayın|Papers")} ${st.minPapers}` : ""}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
