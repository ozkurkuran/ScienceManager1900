import "./staff.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { useView } from "../../game/client";
import { runway } from "../../game/selectors";
import { runwayTone } from "../../game/runwayTone";
import { useI18n } from "../../i18n";
import { Link, useRoute } from "../../router";
import { useMedia } from "../../settings";
import { SPECIALTY_RULES } from "../../components/Development";
import { StaffTable } from "../../screens/Institute";
import { StaffState } from "../../components/Operations";
import { PersonProfile } from "../../screens/Profiles";
import { BondStrip } from "../../features/bonds/People";
import { useNames } from "../../screens/common";
import {
  active,
  burn,
  candidates,
  idleSurcharge,
  member,
  isFuturePerson,
  profileFor,
  researchScale,
  specialties,
  vacantPost,
  yearAt,
} from "../../../../../packages/engine";
import { b, demo, disciplines, names as fieldNames } from "../../../../../packages/content";
import { Portrait } from "./ResearchBoard";
import { ArchiveFace, Medallion } from "./ArchiveFace";
import { StaffTasks } from "./StaffTasks";
import { SkillMeter } from "./SkillMeter";
import { StaffArchive } from "./StaffArchive";
import { StaffApplicants } from "./StaffApplicants";
import { FictionMark } from "../../features/chapters/FictionMark";
import { INVENTED_PEOPLE, isInventedPool } from "../../features/chapters/future";

export { initialsOf, Medallion } from "./ArchiveFace";

/** Skill shown to the player, derived from public salary data (engine rule). */
export const skill = (i: number) =>
  Math.round(100 * (i ? 0.55 + b.salary[i - 1] / 3000 : b.founder));

/** Project code as the research screens print it: R-01 for the first topic. */
export const projectCode = (q: number) => "R-" + String(q + 1).padStart(2, "0");

/** Media query of the graphic interface's phone layout (matches the CSS breakpoint). */
export const PHONE = "(max-width: 760px)";

type Tab = "roster" | "archive" | "applicants";

/** Period, open fields and team limits for science careers. */
export function EraBar() {
  const { view: v } = useView();
  const { pick, year } = useI18n();
  const l = v.lab;
  if (!v.science || !v.campaign || !v.departments) return null;
  const scale = researchScale(l);
  if (!l.openFields)
    return (
      <section className="g-era" aria-label={pick("Dönem|Period")}>
        <strong>
          {pick("Dönem|Period")} · {year(v.t)}
        </strong>
        {l.multidisciplinary ? (
          <Link className="btn" to="/research/new">
            {pick("Beş dalda araştırma yap|Research across all five disciplines")}
          </Link>
        ) : (
          <span>
            {pick(
              "Her daldan aday alabilirsin. İlk işe alımın tüm dallarda araştırma yapmayı kalıcı olarak açar.|Recruit from any discipline. Your first hire permanently opens research in all fields.",
            )}
          </span>
        )}
      </section>
    );
  return (
    <section className="g-era" aria-label={pick("Dönem|Period")}>
      <strong>
        {pick("Dönem|Period")} · {year(v.t)}
      </strong>
      <span>{pick("Açık dallar|Open fields")}</span>
      <span className="g-era-fields">
        {l.openFields.map((i) => (
          <span key={i} className="chip">
            {pick(fieldNames[disciplines[i]])}
          </span>
        ))}
      </span>
      <span className="g-era-limits">
        {pick("Proje başına en fazla|Team limit per project")} <b className="mono">{scale.teamLimit}</b> ·{" "}
        {pick("fon tutarı|grant amount")} <b className="mono">×{scale.grantFactor}</b>
      </span>
      <details className="g-era-rules">
        <summary>{pick("Uzmanlık kuralları|Specialty rules")}</summary>
        <p>{pick(SPECIALTY_RULES)}</p>
      </details>
    </section>
  );
}

/**
 * Staff as three tabs: the roster as cards with a dossier on the right, the
 * archive of historical profiles and the applications side by side. Every tab
 * stays in the page (hidden when inactive) so the selection survives a switch.
 */
