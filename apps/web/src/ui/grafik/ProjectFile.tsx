/** Sections of the project file drawer (Grafik): team, budget, priority, rivals, history, archives. */
import { useState } from "react";
import {
  burn,
  fieldBonus,
  fieldOf,
  fieldWeeks,
  member,
  researchScale,
  scientistById,
} from "../../../../../packages/engine";
import { b, demo, pilot } from "../../../../../packages/content";
import type { Project } from "../../../../../packages/contracts";
import { useView } from "../../game/client";
import { priorityChain, runway } from "../../game/selectors";
import { runwayTone } from "../../game/runwayTone";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { DeviceCondition, LeadButtons } from "../../components/Operations";
import { FieldArchive } from "../../components/FieldArchive";
import { Dossier } from "../../screens/Council";
import { DeviceChip, useKindLabel } from "../../screens/common";
import { DeviceSprite, Face, usePlainNames } from "./ProjectParts";
import { spendShare } from "./projectModel";

export type FileSectionId = "team" | "budget" | "priority" | "rivals" | "archive";

function useExperience(q: number) {
  const { view: v } = useView();
  const { t } = useI18n();
  const names = usePlainNames();
  return (slot: number, author?: number) => {
    const s = v.lab.institute;
    if (!s || !v.science) return "";
    const person = author === undefined ? member(s, slot) : scientistById(s, author);
    const field = fieldOf(q, true);
    return (
      " · " + names.field(q) + " · " + t("common.weeks", { n: fieldWeeks(person, field) }) + " · +" + fieldBonus(person, field)
    );
  };
}

/** Planned allocation of the project: setup plus the first estimate's running weeks. */
export function allocatedBudget(v: ReturnType<typeof useView>["view"], q: number) {
  const initial = v.timeline?.estimates[q];
  return initial === undefined ? null : (v.science ? pilot[q].cost : 0) + initial * b.run;
}

