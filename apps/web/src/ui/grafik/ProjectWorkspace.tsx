/**
 * Grafik project page (route `#/research/:n`): header strip, lab notebook on
 * the left, decision desk on the right, project file drawer and the end dialog.
 * On mobile: header, then five tabs (Defter, Yayımla, Güçlendir, Kararlar, Dosya).
 */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { MoreHorizontal, X } from "lucide-react";
import {
  active,
  burn,
  lessonFactor,
  prices,
  reviewCriteria,
  teamOutput,
  archive as historicalRecords,
} from "../../../../../packages/engine";
import { b, demo } from "../../../../../packages/content";
import type { Project } from "../../../../../packages/contracts";
import { researchPanelEvent } from "../../components/Guide";
import { RefereeReport } from "../../components/RefereeReport";
import { ResumeAdvice, useResearchAdvice } from "../../components/ResearchAdvice";
import { ResearchTiming } from "../../components/ResearchTiming";
import { useView } from "../../game/client";
import { decisionLabels } from "../../game/councilLabels";
import {
  dataSummary,
  evidenceLevel,
  isOwnVerified,
  priorityChain,
  projectLevel,
  runway,
  reviewTime,
  startedAt,
} from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Link, navigate, useRouteParam } from "../../router";
import { useMedia } from "../../settings";
import { ReusePriority } from "../../screens/Council";
import { questionText, Report } from "../../screens/Reports";
import { ProjectStatus, useKindLabel } from "../../screens/common";
import { Decisions, JournalCovers, Strengthen, useDecisionRows } from "./ProjectDesk";
import {
  allocatedBudget,
  ArchiveSection,
  BudgetSection,
  PrioritySection,
  RivalsSection,
  TeamSection,
  useProjectNews,
  type FileSectionId,
} from "./ProjectFile";
import { DeviceSprite, Face, GraphPaper, RunwayChange, Staircase, usePlainNames } from "./ProjectParts";
import { counterText, projectTabParam, type ProjectTab } from "./projectModel";
import { v4Bust } from "./v4/assets";
const ece = v4Bust("ece");
import "../../styles/project.css";
import { FictionMark } from "../../features/chapters/FictionMark";

type Tab = ProjectTab;
const code = (q: number) => "R-" + String(q + 1).padStart(2, "0");

/** Keeps Tab focus inside an open dialog (rule 11). */
function trapTab(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== "Tab") return;
  const items = [
    ...e.currentTarget.querySelectorAll<HTMLElement>(
      "a[href],button:not([disabled]),select:not([disabled]),input:not([disabled]),summary,[tabindex]:not([tabindex='-1'])",
    ),
  ].filter((el) => el.getClientRects().length);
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
}

/** Opens a modal dialog and returns focus to the opener when it closes. */
function useModal(): [RefObject<HTMLDialogElement | null>, () => void, () => void] {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const returnFocus = () => opener.current?.focus();
    dialog.addEventListener("close", returnFocus);
    return () => dialog.removeEventListener("close", returnFocus);
  }, []);
  const open = () => {
    opener.current = document.activeElement as HTMLElement | null;
    if (!ref.current?.open) ref.current?.showModal();
  };
  return [ref, open, () => ref.current?.close()];
}