export function StaffDesk() {
  const { view: v } = useView();
  const { pick, money } = useI18n();
  const route = useRoute();
  const l = v.lab;
  const [tab, setTab] = useState<Tab>(route === "/staff/hiring" ? "applicants" : "roster");
  const historic = !!(v.science && l.institute);
  const pool = historic ? candidates(l, yearAt(v.t)) : [];
  const invented = isInventedPool(pool);
  const applicants = demo.names.map((_, i) => i).filter((i) => !l.staff.includes(i));
  const weeks = runway(l.cash, burn(l));
  const tabs: [Tab, string, string][] = [
    ["roster", pick("Kadro|Roster") + " · " + l.staff.length, pick("Kadro|Roster")],
    ...(historic
      ? [
          [
            "archive",
            pick(invented ? INVENTED_PEOPLE.title : "Tarihsel profiller|Historical profiles") + " · " + pool.length,
            pick(invented ? INVENTED_PEOPLE.tab : "Tarihsel|Historical"),
          ] as [Tab, string, string],
        ]
      : []),
    ["applicants", pick("Başvurular|Applications") + " · " + applicants.length, pick("Başvuru|Applicants")],
  ];
  const counts: Record<Tab, number> = { roster: l.staff.length, archive: pool.length, applicants: applicants.length };
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    const at = tabs.findIndex(([id]) => id === tab);
    const next =
      e.key === "Home"
        ? tabs[0][0]
        : e.key === "End"
          ? tabs[tabs.length - 1][0]
          : keys[e.key]
            ? tabs[(at + keys[e.key] + tabs.length) % tabs.length][0]
            : undefined;
    if (!next) return;
    e.preventDefault();
    setTab(next);
    e.currentTarget.querySelector<HTMLElement>('[data-tab="' + next + '"]')?.focus();
  };
  return (
    <div className="g-staff">
      <header className="g-staff-mhead">
        <h1>{pick("Personel|Staff")}</h1>
        <p className="mono" data-tone={runwayTone(weeks)}>
          {money(l.cash)} · ≈{weeks ?? "—"} {pick("hf|wk")}
        </p>
      </header>
      <div className="g-staff-top">
        <div className="g-staff-tabs" role="tablist" aria-label={pick("Personel|Staff")} onKeyDown={move}>
          {tabs.map(([id, label, short]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={"g-staff-tab-" + id}
              data-tab={id}
              aria-selected={tab === id}
              aria-controls={"g-staff-panel-" + id}
              aria-label={label}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
            >
              <span className="g-tab-long">{label}</span>
              <span className="g-tab-short" aria-hidden>
                {short} · {counts[id]}
              </span>
            </button>
          ))}
        </div>
        {l.management && (
          <p className="g-staff-surcharge">
            {pick("Projede çalışmayan her araştırmacı maaşa ek|Every researcher off a project adds")}{" "}
            <b className="mono">
              {money(idleSurcharge(l, "staff"))}
              {pick("/hf|/wk")}
            </b>{" "}
            {pick("gider yazar|in costs")}
          </p>
        )}
      </div>
      <section
        role="tabpanel"
        id="g-staff-panel-roster"
        aria-labelledby="g-staff-tab-roster"
        hidden={tab !== "roster"}
      >
        <Roster
          open={setTab}
          canArchive={historic && pool.length > 0}
          archive={pool.length}
          invented={invented}
          applicants={applicants.length}
        />
      </section>
      {historic && (
        <section
          role="tabpanel"
          id="g-staff-panel-archive"
          aria-labelledby="g-staff-tab-archive"
          hidden={tab !== "archive"}
        >
          <StaffArchive pool={pool} />
        </section>
      )}
      <section
        role="tabpanel"
        id="g-staff-panel-applicants"
        aria-labelledby="g-staff-tab-applicants"
        hidden={tab !== "applicants"}
      >
        <StaffApplicants applicants={applicants} />
      </section>
    </div>
  );
}