export function TeamSection({ p }: { p: Project }) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick } = useI18n();
  const names = usePlainNames();
  const experience = useExperience(p.q);
  const [picking, setPicking] = useState(false);
  const scale = researchScale(v.lab);
  const limit = v.lab.openFields ? scale.teamLimit : Math.max(p.team.length + 1, 3);
  const assign = acts.filter((c) => c.type === "assign" && c.q === p.q);
  const remove = acts.filter((c) => c.type === "remove" && c.q === p.q);
  const free = Math.max(0, Math.min(limit, 3) - p.team.length);
  const disabled = g.isBusy || v.over || g.isReady;
  const device = p.d >= 0 ? v.lab.devices[p.d] : null;
  return (
    <section className="pj-file-section" data-file-section="team" aria-labelledby="pj-file-team">
      <h3 id="pj-file-team" className="pj-eyebrow">
        {t("research.teamDevices")}
        {v.lab.openFields && (
          <>
            {" "}
            · {pick("Proje ekibi|Project team")} {p.team.length}/{scale.teamLimit}
          </>
        )}
      </h3>
      <div className="pj-team">
        {p.team.map((i, k) => {
          const rm = remove.find((c) => c.i === i);
          return (
            <div className="pj-member" key={i}>
              <Face slot={i} large />
              <b>{names.person(i, p.authors?.[k])}</b>
              <span className="pj-muted">
                {(k ? t("research.member") : t("research.leadRole")) + experience(i, p.authors?.[k])}
              </span>
              {rm && (
                <button type="button" className="btn btn-sm" disabled={disabled} onClick={() => g.send(rm)}>
                  − {t("research.removeHint")}
                </button>
              )}
            </div>
          );
        })}
        {Array.from({ length: free }, (_, k) =>
          assign.length ? (
            <button
              key={"slot" + k}
              type="button"
              className="pj-slot"
              aria-expanded={picking}
              aria-controls="pj-assign-list"
              onClick={() => setPicking(!picking)}
            >
              + {pick("Ekibe ekle|Add to team")}
            </button>
          ) : (
            <Link key={"slot" + k} className="pj-slot" to="/staff">
              + {pick("Ekibe ekle|Add to team")}
              <small>{pick("Boşta kimse yok|Nobody free")}</small>
            </Link>
          ),
        )}
        <div className="pj-device-card">
          {device && <DeviceSprite d={p.d} scale={2} />}
          <span>
            <b>{p.accessWeek!==undefined?pick("Ortak tesis|Shared facility"):names.device(p.d)}</b>
            {p.accessWeek!==undefined&&p.accessWeek>v.t&&<small>{pick("Bekleme|Wait")} · {t("common.weeks",{n:p.accessWeek-v.t})}</small>}
            {p.prepDevice!==undefined&&<small>{pick("Hazırlık|Preparation")} · {names.model(p.prepDevice)}</small>}
            {device && <DeviceChip d={p.d} />}
          </span>
        </div>
      </div>
      {picking && assign.length > 0 && (
        <ul className="pj-assign" id="pj-assign-list">
          {assign.map((c) => (
            <li key={c.i}>
              <button
                type="button"
                className="pj-card-action"
                data-research-action="assign"
                disabled={disabled}
                onClick={() => {
                  setPicking(false);
                  g.send(c);
                }}
              >
                <b>
                  {pick("Ekibe ekle|Add to team")} · {names.person(c.i!)}
                </b>
                <span className="pj-card-hint">
                  {t("research.assignHint")}
                  {experience(c.i!)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {p.d >= 0 && <DeviceCondition d={p.d} />}
      {device?.broken && (
        <p className="pj-callout pj-callout-danger">
          {t("research.deviceBroken")} <Link to="/devices/workshop">{t("fix.repairDevice")} →</Link>
        </p>
      )}
      {v.lab.openFields && scale.teamLimit < 7 && (
        <p className="pj-muted">
          {pick(
            "Birden fazla dalda yayın yaparak ekip sınırını artırabilirsin.|Publish in multiple disciplines to raise the team limit.",
          )}
        </p>
      )}
      <Retool q={p.q} />
      <LeadButtons q={p.q} />
    </section>
  );
}

/** Device or method change (same command as Metin's picker, names without circumflex). */
function Retool({ q }: { q: number }) {
  const g = useView();
  const { pick } = useI18n();
  const names = usePlainNames();
  const options = g.acts.filter((k) => k.type === "retool" && k.q === q);
  const [choice, setChoice] = useState(0);
  if (!options.length) return null;
  const c = options[Math.min(choice, options.length - 1)];
  return (
    <div className="pj-retool">
      <label className="field">
        <b>{pick("Cihaz veya yöntem değiştir|Change device or method")}</b>
        <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
          {options.map((k, i) => (
            <option key={k.d + "/" + k.m} value={i}>
              {names.device(k.d!)} · {names.method(q, k.m!)}
            </option>
          ))}
        </select>
      </label>
      <div className="pj-retool-row">
        <span className="pj-muted">
          {pick(
            "Toplanan ölçümler kalır; yeni cihazın ölçümleri ayrı grup sayılır. Sıradaki ölçüme doğru ilerleme sıfırlanır.|Readings so far are kept; the new device's readings form a separate group. Progress toward the next reading is lost.",
          )}
        </span>
        <button
          type="button"
          className="btn"
          disabled={g.isBusy || g.view.over || g.isReady}
          onClick={() => g.send(c)}
        >
          {pick("Değiştir|Change")}
        </button>
      </div>
    </div>
  );
}

export function BudgetSection({ p }: { p: Project }) {
  const { view: v } = useView();
  const { t, pick, money } = useI18n();
  const allocated = allocatedBudget(v, p.q);
  const before = runway(v.lab.cash, burn(v.lab));
  const share = spendShare(p.spent, allocated);
  const rows: [string, string][] = [
    [t("research.weeklyRun"), p.status === "active" ? money(b.run) : "—"],
    [t("research.setup"), v.science ? money(pilot[p.q].cost) : "—"],
  ];
  if (allocated !== null) rows.push([pick("Ayrılan (plana göre)|Allocated (per plan)"), money(allocated)]);
  if (p.spent !== undefined) rows.push([pick("Harcanan|Spent"), money(p.spent)]);
  return (
    <section className="pj-file-section" data-file-section="budget" aria-labelledby="pj-file-budget">
      <h3 id="pj-file-budget" className="pj-eyebrow">
        {t("research.budget")}
      </h3>
      <dl className="pj-table">
        {rows.map(([k, val]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className="mono">{val}</dd>
          </div>
        ))}
      </dl>
      {allocated !== null && p.spent !== undefined && (
        <div
          className="pj-spend"
          role="img"
          aria-label={pick("Ayrılan bütçeden harcanan|Spent of the allocated budget") + ": " + money(p.spent) + " / " + money(allocated)}
        >
          <span style={{ flexGrow: share }} />
          <span style={{ flexGrow: 1 - share }} />
        </div>
      )}
      <dl className="pj-table pj-table-total">
        <div>
          <dt>{t("stat.runway")}</dt>
          <dd className={"mono pj-tone-" + runwayTone(before)}>
            {before === null ? "—" : t("common.approxWeeks", { n: before })}
          </dd>
        </div>
      </dl>
    </section>
  );
}

const STEPS = [
  ["observation", "priority.observation"],
  ["report", "priority.report"],
  ["publication", "priority.publication"],
  ["verification", "priority.verification"],
] as const;

export function PrioritySection({ q }: { q: number }) {
  const { view: v } = useView();
  const { t, day } = useI18n();
  const chain = priorityChain(v, q);
  return (
    <section className="pj-file-section" data-file-section="priority" aria-labelledby="pj-file-priority">
      <h3 id="pj-file-priority" className="pj-eyebrow">
        {t("priority.title")}
      </h3>
      <ol className="pj-priority">
        {STEPS.map(([k, label]) => {
          const s = chain[k];
          return (
            <li key={k} data-known={s ? true : undefined}>
              <span>
                <b>{t(label)}</b>
                {s && (
                  <>
                    {" "}
                    ·{" "}
                    {s.holders.map((a) => (a === v.lab.id ? t("common.you") : demo.labs[a])).join(" + ")}
                    {s.holders.length > 1 && " · " + t("priority.shared")}
                  </>
                )}
              </span>
              {s ? <span className="mono">{day(s.week)}</span> : <i className="pj-unknown">{t("common.unknown")}</i>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function useProjectNews(q: number) {
  const { view: v } = useView();
  return {
    known: v.lab.inbox.filter((n) => n.q === q && n.source !== v.lab.id),
    history: v.lab.inbox.filter((n) => n.q === q && n.source === v.lab.id && n.kind !== "reading"),
  };
}

export function RivalsSection({ q }: { q: number }) {
  const { t, pick, dayShort } = useI18n();
  const names = usePlainNames();
  const kind = useKindLabel();
  const { known, history } = useProjectNews(q);
  const labs = [...new Set(known.map((n) => n.source))];
  return (
    <>
      <section className="pj-file-section" data-file-section="rivals" aria-labelledby="pj-file-rivals">
        <h3 id="pj-file-rivals" className="pj-eyebrow">
          {t("research.rivalsKnown")}
        </h3>
        {known.length ? (
          <ul className="pj-news">
            {known.map((n) => (
              <li key={n.id}>
                <b>{names.lab(n.source)}</b> · {kind.news(n.kind)}
                <span className="pj-muted">
                  {t("news.event", { date: dayShort(n.t) })} · {t("news.arrived", { date: dayShort(n.arrival) })}
                </span>
              </li>
            ))}
            {labs.map((a) => (
              <li key={"fog" + a} className="pj-muted">
                {names.lab(a)} · {pick("Ölçümleri ve kanıt düzeyi|Readings and evidence level")} ·{" "}
                <i className="pj-unknown">{pick("bilinmiyor|unknown")}</i>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {t("research.rivalsNone")} <span className="pj-muted">{t("research.rivalsNote")}</span>
          </p>
        )}
        {known.length > 0 && <p className="pj-muted">{t("research.rivalsNote")}</p>}
      </section>
      <section className="pj-file-section" aria-labelledby="pj-file-history">
        <h3 id="pj-file-history" className="pj-eyebrow">
          {t("research.history")}
        </h3>
        <ol className="pj-history">
          {history.map((n) => (
            <li key={n.id}>
              <span className="mono">{dayShort(n.t)}</span> {kind.news(n.kind)}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

/** Historical source file and the SCI/EDU archive, opened from the header links. */
export function ArchiveSection({ q }: { q: number }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  return (
    <section className="pj-file-section" data-file-section="archive" aria-labelledby="pj-file-archive">
      <h3 id="pj-file-archive" className="pj-eyebrow">
        {pick("Kaynaklar ve arşiv|Sources and archive")}
      </h3>
      <Dossier q={q} />
      {v.science && <FieldArchive key={q} initial={pilot[q].key.slice(0, 3)} />}
    </section>
  );
}
