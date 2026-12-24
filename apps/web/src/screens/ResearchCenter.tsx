import type { Project } from "../../../../packages/contracts";
import { active } from "../../../../packages/engine";
import { FieldArchive } from "../components/FieldArchive";
import { NextResearchLink } from "../components/Guide";
import { useInterface } from "../components/Interface";
import { useListLayout } from "../components/CompactRow";
import {
  ProjectSummary,
  ProposalLinks,
  ResearchSummary,
  WIDE_QUERY,
} from "../components/ResearchSide";
import { ResearchTiming } from "../components/ResearchTiming";
import { Card, EmptyState, EvidenceChip, PageHeader } from "../components/ui";
import { useView } from "../game/client";
import { projectLevel, startedAt } from "../game/selectors";
import { useShown } from "../game/useShown";
import { useI18n } from "../i18n";
import { Link, setRouteParam, useRouteParam } from "../router";
import { useMedia } from "../settings";
import { ResearchDesk } from "../ui/grafik/ResearchDesk";
import { ProjectStatus, useNames } from "./common";
import { FictionMark } from "../features/chapters/FictionMark";
import "../styles/wide.css";

const STAGES = ["active", "review", "closed"] as const;
const BOARD_PAGE = 6;
const TABLE_PAGE = 15;

function stage(p: Project): (typeof STAGES)[number] {
  if (active(p)) return "active";
  if (p.status === "published") return "closed";
  return "review";
}

/** Running work first, then peer review, then finished work; newest first in each. */
const byStage = (projects: Project[]) =>
  STAGES.flatMap((key) =>
    projects.filter((p) => stage(p) === key).reverse(),
  );

function MoreProjects({ left, more }: { left: number; more: () => void }) {
  const { pick } = useI18n();
  if (left <= 0) return null;
  return (
    <button type="button" className="btn" onClick={more}>
      {pick("Daha fazla araştırma|More research projects")} · {left}
    </button>
  );
}

function ProjectList({ projects }: { projects: Project[] }) {
  const { t } = useI18n();
  const names = useNames();
  const [count, more] = useShown("research.all", TABLE_PAGE);
  return (
    <>
      <div className="record-list">
        {projects.slice(0, count).map((p) => (
          <Link className="record-row" key={p.q} to={"/research/" + p.q}>
            <span>
              <strong>{names.topic(p.q)} <FictionMark q={p.q} /></strong>
              <small>
                {names.person(p.team[0], p.authors?.[0])} ·{" "}
                {t("research.data")} {p.data.length}
              </small>
              {active(p) && (
                <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} compact />
              )}
            </span>
            <ProjectStatus p={p} />
          </Link>
        ))}
      </div>
      <MoreProjects left={projects.length - count} more={more} />
    </>
  );
}

function BoardColumn({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: Project[];
}) {
  const { view: v } = useView();
  const { t } = useI18n();
  const names = useNames();
  const [count, more] = useShown("research." + id, BOARD_PAGE);
  return (
    <div className="board-col">
      <p className="label">
        {title} · {items.length}
      </p>
      {items.length ? (
        items.slice(0, count).map((p) => (
          <Link key={p.q} to={"/research/" + p.q} className="board-card">
            <span className="board-title">{names.topic(p.q)} <FictionMark q={p.q} /></span>
            <span className="muted">
              {names.field(p.q)} · {names.person(p.team[0], p.authors?.[0])}
            </span>
            <EvidenceChip level={projectLevel(v, p)} />
            {active(p) && (
              <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} compact />
            )}
          </Link>
        ))
      ) : (
        <p className="muted">{t("common.noneYet")}</p>
      )}
      <MoreProjects left={items.length - count} more={more} />
    </div>
  );
}