/** Weekly salaries, idle staff, posts and team size under the roster. */
function RosterStats() {
  const { view: v } = useView();
  const { pick, money } = useI18n();
  const names = useNames();
  const l = v.lab;
  const surcharge = l.management ? idleSurcharge(l, "staff") : 0;
  const salaries = l.staff.filter((i) => i > 0).reduce((s, i) => s + b.salary[i - 1], 0);
  const idle = l.staff.filter(
    (i) => !l.projects.some((p) => active(p) && p.team.includes(i)) && l.paidWork?.slot !== i,
  );
  const posts = b.salary.length + 1;
  const limit = researchScale(l).teamLimit;
  const running = l.projects.find(active);
  return (
    <dl className="g-staff-stats">
      <div>
        <dt>{pick("Haftalık maaşlar|Weekly salaries")}</dt>
        <dd className="mono">{money(salaries)}</dd>
        <small>{pick("kurucu maaş almaz|the founder draws no salary")}</small>
      </div>
      <div>
        <dt>{pick("Boşta|Idle")}</dt>
        <dd className="mono">
          {idle.length} {pick("kişi|people")}
        </dd>
        {surcharge > 0 && (
          <small>
            +{money(surcharge)}
            {pick("/hf ek gider|/wk extra each")}
          </small>
        )}
      </div>
      <div className="g-wide-stat">
        <dt>{pick("Kadro yeri|Posts")}</dt>
        <dd className="mono">
          {l.staff.length} / {posts}
        </dd>
        <small>{pick("kurucu dahil|including the founder")}</small>
      </div>
      <div className="g-wide-stat">
        <dt>{pick("Proje başına ekip|Team per project")}</dt>
        <dd className="mono">
          {pick("en fazla|at most")} {limit}
        </dd>
        {running && (
          <small title={names.topic(running.q)}>
            {projectCode(running.q)} {pick("ekibi|team")} {running.team.length}/{limit}
          </small>
        )}
      </div>
    </dl>
  );
}

