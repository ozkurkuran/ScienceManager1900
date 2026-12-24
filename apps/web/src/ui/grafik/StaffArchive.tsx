import { useState } from "react";
import { useView } from "../../game/client";
import { runway } from "../../game/selectors";
import { runwayAfter } from "../../game/runwayAfter";
import { RunwayChange } from "./RunwayChange";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import {
  affinity,
  burn,
  candidates,
  idleSurcharge,
  isFuturePerson,
  member,
  signingCost,
  specialties,
  traits,
  vacantPost,
} from "../../../../../packages/engine";
import { b, disciplines, names as fieldNames } from "../../../../../packages/content";
import { SkillMeter } from "./SkillMeter";
import { Medallion } from "./ArchiveFace";
import { EraBar } from "./StaffDesk";
import { INVENTED_PEOPLE, isInventedPool } from "../../features/chapters/future";

type Profile = ReturnType<typeof candidates>[number];
type Order = "institute" | "name" | "skill" | "year";

/** Field codes the institute already works in: open fields, else staff specialties. */
function useInstituteFields() {
  const { view: v } = useView();
  const l = v.lab;
  if (l.openFields) return new Set(l.openFields.map((i) => disciplines[i]));
  if (!l.institute) return new Set<string>();
  return new Set(l.staff.flatMap((i) => specialties(member(l.institute, i))));
}