function Notebook({ p }: { p: Project }) {
  const { view: v } = useView();
  const { t, pick, dayShort, num } = useI18n();
  const s = startedAt(v, p.q);
  const initial = v.timeline?.estimates[p.q];
  const sum = dataSummary(p);
  const groupNumbers = new Map([...new Set(p.data.map((r) => r.g))].map((g, i) => [g, i + 1]));
  const rows = p.data.slice(-8);
  const group = (g: string) =>
    g === "common"
      ? t("research.sharedGroup")
      : g.startsWith("center/")
        ? pick("Ortak merkez|Shared facility")
        : g.startsWith("data/")
          ? pick("Veri analizi|Data analysis")
          : t("research.ownGroup");
  return (
    <section className="pj-notebook" data-tour="notebook" aria-label={pick("Deney defteri|Experiment notebook")}>
      <p className="pj-eyebrow">{t("research.hypothesis")}</p>
      <h2 className="pj-hypothesis">{pick(questionText(v.science, p.q))}</h2>
      <p className="pj-muted">{t("research.h0")}</p>
      {v.papers
        .filter((r) => r.a === v.lab.id && r.q === p.q)
        .map((r) => (
          <Report key={r.q} paper={r} />
        ))}
      <div className="pj-results-head">
        <h3>{t("research.results")}</h3>
        <span className="pj-muted">{t("research.chartCaption")}</span>
      </div>
      <GraphPaper p={p} />
      {p.d >= 0 && v.lab.devices[p.d]?.broken && active(p) && (
        <p className="pj-callout pj-callout-danger" role="status">
          {t("research.deviceBroken")} <Link to="/devices/workshop">{t("fix.repairDevice")} →</Link>
        </p>
      )}
      {rows.length > 0 && (
        <div className="pj-readings">
          <table>
            <caption className="sr-only">{t("research.results")}</caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">{t("common.date")}</th>
                <th scope="col" className="num">
                  {t("research.value")}
                </th>
                <th scope="col" className="num">
                  {t("research.uncertainty")}
                </th>
                <th scope="col">{t("research.group")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const n = p.data.length - rows.length + i + 1;
                return (
                  <tr key={n} data-shared={r.g === "common" || undefined}>
                    <td className="mono">{n}</td>
                    <td className="mono">{dayShort(r.t)}</td>
                    <td className="num mono">{num(r.y, 2)}</td>
                    <td className="num mono">±{num(r.s, 2)}</td>
                    <td>
                      {groupNumbers.get(r.g)} · {group(r.g)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {(!!p.lessons || p.discovery !== undefined) && (
        <p className="pj-muted pj-notes">
          {!!p.lessons && (
            <>
              {pick("Gecikme ve retlerden öğrenme|Learning from delays and rejections")} · ×{num(lessonFactor(p), 2)}{" "}
            </>
          )}
          {p.discovery !== undefined &&
            pick(
              "Beklenmedik bulgu aynı yöntemle ek bir ölçüm sağladı.|An unexpected finding yielded a follow-up reading with the same method.",
            )}
        </p>
      )}
      <div className="pj-metrics">
        <div>
          <p className="pj-eyebrow">{t("research.elapsed")}</p>
          <p className="pj-big mono">{s === null ? "—" : t("common.weeks", { n: v.t - s })}</p>
          <p className="pj-muted">
            {initial !== undefined && (
              <>
                {t("research.estimate")} · {t("research.plan")} · {t("common.weeks", { n: initial })}
              </>
            )}
            {active(p) && v.lab.institute && (
              <>
                {" "}
                · {t("nav.staff")} ×{num(teamOutput(v, v.lab, p.q, p.team), 2)}
              </>
            )}
          </p>
        </div>
        <div>
          <p className="pj-eyebrow">{pick("Kalan tahmini|Estimated remaining")}</p>
          {active(p) ? (
            <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} />
          ) : (
            <p className="pj-big mono">—</p>
          )}
        </div>
        <div>
          <p className="pj-eyebrow">{t("research.dataCollected")}</p>
          <p className="pj-big mono">{t("research.readings", { n: sum.readings })}</p>
          <p className="pj-muted">
            {t("research.groups", { n: sum.groups })}
            {sum.shared ? " · " + t("research.sharedReadings", { n: sum.shared }) : ""} ·{" "}
            {t("research.effort", { n: num(p.effort / 1000, 2) })}
          </p>
        </div>
      </div>
    </section>
  );
}

function ReviewStatus({ p }: { p: Project }) {
  const { view: v } = useView();
  const { t, pick, day } = useI18n();
  if (p.status !== "review") return null;
  return (
    <div>
      <p>
        {t("research.inReview", {
          journal: historicalRecords[p.historic ?? -1]?.label ?? demo.journals[p.j],
          date: day(p.due),
        })}
      </p>
      {reviewCriteria(v.science, p, p.j).requiresRevision && (
        <p className="pj-muted">
          {pick(
            "Gönderilen dosyada eksik hakem koşulları var. İlk inceleme revizyon isteyecek.|The submitted file falls short of the journal requirements. The first review will request a revision.",
          )}
        </p>
      )}
    </div>
  );
}

/** Publish tab: journal covers, referee report, review state or published note. */
function Publish({ p }: { p: Project }) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick } = useI18n();
  const weekly = burn(v.lab);
  const before = runway(v.lab.cash, weekly);
  const revise = acts.find((c) => c.type === "revise" && c.q === p.q);
  const resume = acts.find((c) => c.type === "resume" && c.q === p.q);
  const disabled = g.isBusy || v.over || g.isReady;
  if (p.status === "revision")
    return (
      <RefereeReport p={p}>
        <div className="pj-cards">
          {resume && (
            <button
              type="button"
              className="pj-card-action pj-card-primary"
              data-research-action="resume"
              disabled={disabled}
              onClick={() => g.send(resume)}
            >
              <b>{t("decision.opt.resume")}</b>
              <RunwayChange before={before} after={runway(v.lab.cash, weekly + b.run)} />
            </button>
          )}
          {revise && (
            <button
              type="button"
              className="pj-card-action pj-card-primary"
              data-research-action="revise"
              disabled={disabled}
              onClick={() => g.send(revise)}
            >
              <b>{t("decision.opt.revise")}</b>
              <span className="pj-card-hint">{t("consequence.weeks", { weeks: reviewTime(v, p.j) })}</span>
            </button>
          )}
        </div>
        {!resume && <ResumeAdvice project={p} />}
      </RefereeReport>
    );
  if (active(p) || p.status === "paused") return <JournalCovers p={p} />;
  return (
    <section aria-labelledby="journal-options">
      <h2 id="journal-options" tabIndex={-1} className="pj-panel-title">
        {t("research.submit")}
      </h2>
      <ReviewStatus p={p} />
      {p.status === "published" && (
        <p>
          {t("research.publishedNote")} <Link to="/publications">{t("nav.publications")} →</Link>
        </p>
      )}
      {p.status !== "review" && p.status !== "published" && (
        <p>{pick("Dergiye göndermek için projeyi sürdür.|Resume the project before submitting.")}</p>
      )}
    </section>
  );
}

/** Header links: compute time, compute capacity, source file and SCI/EDU. */
function HeaderLinks({ p, openFile }: { p: Project; openFile: (s: FileSectionId) => void }) {
  const g = useView();
  const { view: v, acts } = g;
  const { pick, money } = useI18n();
  const edition2 = v.edition === 2;
  const allocated = v.lab.council?.compute?.includes(p.q);
  const type = allocated ? "releaseCpu" : "allocate";
  const compute = acts.find((c) => c.type === type && c.q === p.q);
  const cost = prices[type] ?? 0;
  const weekly = burn(v.lab);
  return (
    <div className="pj-links">
      {edition2 && p.status === "active" && (
        <>
          <button
            type="button"
            className="pj-link-btn"
            disabled={!compute || g.isBusy}
            onClick={() => compute && g.send(compute)}
          >
            {pick(decisionLabels[type])}
            {cost > 0 ? " · " + money(cost) : ""}
          </button>
          {cost > 0 && compute && (
            <RunwayChange before={runway(v.lab.cash, weekly)} after={runway(v.lab.cash - cost, weekly)} />
          )}
          <Link to="/council">{pick("İşlem kapasitesi|Compute capacity")}</Link>
        </>
      )}
      {edition2 && v.science && (
        <button type="button" className="pj-link" onClick={() => openFile("archive")}>
          {pick("Tarihsel kaynak dosyası|Historical source file")}
        </button>
      )}
      {v.science && (
        <button type="button" className="pj-link" onClick={() => openFile("archive")}>
          {pick("Bilim insanları ve eğitim|Scientists and education")} · SCI/EDU
        </button>
      )}
    </div>
  );
}

/** Dr. Bilge's note with her portrait; collapses to the guide's one-line button. */
function Advisor({ children }: { children: ReactNode }) {
  const { pick } = useI18n();
  if (!children) return null;
  return (
    <div className="pj-advisor">
      <img src={ece} alt={pick("Danışman Dr. Bilge|Advisor Dr. Sage")} width={48} height={64} />
      {children}
    </div>
  );
}

function Header({
  p,
  openFile,
  mobile,
  advisor,
}: {
  p: Project;
  openFile: (s: FileSectionId) => void;
  mobile: boolean;
  advisor: ReactNode;
}) {
  const { view: v } = useView();
  const { t, pick, day } = useI18n();
  const names = usePlainNames();
  const [more, setMore] = useState(false);
  const s = startedAt(v, p.q);
  return (
    <header className="pj-head">
      {p.team.length > 0 && <Face slot={p.team[0]} />}
      <div className="pj-head-main">
        <p className="pj-chips">
          <ProjectStatus p={p} />
          {!mobile && <span className="pj-chip">{names.field(p.q)}</span>}
          <span className="pj-chip pj-chip-code mono">{code(p.q)}</span>
          <FictionMark q={p.q} />
        </p>
        <h1 className="pj-title">{names.topic(p.q)}</h1>
        {(!mobile || more) && (
          <div id="pj-head-more">
            <p className="pj-meta">
              {s !== null && <>{t("research.startedOn", { date: day(s) })} · </>}
              {t("research.leadIs", { name: names.person(p.team[0], p.authors?.[0]) })} ·{" "}
              {names.method(p.q, p.m)} · {p.d >= 0 && <DeviceSprite d={p.d} scale={1} />}
              {names.device(p.d)}
            </p>
            <HeaderLinks p={p} openFile={openFile} />
          </div>
        )}
      </div>
      {mobile ? (
        <button
          type="button"
          className="pj-more"
          aria-expanded={more}
          aria-controls="pj-head-more"
          aria-label={pick("Proje ayrıntıları|Project details")}
          onClick={() => setMore(!more)}
        >
          <MoreHorizontal size={20} aria-hidden />
        </button>
      ) : (
        <Advisor>{advisor}</Advisor>
      )}
    </header>
  );
}

function Tiles({ p, openFile }: { p: Project; openFile: (s: FileSectionId) => void }) {
  const { view: v } = useView();
  const { t, pick, money, dayShort } = useI18n();
  const names = usePlainNames();
  const kind = useKindLabel();
  const { known, history } = useProjectNews(p.q);
  const chain = priorityChain(v, p.q);
  const allocated = allocatedBudget(v, p.q);
  const latest = history.at(-1);
  const obs = chain.observation;
  const holder = (a: number) => (a === v.lab.id ? t("common.you") : names.lab(a));
  const unknownRest = (["report", "publication"] as const).filter((k) => !chain[k]);
  const tiles: { id: FileSectionId; label: string; main: string; sub: string }[] = [
    {
      id: "team",
      label: t("research.teamDevices"),
      main:
        pick("{n} kişi|{n} people").replace("{n}", String(p.team.length)) +
        (p.d >= 0 ? " · " + pick("1 cihaz|1 device") : ""),
      sub: names.person(p.team[0], p.authors?.[0]) + " · " + names.device(p.d),
    },
    {
      id: "budget",
      label: t("research.budget"),
      main: [p.spent, allocated].map((n) => (n == null ? "—" : money(n))).join(" / "),
      sub: pick("haftalık|weekly") + " " + money(active(p) ? b.run : 0),
    },
    {
      id: "priority",
      label: t("priority.title"),
      main: t("priority.observation") + ": " + (obs ? obs.holders.map(holder).join(" + ") : pick("henüz yok|none yet")),
      sub: unknownRest.length
        ? unknownRest.map((k) => (k === "report" ? pick("bildirim|report") : pick("yayın|publication"))).join(", ") +
          ": " +
          pick("bilinmiyor|unknown")
        : obs
          ? dayShort(obs.week)
          : "",
    },
    {
      id: "rivals",
      label: pick("Rakipler · Geçmiş|Rivals · History"),
      main: known.length
        ? pick("{n} rakip haberi|{n} rival reports").replace("{n}", String(known.length))
        : pick("Rakip haberi yok|No rival news"),
      sub: latest ? dayShort(latest.t) + " · " + kind.news(latest.kind) : "—",
    },
  ];
  return (
    <div className="project-file-cards pj-tiles" aria-label={pick("Proje dosyası|Project file")} role="group">
      {tiles.map((tile) => (
        <button key={tile.id} type="button" aria-haspopup="dialog" onClick={() => openFile(tile.id)}>
          <span className="pj-tile-label">{tile.label}</span>
          <b>{tile.main}</b>
          <span className="pj-tile-sub">{tile.sub}</span>
        </button>
      ))}
    </div>
  );
}

function FileSections({ p }: { p: Project }) {
  return (
    <>
      <TeamSection p={p} />
      <BudgetSection p={p} />
      <PrioritySection q={p.q} />
      <RivalsSection q={p.q} />
      <ArchiveSection q={p.q} />
    </>
  );
}

export function ProjectWorkspace({ p, advisor }: { p: Project; advisor: ReactNode }) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick } = useI18n();
  const advice = useResearchAdvice();
  const mobile = useMedia("(max-width: 900px)");
  // Deep link: `#/research/3?tab=publish` opens that tab (phones also accept notebook and file).
  const linked = projectTabParam(useRouteParam("tab"), mobile);
  const [selected, select] = useState<Tab | null>(linked);
  const [drawer, openDrawer, closeDrawer] = useModal();
  const [confirm, openConfirm, closeConfirm] = useModal();
  const decisions = useDecisionRows(p);
  const defaultDesk: Tab =
    v.lab.call?.q === p.q ? "decisions" : p.status === "paused" ? "strengthen" : p.data.length ? "publish" : "decisions";
  const current: Tab =
    !selected || (!mobile && (selected === "notebook" || selected === "file"))
      ? mobile
        ? "notebook"
        : defaultDesk
      : selected;
  useEffect(() => {
    const show = (event: Event) => select((event as CustomEvent<Tab>).detail);
    window.addEventListener(researchPanelEvent, show);
    return () => window.removeEventListener(researchPanelEvent, show);
  }, []);
  useEffect(() => {
    if (linked) select(linked);
  }, [linked, p.q]);

  const level = projectLevel(v, p);
  const previous = p.data.length > 1 && !isOwnVerified(v, p.q) ? evidenceLevel(p.data.slice(0, -1)) : null;
  const evidenceAdvice = advice.journal(p, 0);
  const staircase = (
    <Staircase level={level} previous={previous} vertical={mobile}>
      <details className="evidence-advice pj-ask-details">
        <summary>{pick("Dr. Bilge’ye sor · Ölçümleri yorumla|Ask Dr. Sage · Interpret the readings")}</summary>
        <p>
          {evidenceAdvice.result} {evidenceAdvice.groupReason}
        </p>
        {active(p) && evidenceAdvice.strengthen.map((step) => <p key={step}>{step}</p>)}
      </details>
    </Staircase>
  );

  const openFile = (section: FileSectionId) => {
    if (mobile) {
      select("file");
      requestAnimationFrame(() =>
        document
          .querySelector(`#project-panel-file [data-file-section="${section}"]`)
          ?.scrollIntoView({ block: "start" }),
      );
      return;
    }
    openDrawer();
    requestAnimationFrame(() => {
      const body = drawer.current?.querySelector(".pj-drawer-body");
      const target = drawer.current?.querySelector(`[data-file-section="${section}"]`);
      if (body && target) body.scrollTop += target.getBoundingClientRect().top - body.getBoundingClientRect().top;
    });
  };

  const cancel = acts.find((c) => c.type === "cancel" && c.q === p.q);
  const endLink = cancel && (
    <button type="button" className="project-end-link pj-end" aria-haspopup="dialog" onClick={openConfirm}>
      {t("research.cancel")}…
    </button>
  );

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "publish", label: pick("Yayımla|Publish") },
    { id: "strengthen", label: pick("Güçlendir|Strengthen") },
    { id: "decisions", label: pick("Kararlar|Decisions"), count: decisions.enabled },
  ];
  if (mobile) {
    tabs.unshift({ id: "notebook", label: pick("Defter|Notebook") });
    tabs.push({ id: "file", label: pick("Dosya|File") });
  }
  const panel = (tab: Tab, children: ReactNode) => (
    <div
      id={`project-panel-${tab}`}
      role="tabpanel"
      aria-labelledby={`project-tab-${tab}`}
      hidden={current !== tab}
      className="project-panel pj-panel"
    >
      {children}
    </div>
  );
  const tablist = (
    <div className="project-tabs pj-tabs" role="tablist" aria-label={pick("Karar masası|Decision desk")}>
      {tabs.map(({ id, label, count }, i) => (
        <button
          key={id}
          id={`project-tab-${id}`}
          type="button"
          role="tab"
          aria-selected={current === id}
          aria-controls={`project-panel-${id}`}
          tabIndex={current === id ? 0 : -1}
          onClick={() => select(id)}
          onKeyDown={(e) => {
            const last = tabs.length - 1;
            const next = (
              { ArrowLeft: (i + last) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: last } as Record<
                string,
                number
              >
            )[e.key];
            if (next === undefined) return;
            e.preventDefault();
            select(tabs[next].id);
            document.getElementById(`project-tab-${tabs[next].id}`)?.focus();
          }}
        >
          {label}
          {!!count && (
            <span aria-hidden className="pj-count">
              {" "}
              · {counterText(count)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
  const status = (
    <>
      <ReviewStatus p={p} />
      {p.status === "published" && (
        <p>
          {t("research.publishedNote")} <Link to="/publications">{t("nav.publications")} →</Link>
        </p>
      )}
    </>
  );
  const panels = (
    <>
      {mobile &&
        panel(
          "notebook",
          <>
            <Notebook p={p} />
            {staircase}
          </>,
        )}
      {panel("publish", <Publish p={p} />)}
      {panel("strengthen", <Strengthen p={p} status={status} />)}
      {panel(
        "decisions",
        <Decisions p={p}>
          <ReusePriority p={p} />
        </Decisions>,
      )}
      {mobile &&
        panel(
          "file",
          <>
            <FileSections p={p} />
            {endLink}
          </>,
        )}
    </>
  );
  return (
    <div className="pj project-workspace" data-mobile={mobile || undefined}>
      <Header p={p} openFile={openFile} mobile={mobile} advisor={advisor} />
      {mobile ? (
        <>
          {tablist}
          {advisor && <Advisor>{advisor}</Advisor>}
          {panels}
        </>
      ) : (
        <div className="pj-main">
          <Notebook p={p} />
          <section className="pj-desk" aria-label={pick("Karar masası|Decision desk")}>
            {staircase}
            {tablist}
            {panels}
            <Tiles p={p} openFile={openFile} />
            <div className="pj-end-row">{endLink}</div>
          </section>
        </div>
      )}
      <dialog
        ref={drawer}
        className="pj-drawer project-file-drawer"
        aria-labelledby="pj-drawer-title"
        aria-modal="true"
        onKeyDown={trapTab}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
      >
        <div className="pj-drawer-inner">
          <header>
            <h2 id="pj-drawer-title">
              {pick("Proje dosyası|Project file")} · {code(p.q)}
            </h2>
            <button type="button" className="btn" autoFocus onClick={closeDrawer}>
              <X size={16} aria-hidden /> {pick("Kapat · Esc|Close · Esc")}
            </button>
          </header>
          <div className="pj-drawer-body">{!mobile && <FileSections p={p} />}</div>
        </div>
      </dialog>
      <dialog
        ref={confirm}
        className="pj-confirm"
        aria-labelledby="pj-confirm-title"
        aria-describedby="pj-confirm-text"
        aria-modal="true"
        onKeyDown={trapTab}
      >
        <h2 id="pj-confirm-title">{t("research.cancel")}?</h2>
        <p id="pj-confirm-text">{t("research.cancelConfirm", { n: p.data.length })}</p>
        <div className="pj-confirm-actions">
          <button type="button" className="btn" autoFocus onClick={closeConfirm}>
            {pick("Vazgeç|Keep researching")}
          </button>
          {cancel && (
            <button
              type="button"
              className="btn btn-danger"
              disabled={g.isBusy}
              onClick={() => {
                closeConfirm();
                g.send(cancel);
                navigate("/research");
              }}
            >
              {t("research.cancelYes")}
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