function Roster({
  open,
  canArchive,
  archive,
  invented,
  applicants,
}: {
  open: (tab: Tab) => void;
  canArchive: boolean;
  archive: number;
  invented: boolean;
  applicants: number;
}) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const l = v.lab;
  const phone = useMedia(PHONE);
  const [picked, choose] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const [table, setTable] = useState(false);
  const person = l.staff.includes(picked ?? -1) ? picked! : l.staff[0];
  const posts = b.salary.length + 1;
  const free = vacantPost(l) !== undefined && (applicants > 0 || canArchive);
  const select = (i: number) => {
    choose(i);
    setSheet(true);
  };
  const close = () => {
    setSheet(false);
    document.querySelector<HTMLElement>('.g-staff-card[data-slot="' + person + '"]')?.focus();
  };
  const modal = phone && sheet;
  return (
    <div className="g-staff-split">
      <div className="g-staff-main">
        <header className="g-staff-head">
          <div>
            <h2>
              {pick("Kadro|Roster")} · {l.staff.length} {pick("kişi|people")}
            </h2>
            <p>{pick("Bir araştırmacıya tıkla, görevini sağda seç.|Pick a researcher, then choose a task on the right.")}</p>
          </div>
          <div className="g-toggle" role="group" aria-label={pick("Görünüm|View")}>
            <button type="button" aria-pressed={!table} onClick={() => setTable(false)}>
              {pick("Kartlar|Cards")}
            </button>
            <button type="button" aria-pressed={table} onClick={() => setTable(true)}>
              {pick("Tablo|Table")}
            </button>
          </div>
        </header>
        <div className="g-staff-scroll">
          {table ? (
            <div className="g-staff-table">
              <StaffTable />
            </div>
          ) : (
            <div className="g-staff-cards">
              {l.staff.map((i) => (
                <StaffCard key={i} i={i} selected={person === i} onSelect={() => select(i)} />
              ))}
              {free && (
                <div className="g-staff-vacancy">
                  <Plus aria-hidden size={34} />
                  <strong>
                    {pick("Boş kadro yeri|Open post")}
                    <span className="g-vacancy-count mono">
                      {" "}
                      · {l.staff.length}/{posts}
                    </span>
                  </strong>
                  <p>
                    {canArchive
                      ? pick(
                          invented ? INVENTED_PEOPLE.vacancy : "Başvurulardan ya da tarihsel profillerden birini işe al.|Hire from the applications or the historical profiles.",
                        )
                      : pick("Başvurulardan birini işe al.|Hire one of the applicants.")}
                  </p>
                  {applicants > 0 && (
                    <button type="button" className="g-link" onClick={() => open("applicants")}>
                      {pick("Başvurular|Applications")} · {applicants} →
                    </button>
                  )}
                  {canArchive && (
                    <button type="button" className="g-link" onClick={() => open("archive")}>
                      {pick(invented ? INVENTED_PEOPLE.title : "Tarihsel profiller|Historical profiles")} · {archive} →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <RosterStats />
      </div>
      {person !== undefined && (
        <>
          {modal && <div className="g-sheet-backdrop" onClick={close} aria-hidden />}
          <DossierPanel
            key={person}
            i={person}
            open={sheet}
            modal={modal}
            onClose={close}
            name={names.person(person)}
          />
        </>
      )}
    </div>
  );
}

/**
 * The dossier: a side panel on desktop, a bottom sheet ("Görev ver") on a
 * phone. As a sheet it is a modal dialog: focus moves to its close button,
 * Tab stays inside and Escape closes it.
 */
function DossierPanel({
  i,
  open,
  modal,
  onClose,
  name,
}: {
  i: number;
  open: boolean;
  modal: boolean;
  onClose: () => void;
  name: string;
}) {
  const { pick } = useI18n();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (modal) ref.current?.querySelector<HTMLElement>(".g-dossier-close")?.focus();
  }, [modal]);
  const keep = (e: KeyboardEvent<HTMLElement>) => {
    if (!modal) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const items = [
      ...(ref.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], select:not([disabled]), summary, input:not([disabled]), [tabindex="0"]',
      ) ?? []),
    ].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0],
      last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  return (
    <aside
      ref={ref}
      className="g-dossier"
      data-open={open || undefined}
      role={modal ? "dialog" : undefined}
      aria-modal={modal || undefined}
      aria-label={pick("Görev ver|Assign task") + " · " + name}
      onKeyDown={keep}
    >
      <span className="g-sheet-handle" aria-hidden />
      <button type="button" className="g-dossier-close" aria-label={pick("Kapat|Close")} onClick={onClose}>
        <X size={18} aria-hidden />
      </button>
      <Dossier i={i} />
    </aside>
  );
}

function StaffCard({ i, selected, onSelect }: { i: number; selected: boolean; onSelect: () => void }) {
  const { view: v } = useView();
  const { t, pick, money } = useI18n();
  const names = useNames();
  const l = v.lab;
  const p = l.institute ? member(l.institute, i) : undefined;
  const historical = p ? profileFor(p.id) : undefined;
  const job = l.projects.find((x) => active(x) && x.team.includes(i));
  const booking = l.paidWork?.slot === i;
  const surcharge = l.management ? idleSurcharge(l, "staff") : 0;
  const name = names.person(i);
  const idle = !job && !booking;
  return (
    <button type="button" className="g-staff-card" data-slot={i} aria-pressed={selected} onClick={onSelect}>
      <span className="g-staff-frame" data-archive={historical ? true : undefined}>
        {historical ? <ArchiveFace name={historical.name} /> : <Portrait id={i} />}
        {job ? (
          <span className="g-staff-job">
            <span className="g-job-code">{projectCode(job.q)}</span>
            <span className="g-job-topic"> · {names.topic(job.q)}</span>
          </span>
        ) : booking ? (
          <span className="g-staff-job">{pick("Ücretli iş|Paid work")}</span>
        ) : (
          <span className="g-stamp-idle">{pick("Boşta|Idle")}</span>
        )}
      </span>
      <span className="g-staff-body">
        <strong>{name}</strong>
        <span className="g-staff-role">
          {i ? t("staff.researcher") : t("staff.founder")}
          {historical && !isFuturePerson(historical.id) && " · " + pick("tarihsel profil|historical profile")} <FictionMark person={p?.id} />
        </span>
        {p && (
          <span className="g-chips">
            {specialties(p).map((f) => (
              <span key={f} className="g-chip">
                {pick(fieldNames[f])}
              </span>
            ))}
          </span>
        )}
        {p ? (
          <SkillMeter value={p.skill} label={t("staff.skill")} />
        ) : (
          <span>
            {t("staff.skill")} <b className="mono">{skill(i)} / 100</b>
          </span>
        )}
        <span className="g-staff-pay">
          <span>{pick("Haftalık maaş|Weekly salary")}</span>
          <b className="mono">{i ? money(b.salary[i - 1]) : money(0)}</b>
        </span>
        {idle && surcharge > 0 && i > 0 && (
          <span className="g-staff-idle">
            {pick("Görevsiz|No task")} · +{money(surcharge)}
            {pick("/hf|/wk")}
          </span>
        )}
        {idle && (
          <span className="g-staff-assign" aria-hidden>
            {pick("Görev ver|Assign task")}
          </span>
        )}
      </span>
    </button>
  );
}

/** The selected researcher: pay, this week's work and the task cards. */
function Dossier({ i }: { i: number }) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick, money } = useI18n();
  const names = useNames();
  const l = v.lab;
  const p = l.institute ? member(l.institute, i) : undefined;
  const historical = p ? profileFor(p.id) : undefined;
  const job = l.projects.find((x) => active(x) && x.team.includes(i));
  const booking = l.paidWork?.slot === i ? l.paidWork : undefined;
  const dismiss = acts.find((c) => c.type === "dismiss" && c.i === i);
  const surcharge = l.management ? idleSurcharge(l, "staff") : 0;
  const idle = !job && !booking;
  const name = names.person(i);
  const fields = p ? specialties(p).map((f) => pick(fieldNames[f])) : [];
  const disabled = g.isBusy || v.over || g.isReady;
  return (
    <article className="g-file">
      <header className="g-file-head">
        <span className="g-file-face" data-archive={historical ? true : undefined}>
          {historical ? <Medallion name={historical.name} large /> : <Portrait id={i} />}
        </span>
        <div>
          <p className="g-sheet-kicker">{pick("Görev ver|Assign task")}</p>
          <p className="g-file-stamps">
            {historical && !isFuturePerson(historical.id) && (
              <span className="g-stamp-line">{pick("Tarihsel profil|Historical profile")}</span>
            )}
            <FictionMark person={p?.id} />
            {idle && <span className="g-stamp-idle">{pick("Boşta|Idle")}</span>}
          </p>
          <h3>{name}</h3>
          <p className="g-file-role">
            {i ? t("staff.researcher") : t("staff.founder")}
            {fields.length > 0 && " · " + fields.join(" · ")}
          </p>
          {p ? (
            <SkillMeter value={p.skill} label={t("staff.skill")} />
          ) : (
            <p>
              {t("staff.skill")} <b className="mono">{skill(i)} / 100</b>
            </p>
          )}
        </div>
      </header>
      <dl className="g-file-boxes">
        <div>
          <dt>{pick("Haftalık maaş|Weekly salary")}</dt>
          <dd className="mono">{i ? money(b.salary[i - 1]) : "—"}</dd>
        </div>
        {surcharge > 0 && (
          <div>
            <dt>{pick("Boşta ek gider|Idle surcharge")}</dt>
            <dd className="mono">
              {money(surcharge)}
              {pick("/hf|/wk")}
            </dd>
          </div>
        )}
        <div>
          <dt>{pick("Bu hafta|This week")}</dt>
          <dd>
            {job ? (
              <Link to={"/research/" + job.q}>
                {projectCode(job.q)} · {names.topic(job.q)}
              </Link>
            ) : booking ? (
              pick("Ücretli iş|Paid work")
            ) : (
              pick("görevsiz|no task")
            )}
          </dd>
        </div>
      </dl>
      {idle && surcharge > 0 && (
        <p className="g-file-warn">
          {name} {pick("görevsiz. Her hafta maaşına ek|has no task. Each week adds")}{" "}
          <b className="mono">{money(surcharge)}</b> {pick("gider yazar.|on top of the salary.")}
        </p>
      )}
      <BondStrip slot={i} />
      <StaffState i={i} />
      {l.institute && <StaffTasks slot={i} />}
      {dismiss && (
        <button type="button" className="btn btn-sm" disabled={disabled} onClick={() => g.send(dismiss)}>
          {t("staff.dismiss")}
        </button>
      )}
      <PersonProfile i={i} />
      <p className="hint">{t("staff.assignHint")}</p>
      <Link className="g-file-link" to="/scientists">
        {pick("Araştırmacı gelişimi ve eğitim kuralları|Researcher development and training rules")} →
      </Link>
    </article>
  );
}