/** Every project; on a wide screen the details move to the right column. */
function ProjectTable({
  projects,
  chosen,
}: {
  projects: Project[];
  /** Undefined while there is no right column. */
  chosen?: number | null;
}) {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const names = useNames();
  const [count, more] = useShown("research.all", TABLE_PAGE);
  const wide = chosen !== undefined;
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">{t("research.project")}</th>
              {!wide && <th scope="col">{t("research.field")}</th>}
              {!wide && <th scope="col">{t("research.lead")}</th>}
              <th scope="col">{t("research.status")}</th>
              <th scope="col">{t("evidence.title")}</th>
              {!wide && (
                <>
                  <th scope="col" className="num">
                    {t("research.data")}
                  </th>
                  <th scope="col" className="num">
                    {t("research.elapsed")}
                  </th>
                </>
              )}
              {wide && (
                <th scope="col">
                  <span className="sr-only">{pick("Özet|Overview")}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {projects.slice(0, count).map((p) => {
              const s = wide ? null : startedAt(v, p.q);
              return (
                <tr key={p.q} data-chosen={chosen === p.q || undefined}>
                  <th scope="row">
                    <Link to={"/research/" + p.q}>{names.topic(p.q)}</Link> <FictionMark q={p.q} />
                  </th>
                  {!wide && <td>{names.field(p.q)}</td>}
                  {!wide && <td>{names.person(p.team[0], p.authors?.[0])}</td>}
                  <td>
                    <ProjectStatus p={p} />
                  </td>
                  <td>
                    <EvidenceChip level={projectLevel(v, p)} />
                  </td>
                  {!wide && (
                    <>
                      <td className="num mono">{p.data.length}</td>
                      <td className="num mono">
                        {s === null
                          ? "—"
                          : t("common.weeksShort", { n: v.t - s })}
                      </td>
                    </>
                  )}
                  {wide && (
                    <td className="num">
                      <button
                        type="button"
                        className="btn"
                        data-project={p.q}
                        aria-pressed={chosen === p.q}
                        aria-label={
                          pick("Özet|Overview") + " · " + names.topic(p.q)
                        }
                        onClick={() =>
                          setRouteParam(
                            "project",
                            chosen === p.q ? null : String(p.q),
                          )
                        }
                      >
                        {pick("Özet|Overview")}
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <MoreProjects left={projects.length - count} more={more} />
    </>
  );
}

function TextResearchCenter({ wide }: { wide: boolean }) {
  const list = useListLayout();
  const { view: v } = useView();
  const { t } = useI18n();
  const requested = useRouteParam("project");
  const projects = byStage(v.lab.projects);
  const chosen =
    requested === null
      ? undefined
      : projects.find((p) => String(p.q) === requested);
  const titles = {
    active: t("research.col.active"),
    review: t("research.col.review"),
    closed: t("research.col.closed"),
  };
  const proposals = v.available.filter(
    (q) => !v.lab.projects.some((p) => p.q === q),
  );
  const close = () => {
    setRouteParam("project", null);
    document
      .querySelector<HTMLElement>(`[data-project="${chosen?.q}"]`)
      ?.focus({ preventScroll: true });
  };
  const lists = (
    <>
      <Card title={t("research.board")}>
        <div className="board">
          {STAGES.map((key) => (
            <BoardColumn
              key={key}
              id={key}
              title={titles[key]}
              items={projects.filter((p) => stage(p) === key)}
            />
          ))}
        </div>
      </Card>
      <Card title={t("research.all")}>
        {projects.length ? (
          <ProjectTable
            projects={projects}
            chosen={wide ? (chosen?.q ?? null) : undefined}
          />
        ) : (
          <EmptyState title={t("research.emptyTitle")}>
            <Link to="/research/proposals">{t("nav.proposals")} →</Link>
          </EmptyState>
        )}
      </Card>
    </>
  );
  return (
    <>
      <PageHeader
        label={t("nav.research")}
        title={t("nav.researchCenter")}
        purpose={t("research.centerPurpose")}
        actions={
          <>
            {!wide && !projects.length && (
              <NextResearchLink className="btn lesson-topic" />
            )}
            <Link className="btn" to="/research/proposals">
              {t("nav.proposals")} · {proposals.length}
            </Link>
            <Link className="btn btn-primary" to="/research/new">
              {t("nav.newResearch")}
            </Link>
          </>
        }
      />
      {!wide && v.science && <FieldArchive />}
      {wide ? (
        <div className="wide-split">
          <div className="stack">{lists}</div>
          <aside className="wide-side" key={chosen?.q ?? "summary"}>
            {chosen ? (
              <ProjectSummary p={chosen} close={close} />
            ) : (
              <ResearchSummary proposals={<ProposalLinks open={proposals} />} />
            )}
          </aside>
        </div>
      ) : list && projects.length ? (
        <ProjectList projects={projects} />
      ) : (
        lists
      )}
    </>
  );
}

export function ResearchCenter() {
  const { mode } = useInterface();
  const { view: v } = useView();
  const wide = useMedia(WIDE_QUERY);
  if (mode !== "graphic") return <TextResearchCenter wide={wide} />;
  if (wide) return <ResearchDesk wide />;
  return (
    <>
      {v.science && <FieldArchive />}
      {!v.lab.projects.length && (
        <NextResearchLink className="btn lesson-topic" />
      )}
      <ResearchDesk />
    </>
  );
}