/** Historical scientists as an archive of cards, with the chosen one's file. */
export function StaffArchive({ pool }: { pool: Profile[] }) {
  const g = useView(),
    v = g.view,
    l = v.lab;
  const { pick, money, t } = useI18n();
  const ours = useInstituteFields();
  const [id, choose] = useState<number | null>(null);
  const [field, setField] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<Order>("institute");
  const slot = vacantPost(l);
  const invented = isInventedPool(pool);
  const inField = (p: Profile) => p.fields.some((f) => ours.has(f));
  const needle = query.trim().toLocaleLowerCase();
  const sorters: Record<Order, (a: Profile, c: Profile) => number> = {
    institute: (a, c) => Number(inField(c)) - Number(inField(a)),
    name: (a, c) => a.name.localeCompare(c.name),
    skill: (a, c) => c.skill - a.skill,
    year: (a, c) => a.start - c.start,
  };
  const shown = pool
    .filter((p) => !field || p.fields.includes(field))
    .filter((p) => !needle || p.name.toLocaleLowerCase().includes(needle))
    .sort(sorters[order]);
  // The text list starts on the first profile; so does the archive.
  const selected = pool.find((p) => p.id === id) ?? pool[0];
  const present = disciplines.filter((f) => pool.some((p) => p.fields.includes(f)));
  return (
    <div className="g-staff-split g-archive-split">
      <div className="g-staff-main">
        <header className="g-staff-head">
          <div>
            <h2>{pick(invented ? INVENTED_PEOPLE.title : "Tarihsel profiller|Historical profiles")}</h2>
            <p>
              {pick(
                invented
                  ? INVENTED_PEOPLE.about
                  : "Dönemin gerçek bilim insanları. Kurgusal oyun puanlarıyla gelir; portre yerine arşiv kartı kullanılır.|Real scientists of the period with fictional game ratings; shown as archive cards rather than portraits.",
              )}
            </p>
          </div>
          <div className="g-archive-tools">
            <input
              type="search"
              aria-label={pick("Ad ara|Search by name")}
              placeholder={pick("Ad ara|Search by name")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label={pick("Sıralama|Sort order")}
              value={order}
              onChange={(e) => setOrder(e.target.value as Order)}
            >
              <option value="institute">{pick("Kurum dalları önce|Institute fields first")}</option>
              <option value="name">{pick("Ada göre|By name")}</option>
              <option value="skill">{pick("Ustalığa göre|By skill")}</option>
              <option value="year">{pick("Döneme göre|By period")}</option>
            </select>
          </div>
        </header>
        <div className="g-filter" role="group" aria-label={pick("Dala göre süz|Filter by field")}>
          <button type="button" aria-pressed={!field} onClick={() => setField(null)}>
            {pick("Tümü|All")} · {pool.length}
          </button>
          {present.map((f) => (
            <button key={f} type="button" aria-pressed={field === f} onClick={() => setField(field === f ? null : f)}>
              {pick(fieldNames[f])}
            </button>
          ))}
        </div>
        {pool.length ? (
          <div className="g-archive-grid">
            {shown.map((p) => (
              <button
                key={p.id}
                type="button"
                className="g-archive-card"
                aria-pressed={selected?.id === p.id}
                aria-label={p.name + " · " + pick("profili aç|open profile")}
                onClick={() => choose(p.id)}
              >
                <Medallion name={p.name} />
                <strong>{p.name}</strong>
                <span className="mono g-archive-years">
                  {p.start}–{p.end}
                </span>
                <span className="g-chips">
                  {p.fields.map((f) => (
                    <span key={f} className="g-chip">
                      {pick(fieldNames[f])}
                    </span>
                  ))}
                </span>
                {inField(p) && <span className="g-chip g-chip-ok">{pick("Kurum dalında|Institute field")}</span>}
                <span className="g-archive-foot mono">
                  <span>{p.skill}/20</span>
                  <span>{slot === undefined ? "—" : money(b.salary[slot - 1]) + pick("/hf|/wk")}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="g-empty">{pick("Bu dönemde başka aday yok.|No further candidates this period.")}</p>
        )}
        {pool.length > 0 && (
          <p className="g-archive-count">
            {shown.length} / {pool.length} {pick("gösteriliyor|shown")}
          </p>
        )}
      </div>
      {selected && <ArchiveFile key={selected.id} p={selected} inField={inField(selected)} />}
      {selected && <ArchiveBar p={selected} />}
    </div>
  );
}

function useRecruit(p: Profile) {
  const g = useView(),
    v = g.view,
    l = v.lab;
  const slot = vacantPost(l);
  const weekly = burn(l);
  const cost = slot === undefined ? 0 : signingCost(slot, p.id);
  const salary = slot === undefined ? 0 : b.salary[slot - 1];
  // Idle cost of one more researcher off a project (zero before management rules).
  const surcharge = idleSurcharge(l, "staff");
  return {
    slot,
    cost,
    salary,
    surcharge,
    before: runway(l.cash, weekly),
    after: slot === undefined ? null : runwayAfter(l, { cost, hire: slot }),
    hire: g.acts.find((c) => c.type === "recruit" && c.d === p.id),
    disabled: g.isBusy || g.isReady || v.over,
  };
}

function Runway({ before, after }: { before: number | null; after: number | null }) {
  return <RunwayChange before={before} after={after} />;
}

function ArchiveFile({ p, inField }: { p: Profile; inField: boolean }) {
  const g = useView(),
    l = g.view.lab;
  const { pick, money, t } = useI18n();
  const r = useRecruit(p);
  const fitOf = (code: string) =>
    Math.max(0, ...(l.openFields ?? []).map((i) => affinity(code, disciplines[i])));
  const fitLabel = (code: string) =>
    pick(fitOf(code) >= 0.5 ? "yakın|close" : fitOf(code) >= 0.25 ? "ilgili|related" : "uzak|distant");
  const newFields = p.fields.filter((code) => !l.openFields?.includes(disciplines.indexOf(code)));
  return (
    <aside className="g-dossier g-archive-file" aria-label={p.name}>
      <span className="g-stamp-line g-file-corner">
        {pick(isFuturePerson(p.id) ? "Kurgu|Fiction" : "Tarihsel profil|Historical profile")}
      </span>
      <Medallion name={p.name} large />
      <h3>{p.name}</h3>
      <p className="mono g-archive-years">
        {p.start}–{p.end}
      </p>
      <p className="g-archive-subject">{pick(p.subject)}</p>
      <p className="g-chips">
        {p.fields.map((f) => (
          <span key={f} className="g-chip">
            {pick(fieldNames[f])}
          </span>
        ))}
        <span className="g-chip g-chip-plain">{pick(traits[p.trait])}</span>
        {inField && <span className="g-chip g-chip-ok">{pick("Kurum dalında uzman|Expert in an institute field")}</span>}
      </p>
      <SkillMeter value={p.skill} label={t("staff.skill")} />
      {l.openFields && newFields.length > 0 && (
        <p className="g-archive-fit">
          {pick("Açılacak dallar|New disciplines")} ·{" "}
          {newFields.map((code) => pick(fieldNames[code]) + " (" + fitLabel(code) + ")").join(", ")}
        </p>
      )}
      {r.slot === undefined ? (
        <p className="g-file-warn">
          {pick("Tüm kadrolar dolu. Önce bir kadro aç.|All posts are filled. Free a post first.")}
        </p>
      ) : (
        <>
          <dl className="g-ledger">
            <div>
              <dt>{pick("Haftalık maaş|Weekly salary")}</dt>
              <dd className="mono">{money(r.salary)}</dd>
            </div>
            <div>
              <dt>{t("staff.hireCost")}</dt>
              <dd className="mono">{money(r.cost)}</dd>
            </div>
            {l.management && (
              <div>
                <dt>{pick("Boştayken haftalık ek gider|Weekly surcharge while idle")}</dt>
                <dd className="mono">{money(r.surcharge)}</dd>
              </div>
            )}
            <div>
              <dt>{pick("Nakit ömrü|Cash runway")}</dt>
              <dd>
                <Runway before={r.before} after={r.after} />
              </dd>
            </div>
          </dl>
          <button
            className="btn btn-primary btn-block g-hire"
            type="button"
            disabled={r.disabled || !r.hire}
            onClick={() => r.hire && g.send(r.hire)}
          >
            {t("staff.hire")} · {p.name}
          </button>
          {!r.hire && !g.view.over && <p>{t("market.noCash")}</p>}
        </>
      )}
      <p className="hint">
        {pick(
          isFuturePerson(p.id)
            ? INVENTED_PEOPLE.hiring
            : "Tarihsel profiller kurgusal puanlarla en düşük maaşlı boş kadroya atanır. Dönem sonunda aynı maaşla görevi normal kadro devralır. Her bilim insanını bir kez işe alabilirsin. İşe alındıktan sonra görev ver; yoksa boşta gider yazar.|Historical figures have fictional ratings and take the lowest-paid open post. A regular researcher takes over at the same pay after the period. Each scientist can be hired once. Assign a task after hiring, or idle costs accrue.",
        )}{" "}
        <Link to="/scientists">{pick("Araştırmacı gelişimi ve eğitim|Researcher development and education")}</Link>
      </p>
      <EraBar />
    </aside>
  );
}

/** Phone: the chosen profile and its hire button stay pinned above the dock. */
function ArchiveBar({ p }: { p: Profile }) {
  const g = useView();
  const { pick, money, t } = useI18n();
  const r = useRecruit(p);
  return (
    <div className="g-archive-bar">
      <Medallion name={p.name} />
      <p>
        <strong>{p.name}</strong> · {p.fields.map((f) => pick(fieldNames[f])).join(", ")} · {p.skill}/20
        <br />
        {r.slot !== undefined && (
          <>
            {money(r.salary)}
            {pick("/hf|/wk")} · {pick("giriş|signing")} {money(r.cost)} · <Runway before={r.before} after={r.after} />
          </>
        )}
      </p>
      {r.slot !== undefined && (
        <button
          type="button"
          className="btn btn-primary"
          aria-label={t("staff.hire") + " · " + p.name}
          disabled={r.disabled || !r.hire}
          onClick={() => r.hire && g.send(r.hire)}
        >
          {t("staff.hire")}
        </button>
      )}
    </div>
  );
}
