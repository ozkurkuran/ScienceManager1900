import { ResearchRequirements } from "../components/ResearchRequirements";
import { NextResearchLink } from "../components/Guide";
import {ProjectCouncil,Dossier} from "./Council";
import { FollowButton, ProjectProgram } from "./Programs";
import { LeadButtons, PauseAction, PausedActions, RetoolPicker, ShelveActions } from "../components/Operations";
import { AdviceList, ResumeAdvice, useResearchAdvice } from "../components/ResearchAdvice";
import { RefereeReport } from "../components/RefereeReport";
import { ResearchComparison } from "./Comparison";
import { installedSigma } from "../game/comparison";
import { FieldArchive } from "../components/FieldArchive";
import { CompactRow, useListLayout } from "../components/CompactRow";
import { plainSearch, useKept, useSteps } from "../components/Listing";
import { questionText, Report } from "./Reports";
import { useEffect, useState, type ReactNode } from "react";
import { ProjectWorkspace } from "../ui/grafik/ProjectWorkspace";
import { ResearchDesk } from "../ui/grafik/ResearchDesk";
import { useInterface } from "../components/Interface";
import { ResearchTiming } from "../components/ResearchTiming";
import {
  lessonFactor, projectLead,
  paperPay,
  teamOutput,
  member,
  fieldOf,
  fieldWeeks,
  fieldBonus,
  scientistById,
  burn,
  active,
  reviewCriteria,
  archive as historicalRecords, journalPolicy, journalFor,
  journalPoints,
  scatter,
  researchScale,
  serviceFee,
} from "../../../../packages/engine";
import { b, pilot, demo } from "../../../../packages/content";
import type { Command, Project } from "../../../../packages/contracts";
import { useI18n } from "../i18n";
import { Link, navigate, useRouteParam } from "../router";
import { useView } from "../game/client";
import {
  dataSummary,
  entryCost,
  findOpen,
  priorityChain,
  projectLevel,
  questionsOf,
  researchIssues,
  runway,
  reviewTime,
  setupCost,
  startedAt,
  suitableDevices,
  firstOpenQuestion,
} from "../game/selectors";
import { unlockYear, yearAt } from "../../../../packages/engine";
import { Factors } from "./Campaign";
import {
  BlockerList,
  Card,
  Chip,
  ConsequenceLine,
  EmptyState,
  EvidenceChip,
  EvidenceLadder,
  KeyValue,
  PageHeader,
  PriorityChain,
} from "../components/ui";
import { DeviceChip, ProjectStatus, ReadingsChart, useKindLabel, useNames } from "./common";
import { useNewResearch, type NewResearchModel } from "./newResearch";
import { NewResearchDesk } from "../ui/grafik/NewResearchDesk";
import { StartedTopicGuide } from "../components/StartedTopic";
import { topicGroups } from "../game/nextTopics";

const code = (q: number) => "R-" + String(q + 1).padStart(2, "0");

/** Start command + consequence preview for a ready proposal. */
function useStart(q: number) {
  const { view: v, acts } = useView();
  const draft = v.lab.drafts?.[q];
  const open = acts.filter(
    (c) =>
      c.type === "open" &&
      c.q === q &&
      (!draft || (draft.m === c.m && (draft.d < 0 || draft.d === c.d))),
  );
  const weekly = burn(v.lab);
  return {
    command: open[0] as Command | undefined,
    before: runway(v.lab.cash, weekly),
    after: runway(v.lab.cash - setupCost(v, q), weekly + b.run),
    cost: setupCost(v, q),
  };
}

export function ProposalCard({ q }: { q: number }) {
  const g = useView();
  const { t, day, pick } = useI18n();
  const draft = g.view.lab.drafts?.[q];
  const names = useNames();
  const start = useStart(q);
  const method = draft?.m ?? 0;
  const devices = suitableDevices(g.view, q, method);
  const chosen = draft && draft.d >= 0
    ? draft.d
    : devices.find((d) => d < 0 || (
      !g.view.lab.devices[d].broken && !g.view.lab.projects.some((p) => active(p) && p.d === d)
    )) ?? devices[0] ?? null;
  const issues = start.command ? [] : researchIssues(g.view, q, method, chosen);
  const blocked = g.isBusy || g.view.over || g.isReady;
  return (
    <article className="proposal">
      <p className="eyebrow">
        {draft
          ? t("proposal.draft", { date: day(draft.t) })
          : t("proposal.label")}
      </p>
      <h3>{names.topic(q)}</h3>
      <p className="muted">
        {names.field(q)} · {t("research.variable")}: {names.variable(q)}
        {draft &&
          !start.command &&
          " · " +
            names.method(q, draft.m) +
            (draft.d >= 0 ? " · " + names.device(draft.d) : "")}
        {start.command && (
          <>
            {" "}
            · {names.method(q, start.command.m!)} ·{" "}
            {names.device(start.command.d!)}
          </>
        )}
      </p>
      <ResearchTiming
        q={q}
        m={start.command?.m ?? method}
        d={start.command?.d ?? chosen ?? undefined}
        lead={start.command?.i ?? projectLead(g.view.lab, q)}
      />
      <ConsequenceLine
        cost={start.cost || undefined}
        weekly={b.run}
        runwayBefore={start.before}
        runwayAfter={start.after}
      />
      <div className="row">
        {start.command ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={blocked}
            onClick={() => {
              const command = start.command!;
              g.send(command);
              if (command.type === "open") navigate("/research/" + command.q);
            }}
          >
            {t("proposal.start")}
          </button>
        ) : (
          <Chip tone="warning">{t("research.waitingRequirements")}</Chip>
        )}
        <Link className="btn" to={"/research/new/" + q}>
          {t("proposal.edit")}
        </Link>
        {draft && (
          <button
            type="button"
            className="btn"
            disabled={blocked}
            onClick={() => g.send({ type: "discardDraft", q })}
          >
            {t("proposal.deleteDraft")}
          </button>
        )}
      </div>
      {issues.length > 0 && (
        <details className="evidence-advice">
          <summary>{pick("Dr. Bilge’ye sor · Başlangıç koşulları|Ask Dr. Sage · Start requirements")}</summary>
          <BlockerList issues={issues} />
        </details>
      )}
      <ShelveActions q={q} />
    </article>
  );
}

export function Proposals() {
  const mobileList = useListLayout(),
    labels = useNames(),
    { money, pick } = useI18n();
  const { view: v } = useView();
  const { t } = useI18n();
  const [sort, setSort] = useState<"default" | "newest" | "oldest" | "cost" | "name">("default");
  const baseOpen = v.available.filter((q) => !v.lab.projects.some((p) => p.q === q));
  const [viewMode, setViewMode] = useState<"auto" | "list" | "cards">("auto");
  const list = viewMode === "auto" ? mobileList || baseOpen.length >= 30 : viewMode === "list";
  const open = [...baseOpen].sort((a, b) => {
    if (sort === "newest") return unlockYear(b, v.science) - unlockYear(a, v.science) || b - a;
    if (sort === "oldest") return unlockYear(a, v.science) - unlockYear(b, v.science) || a - b;
    if (sort === "cost") return setupCost(v, a) - setupCost(v, b) || a - b;
    if (sort === "name") return labels.topic(a).localeCompare(labels.topic(b));
    return (v.lab.drafts?.[b]?.t ?? -1) - (v.lab.drafts?.[a]?.t ?? -1);
  });
  const [query, setQuery] = useKept("proposals.query");
  // The search field appears with a long list; a query kept from then must not hide a short one.
  const long = open.length > 12;
  const terms = long ? plainSearch(query).split(/\s+/).filter(Boolean) : [];
  const found = open.filter((q) => terms.every((w) => plainSearch(labels.topic(q)).includes(w)));
  const { shown, more } = useSteps(found, list ? 20 : 8, [sort, list, query].join("|"));
  return (
    <>
      <PageHeader
        label={t("nav.research")}
        title={t("nav.proposals")}
        purpose={t("proposal.purpose")}
        actions={
          <Link className="btn btn-primary" to="/research/new">
            {t("nav.newResearch")}
          </Link>
        }
      />
      {open.length ? (
        <>
          <div className="row" style={{ marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", justifyContent: "space-between" }}>
            <span className="muted mono">{pick(`${open.length} açık teklif|${open.length} open proposals`)}</span>
            <div className="row" style={{ gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
              {long && (
                <input
                  type="search"
                  className="list-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={pick("Konu ara|Find a question")}
                  aria-label={pick("Konu ara|Find a question")}
                />
              )}
              <label className="row" style={{ gap: "0.35rem", alignItems: "center" }}>
                <span className="sr-only">{pick("Sırala|Sort")}</span>
                <select
                  aria-label={pick("Teklif sıralaması|Sort proposals")}
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                >
                  <option value="default">{pick("Önerilen (taslaklar önce)|Default (drafts first)")}</option>
                  <option value="newest">{pick("En yeni yıl|Newest year")}</option>
                  <option value="oldest">{pick("En eski yıl|Oldest year")}</option>
                  <option value="cost">{pick("En düşük maliyet|Lowest cost")}</option>
                  <option value="name">{pick("Ada göre|By title")}</option>
                </select>
              </label>
              <button
                type="button"
                className="btn"
                onClick={() => setViewMode(list ? "cards" : "list")}
              >
                {list ? pick("Kart görünümü|Cards") : pick("Liste görünümü|List")}
              </button>
            </div>
          </div>
          {!found.length && (
            <p className="hint" role="status">
              {pick("Bu süzgece uyan konu yok.|No question matches these filters.")}
            </p>
          )}
          <div className={list ? "record-list" : "grid-cards"}>
            {shown.map((q) => (
              <CompactRow
                key={q}
                list={list}
                name={labels.topic(q)}
                meta={`${unlockYear(q, v.science)} · ${labels.method(q, v.lab.drafts?.[q]?.m ?? 0)}`}
                price={money(setupCost(v, q))}
              >
                <ProposalCard q={q} />
              </CompactRow>
            ))}
          </div>
          {more}
        </>
      ) : (
        <Card>
          <EmptyState title={t("proposal.emptyTitle")}>
            {t("proposal.empty")}
          </EmptyState>
        </Card>
      )}
    </>
  );
}

function stage(p: Project) {
  if (active(p)) return "active";
  if (p.status === "published") return "closed";
  return "review";
}

export function ResearchCenter() {
  const list = useListLayout();
  const { mode } = useInterface();
  const { view: v } = useView();
  const { t } = useI18n();
  const names = useNames();
  const columns = [
    ["active", t("research.col.active")],
    ["review", t("research.col.review")],
    ["closed", t("research.col.closed")],
  ] as const;
  const proposals = v.available.filter(
    (q) => !v.lab.projects.some((p) => p.q === q),
  ).length;
  if (mode === "graphic")
    return (
      <>
        {v.science && <FieldArchive />}
        {!v.lab.projects.length && <NextResearchLink className="btn lesson-topic" />}
        <ResearchDesk />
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
            {!v.lab.projects.length && <NextResearchLink className="btn lesson-topic" />}
            <Link className="btn" to="/research/proposals">
              {t("nav.proposals")} · {proposals}
            </Link>
            <Link className="btn btn-primary" to="/research/new">
              {t("nav.newResearch")}
            </Link>
          </>
        }
      />
      {v.science && <FieldArchive />}
      {list && v.lab.projects.length ? (
        <div className="record-list">
          {v.lab.projects.map((p) => (
            <Link className="record-row" key={p.q} to={"/research/" + p.q}>
              <span>
                <strong>{names.topic(p.q)}</strong>
                <small>
                  {names.person(p.team[0], p.authors?.[0])} ·{" "}
                  {t("research.data")} {p.data.length}
                </small>
                {active(p) && <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} compact />}
              </span>
              <ProjectStatus p={p} />
            </Link>
          ))}
        </div>
      ) : (
        <>
          <Card title={t("research.board")}>
            <div className="board">
              {columns.map(([key, title]) => {
                const items = v.lab.projects.filter((p) => stage(p) === key);
                return (
                  <div key={key} className="board-col">
                    <p className="label">
                      {title} · {items.length}
                    </p>
                    {items.length ? (
                      items.map((p) => (
                        <Link
                          key={p.q}
                          to={"/research/" + p.q}
                          className="board-card"
                        >
                          <span className="board-title">
                            {names.topic(p.q)}
                          </span>
                          <span className="muted">
                            {names.field(p.q)} ·{" "}
                            {names.person(p.team[0], p.authors?.[0])}
                          </span>
                          <EvidenceChip level={projectLevel(v, p)} />
                          {active(p) && <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} compact />}
                        </Link>
                      ))
                    ) : (
                      <p className="muted">{t("common.noneYet")}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
          <Card title={t("research.all")}>
            {v.lab.projects.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t("research.project")}</th>
                      <th scope="col">{t("research.field")}</th>
                      <th scope="col">{t("research.lead")}</th>
                      <th scope="col">{t("research.status")}</th>
                      <th scope="col">{t("evidence.title")}</th>
                      <th scope="col" className="num">
                        {t("research.data")}
                      </th>
                      <th scope="col" className="num">
                        {t("research.elapsed")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.lab.projects.map((p) => {
                      const s = startedAt(v, p.q);
                      return (
                        <tr key={p.q}>
                          <th scope="row">
                            <Link to={"/research/" + p.q}>
                              {names.topic(p.q)}
                            </Link>
                          </th>
                          <td>{names.field(p.q)}</td>
                          <td>{names.person(p.team[0], p.authors?.[0])}</td>
                          <td>
                            <ProjectStatus p={p} />
                          </td>
                          <td>
                            <EvidenceChip level={projectLevel(v, p)} />
                          </td>
                          <td className="num mono">{p.data.length}</td>
                          <td className="num mono">
                            {s === null
                              ? "—"
                              : t("common.weeksShort", { n: v.t - s })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={t("research.emptyTitle")}>
                <Link to="/research/proposals">{t("nav.proposals")} →</Link>
              </EmptyState>
            )}
          </Card>
        </>
      )}
    </>
  );
}

/** New research: question → method → device → review (blockers + consequences). */
export function NewResearch({
  initial,
  isMobile,
}: {
  initial?: number;
  isMobile: boolean;
}) {
  const { mode } = useInterface();
  const model = useNewResearch(initial);
  return mode === "graphic" ? (
    <NewResearchDesk model={model} isMobile={isMobile} />
  ) : (
    <TextNewResearch model={model} isMobile={isMobile} />
  );
}

function TextNewResearch({
  model,
  isMobile,
}: {
  model: NewResearchModel;
  isMobile: boolean;
}) {
  const g = useView();
  const { view: v } = g;
  const { t, money, num, pick } = useI18n();
  const names = useNames();
  const { q, m, field, plan, blocked } = model;
  const [step, setStep] = useState(0);
  if (q === undefined || !plan)
    return (
      <Card>
        <EmptyState title={t("proposal.emptyTitle")}>
          {t("proposal.empty")}
        </EmptyState>
      </Card>
    );
  const { mode, methods, lead, devices, device, issues, command } = plan;
  const selectTopic = model.selectTopic;
  const setM = model.setMethod;
  const setD = model.setDevice;

  const questionStep = (
    <fieldset className="field">
      <legend>{t("new.question")}</legend>
      {v.lab.multidisciplinary && (
        <label className="field">
          {pick("Bilim dalı|Discipline")}
          <select id="research-field" value={field} onChange={e => model.chooseField(e.target.value)}>
            <option value="">{pick("Tüm dallar|All disciplines")}</option>
            {[...new Map(v.available.map(i => [pilot[i].key.slice(0, 3), names.field(i)]))].map(([code, label]) => (
              <option key={code} value={code}>{label}</option>
            ))}
          </select>
        </label>
      )}
      <FollowButton q={q} />
      <Dossier q={q} />
      <label className="sr-only" htmlFor="new-q">
        {t("new.question")}
      </label>
      <select
        id="new-q"
        value={q}
        onChange={(e) => selectTopic(+e.target.value)}
      >
        {topicGroups(v, field).map(([started, list]) =>
          list.length ? (
            <optgroup key={String(started)} label={started ? t("new.started") : pick("Başlatılabilir|Can be started")}>
              {list.map((i) => (
                <option key={i} value={i}>
                  {names.topic(i)} · {names.variable(i)}
                  {v.campaign && " · " + unlockYear(i, v.edition === 2)}
                </option>
              ))}
            </optgroup>
          ) : null,
        )}
      </select>
      <p className="hint">
        {t("research.hypothesis")}: {pick(questionText(v.science, q))}
      </p>
      <ResearchRequirements q={q} />
      <Factors q={q} />
      {v.science && (
        <p className="hint">
          {t("new.pilotNote", { review: pilot[q].review })}
          {mode === 2 && device === -1 && !plan.shared && " " + t("new.syntheticNote")}
        </p>
      )}
    </fieldset>
  );
  const methodStep = (
    <fieldset className="field">
      <legend>{t("new.method")}</legend>
      <div className="options">
        {methods.map((i) => (
          <label key={i} className={"option" + (m === i ? " on" : "")}>
            <input
              type="radio"
              name="method"
              checked={m === i}
              onChange={() => setM(i)}
            />
            <span className="option-title">{names.method(q, i)}</span>
            <span className="hint">
              {i === 2
                ? pick(
                    "İş hızı ×1,18 · Ölçüm saçılımı ×1,14|Work rate ×1.18 · Reading scatter ×1.14",
                  )
                : i === 3
                  ? pick(
                      "İş hızı ×0,92 · Ölçüm saçılımı ×0,84|Work rate ×0.92 · Reading scatter ×0.84",
                    )
                  : t(
                      i
                        ? "method.comparativeHint"
                        : mode === 2
                          ? "method.analysisHint"
                          : "method.directHint",
                    )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
  const deviceStep = (
    <fieldset className="field">
      <legend>{t("new.device")}</legend>
      {devices.length === 1 && devices[0] === -1 ? (
        <p>{(plan.shared ? pick("Ortak tesis erişimi|Shared facility access") : t("device.none"))}</p>
      ) : devices.length ? (
        <div className="options">
          {devices.map((x) => (
            <label key={x} className={"option" + (device === x ? " on" : "")}>
              <input
                type="radio"
                name="device"
                checked={device === x}
                onChange={() => setD(x)}
              />
              <span className="option-title">
                {x < 0 ? (plan.shared ? pick("Ortak tesis erişimi|Shared facility access") : t("device.without")) : names.device(x)}
              </span>
              <span className="hint">
                {x >= 0 && <DeviceChip d={x} />} σ {num(scatter(m) * installedSigma(v, x), 2)}
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="muted">{t("new.noDevices")}</p>
      )}
      <ResearchComparison q={q} m={m} />
    </fieldset>
  );
  const reviewStep = (
    <div className="field">
      {isMobile && <p className="label">{t("new.check")}</p>}
      <BlockerList issues={issues} />
      <KeyValue
        rows={[
          [
            t("new.team"),
            lead !== undefined ? names.person(lead) : "—",
          ],
          [
            t("new.setupCost"),
            <span className="mono">{money(plan.setup)}</span>,
          ],
          [t("new.weeklyCost"), <span className="mono">{money(b.run)}</span>],
        ]}
      />
      <ResearchTiming q={q} m={m} d={device ?? undefined} lead={command?.i ?? lead} />
      <ConsequenceLine
        cost={plan.setup || undefined}
        weekly={plan.weekly}
        runwayBefore={plan.before}
        runwayAfter={plan.after}
      />
      <p className="hint">
        {t("new.costNote", { entry: money(plan.entry) })}
      </p>
      <div className="row">
        <button
          type="button"
          className="btn btn-primary"
          data-lesson-start=""
          disabled={blocked || !command}
          onClick={model.start}
        >
          {t("proposal.start")}
        </button>
        {!plan.started && (
          <>
            <button
              type="button"
              className="btn"
              disabled={blocked}
              onClick={model.saveDraft}
            >
              {t("proposal.saveDraft")}
            </button>
            <span className="hint">{t("proposal.draftNote")}</span>
          </>
        )}
        {!command && (
          <Chip tone="warning">{t("research.waitingRequirements")}</Chip>
        )}
      </div>
    </div>
  );

  const steps = [questionStep, methodStep, deviceStep, reviewStep];
  const stepNames = [
    t("new.question"),
    t("new.method"),
    t("new.device"),
    t("new.check"),
  ];
  const answers = [
    names.topic(q),
    names.method(q, m),
    device === null ? "—" : names.device(device),
  ];
  const setup = (
    <>
      {isMobile ? (
        <div className="wizard">
          <p className="label">
            {t("wizard.step", { i: step + 1, n: steps.length })} ·{" "}
            {stepNames[step]}
          </p>
          {step > 0 && (
            <div className="chips">
              {answers.slice(0, step).map((a, i) => (
                <button
                  key={i}
                  type="button"
                  className="answer-chip"
                  onClick={() => setStep(i)}
                >
                  {a} ✎
                </button>
              ))}
            </div>
          )}
          <div className="card">{steps[step]}</div>
          <div className="wizard-nav">
            <button
              type="button"
              className="btn"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              {t("wizard.back")}
            </button>
            {step < steps.length - 1 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(step + 1)}
              >
                {t("wizard.next")}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="split research-setup">
          <Card>
            {questionStep}
            {methodStep}
            {deviceStep}
          </Card>
          <Card title={t("new.check")}>{reviewStep}</Card>
        </div>
      )}
    </>
  );
  return (
    <>
      <PageHeader
        label={t("nav.research")}
        title={t("nav.newResearch")}
        purpose={t("new.purpose")}
      />
      {plan.started ? (
        <div className="split research-setup">
          <Card>{questionStep}</Card>
          <Card title={t("new.started")}>
            <StartedTopicGuide q={q} onSelect={selectTopic} />
          </Card>
        </div>
      ) : (
        setup
      )}
    </>
  );
}

function ActionButton({
  c,
  children,
  primary = false,
}: {
  c: Command;
  children: React.ReactNode;
  primary?: boolean;
}) {
  const g = useView();
  return (
    <button
      type="button"
      data-research-action={c.type}
      className={"action" + (primary ? " action-primary" : "")}
      disabled={g.isBusy || g.view.over || g.isReady}
      onClick={() => g.send(c)}
    >
      {children}
    </button>
  );
}

/** Section heading a project deep link (`?tab=`) scrolls to in the text interface. */
const SECTION_OF_TAB: Record<string, string> = {
  publish: "journal-options",
  strengthen: "research-strengthen",
  decisions: "research-decisions",
};

export function ResearchDetail({
  q,
  graphic,
  advisor,
}: {
  q: number;
  graphic: boolean;
  advisor?: ReactNode;
}) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, day, dayShort, money, num, pick } = useI18n();
  const names = useNames();
  const researchAdvice = useResearchAdvice();
  const kind = useKindLabel();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const linkedTab = useRouteParam("tab");
  useEffect(() => {
    // Text interface: `?tab=` from a deep link scrolls to the matching section.
    const id = linkedTab && Object.hasOwn(SECTION_OF_TAB, linkedTab) ? SECTION_OF_TAB[linkedTab] : undefined;
    if (graphic || !id) return;
    const frame = requestAnimationFrame(() => {
      const heading = document.getElementById(id);
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [graphic, linkedTab, q]);
  const experienceLabel = (slot: number, author?: number) => {
    const s = v.lab.institute;
    if (!s || !v.science) return "";
    const person =
      author === undefined ? member(s, slot) : scientistById(s, author);
    const field = fieldOf(q, true);
    const weeks = fieldWeeks(person, field);
    return (
      " · " +
      names.field(q) +
      " · " +
      t("common.weeks", { n: weeks }) +
      " · +" +
      fieldBonus(person, field)
    );
  };
  const p = v.lab.projects.find((x) => x.q === q);
  if (!p)
    return (
      <Card>
        <EmptyState title={t("research.notFound")}>
          <Link to="/research">{t("nav.researchCenter")} →</Link>
        </EmptyState>
      </Card>
    );
  if (graphic) return <ProjectWorkspace p={p} advisor={advisor} />;
  const a = acts.filter((c) => c.q === q);
  const level = projectLevel(v, p);
  const s = startedAt(v, q);
  const initial = v.timeline?.estimates[q];
  const sum = dataSummary(p);
  const weekly = burn(v.lab);
  const before = runway(v.lab.cash, weekly);
  const known = v.lab.inbox.filter((n) => n.q === q && n.source !== v.lab.id);
  const history = v.lab.inbox.filter(
    (n) => n.q === q && n.source === v.lab.id && n.kind !== "reading",
  );
  const submit = a.filter((c) => c.type === "submit");
  const revise = a.find((c) => c.type === "revise");
  const resume = a.find((c) => c.type === "resume");
  const cancel = a.find((c) => c.type === "cancel");
  const device = p.d >= 0 ? v.lab.devices[p.d] : null;
  const header = (
    <PageHeader
      label={t("nav.researchCenter")}
      chips={
        <>
          <ProjectStatus p={p} />
          <Chip tone="neutral">{names.field(q)}</Chip>
          <span className="mono muted">{code(q)}</span>
        </>
      }
      title={names.topic(q)}
      purpose={[
        s === null ? null : t("research.startedOn", { date: day(s) }),
        t("research.leadIs", {
          name: names.person(p.team[0], p.authors?.[0]),
        }),
        names.method(q, p.m),
        p.accessWeek!==undefined?pick("Ortak tesis|Shared facility"):names.device(p.d),
        p.accessWeek!==undefined&&p.accessWeek>v.t?pick("Bekleme|Wait")+" · "+t("common.weeks",{n:p.accessWeek-v.t}):null,
        p.prepDevice!==undefined?pick("Hazırlık|Preparation")+" · "+names.model(p.prepDevice):null,
      ]
        .filter(Boolean)
        .join(" · ")}
    />
  );
  const referee = p.status === "revision" && (
    <RefereeReport p={p}>
      <div className="actions">
        {resume && (
          <ActionButton c={resume} primary>
            <span className="action-title">{t("decision.opt.resume")}</span>
            <ConsequenceLine
              weekly={b.run}
              runwayBefore={before}
              runwayAfter={runway(v.lab.cash, weekly + b.run)}
            />
          </ActionButton>
        )}
        {revise && (
          <ActionButton c={revise} primary>
            <span className="action-title">{t("decision.opt.revise")}</span>
            <ConsequenceLine weeks={reviewTime(v, p.j)} />
          </ActionButton>
        )}
      </div>
      {!resume && <ResumeAdvice project={p} />}
    </RefereeReport>
  );
  const journals = active(p) && (
    <Card className="journal-options" labelledBy="journal-options">
      <h2 id="journal-options" tabIndex={-1}>
        {pick(
          "Makale gönderimi · Dergi seçenekleri|Submit a paper · Journal options",
        )}
      </h2>
      {!graphic && submit.length > 0 && (
        <p>
          {pick(
            "Dergileri karşılaştır. Bir derginin Gönder düğmesine bastığında ölçümler durur ve hakem incelemesi başlar.|Compare journals. Selecting Submit stops readings and starts peer review.",
          )}
        </p>
      )}
      {submit.length > 0 ? (
        <div className="journal-grid">
          {submit.map((c) => {
            const j = c.i!;
            const journal = names.journal(j);
            const historic = journalFor(v.lab,j);
            const assessment = researchAdvice.journal(p, j);
            const { criteria: r, high } = assessment;
            const award = paperPay(
              p,
              j,
              !!v.campaign,
              v.edition === 2,
              yearAt(v.t),
              v.lab,
            );
            const impact = j === 2 ? "high" : j === 1 ? "medium" : "low";
            return (
              <article
                className="journal-choice"
                data-impact={impact}
                key={j}
                aria-labelledby={`journal-${j}`}
              >
                <div className="journal-heading">
                  <h3 id={`journal-${j}`}>{journal}</h3>
                  <Chip
                    tone={j === 2 ? "warning" : j === 1 ? "info" : "neutral"}
                  >
                    {t(
                      j === 2
                        ? "research.impactHigh"
                        : j === 1
                          ? "research.impactMedium"
                          : "research.impactLow",
                    )}
                  </Chip>
                </div>
                <dl className="journal-metrics">
                  <div>
                    <dt>{t("research.journalPoints")}</dt>
                    <dd>+{journalPoints(j)+(historic===undefined?0:journalPolicy(historic).prestige)}</dd>
                  </div>
                  <div>
                    <dt>{t("research.awardLabel")}</dt>
                    <dd>{money(award)}</dd>
                  </div>
                  <div>
                    <dt>{t("research.reviewTime")}</dt>
                    <dd>{t("common.weeks", { n: reviewTime(v, j) })}</dd>
                  </div>
                </dl>
                <details className="journal-advice">
                  <summary className="journal-advice-toggle">
                    <span className={r.requiresRevision ? "journal-checks journal-checks-missing" : "journal-checks"}>
                      <span className="journal-progress">
                        <span>{t("research.readingTarget")}</span>
                        <strong>{p.data.length} / {r.target}</strong>
                      </span>
                      {r.requiresRevision ? (
                        <span className="journal-check-lines">
                          {r.missing > 0 && <span>{t("research.reviewMissing", { n: r.missing })}</span>}
                          {r.weak && <span>{t("research.reviewWeak")}</span>}
                        </span>
                      ) : t("research.reviewOK")}
                    </span>
                    <span className="journal-advice-trigger">
                      {v.campaign && (
                        <Chip tone={r.requiresRevision ? "warning" : high ? "danger" : "success"}>
                          {r.requiresRevision
                            ? pick("Önce revizyon gerekir|Revision required first")
                            : t(high ? "research.risky" : "research.safer")}
                        </Chip>
                      )}
                      <span>{pick("Dr. Bilge’ye sor|Ask Dr. Sage")}</span>
                    </span>
                  </summary>
                  <div className="referee-advisor journal-advice-body">
                    <strong>{pick("Dr. Bilge|Dr. Sage")}</strong>
                    <p>{assessment.result}</p>
                    {assessment.expectedRevision && (
                      <p>{pick("Bu dosyayı şimdi gönderirsen ilk inceleme revizyonla sonuçlanır.|If you submit this file now, the first review will request a revision.")}</p>
                    )}
                    <AdviceList reasons={[...assessment.conditions, ...assessment.factorsText]} />
                    {v.campaign && (
                      <p>{pick("Hakem koşulları sağlandığında da kabul olasılığa bağlıdır.|Acceptance remains uncertain once the requirements are met.")}</p>
                    )}
                    {assessment.strengthen.map((step) => <p key={step}>{step}</p>)}
                    {assessment.lighter && <p>{assessment.lighter}</p>}
                  </div>
                </details>
                <button
                  type="button"
                  data-journal={c.i}
                  className="btn btn-primary journal-submit"
                  aria-label={t("research.submitTo", { journal })}
                  disabled={g.isBusy || v.over || g.isReady}
                  onClick={() => g.send(c)}
                >
                  {t("research.submit")}
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="research-advice-list">
          <strong>{pick("Gönderim neden kapalı?|Why is submission unavailable?")}</strong>
          <AdviceList reasons={researchAdvice.submission(p)} />
        </div>
      )}
      {submit.length > 0 && (
        <p className="hint">
          {graphic &&
            pick("Gönderince ölçümler durur ve hakem incelemesi başlar. |Submitting stops readings and starts peer review. ")}
          {t("research.unmetReview")}
        </p>
      )}
    </Card>
  );
  const notes = (
    <>
      {!!p.lessons && (
        <p className="hint">
          {pick(
            "Gecikme ve retlerden öğrenme|Learning from delays and rejections",
          )}{" "}
          · +{Math.round(100 * (lessonFactor(p) - 1))}%
        </p>
      )}
      {p.discovery !== undefined && (
        <p className="hint">
          {pick(
            "Beklenmedik bulgu aynı yöntemle ek bir ölçüm sağladı.|An unexpected finding yielded a follow-up reading with the same method.",
          )}
        </p>
      )}
    </>
  );
  const archive = v.science && (
    <FieldArchive key={q} initial={pilot[q].key.slice(0, 3)} />
  );
  const elapsed = (
    <div className="indicator">
      <p className="label">{t("research.elapsed")}</p>
      <p className="big mono">
        {s === null ? "—" : t("common.weeks", { n: v.t - s })}
      </p>
      {initial !== undefined && (
        <p className="hint">
          {t("research.estimate")} · {t("research.plan")} ·{" "}
          {t("common.weeks", { n: initial })}
        </p>
      )}
      {active(p) && v.lab.institute && (
        <p className="hint">
          {t("nav.staff")} · ×{num(teamOutput(v, v.lab, q, p.team), 2)}
        </p>
      )}
    </div>
  );
  const estimate = active(p) && (
    <div className="indicator">
      <p className="label">{t("research.remaining")}</p>
      <ResearchTiming q={q} m={p.m} d={p.d} project={p} />
    </div>
  );
  const collected = (
    <div className="indicator">
      <p className="label">{t("research.dataCollected")}</p>
      <p className="big mono">{t("research.readings", { n: sum.readings })}</p>
      <p className="hint">
        {t("research.groups", { n: sum.groups })}
        {sum.shared
          ? " · " + t("research.sharedReadings", { n: sum.shared })
          : ""}
        {" · "}
        {t("research.effort", { n: num(p.effort / 1000, 2) })}
      </p>
    </div>
  );
  const groupNumbers = new Map([...new Set(p.data.map((reading) => reading.g))].map((group, i) => [group, i + 1]));
  const evidenceAdvice = researchAdvice.journal(p, 0);
  const evidence = (
    <div className="indicator indicator-wide">
      <p className="label">{t("evidence.title")}</p>
      <EvidenceLadder level={level} compact={graphic} />
      <details className="evidence-advice">
        <summary>{pick("Dr. Bilge’ye sor · Ölçümleri yorumla|Ask Dr. Sage · Interpret the readings")}</summary>
        <p>{evidenceAdvice.result} {evidenceAdvice.groupReason}</p>
        {active(p) && evidenceAdvice.strengthen.map((step) => <p key={step}>{step}</p>)}
      </details>
    </div>
  );
  const hypothesis = (
    <Card>
      <p className="label">{t("research.hypothesis")}</p>
      <p className="hypothesis">{pick(questionText(v.science, q))}</p>
      <p className="hint">{t("research.h0")}</p>
      {v.papers
        .filter((r) => r.a === v.lab.id && r.q === q)
        .map((r) => (
          <Report key={r.q} paper={r} />
        ))}
    </Card>
  );
  const results = (
    <Card
      title={t("research.results")}
      className={graphic ? "project-results" : undefined}
    >
      {p.data.length ? (
        <div className="results">
          <ReadingsChart p={p} dates={graphic} />
          <div className="table-wrap">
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
                {p.data.slice(-8).map((r, i, arr) => (
                  <tr key={p.data.length - arr.length + i}>
                    <td className="mono">
                      {p.data.length - arr.length + i + 1}
                    </td>
                    <td className="mono">{dayShort(r.t)}</td>
                    <td className="num mono">{num(r.y, 2)}</td>
                    <td className="num mono">±{num(r.s, 2)}</td>
                    <td>
                      {groupNumbers.get(r.g)} ·{" "}
                      {r.g === "common"
                        ? t("research.sharedGroup")
                        : r.g.startsWith("center/")
                          ? pick("Ortak merkez|Shared facility")
                          : r.g.startsWith("data/")
                            ? pick("Veri analizi|Data analysis")
                            : t("research.ownGroup")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState title={t("research.noData")}>
          {t("research.noDataHint")}
        </EmptyState>
      )}
      {device?.broken && active(p) && (
        <p className="callout callout-danger">
          {t("research.deviceBroken")}{" "}
          <Link to="/devices/workshop">{t("fix.repairDevice")} →</Link>
        </p>
      )}
    </Card>
  );
  const calibrate =
    device && acts.find((c) => c.type === "calibrate" && c.d === p.d);
  const teamActions = (
    <>
      {a
        .filter((c) => c.type === "assign")
        .map((c) => (
          <ActionButton key={"a" + c.i} c={c}>
            <span className="action-title">
              {graphic ? pick("Ekibe ekle|Add to team") + " · " : "+ "}
              {names.person(c.i!)}
            </span>
            <span className="consequence">
              {t("research.assignHint")}
              {experienceLabel(c.i!)}
            </span>
          </ActionButton>
        ))}
      {a
        .filter((c) => c.type === "remove")
        .map((c) => (
          <ActionButton key={"r" + c.i} c={c}>
            <span className="action-title">− {names.person(c.i!)}</span>
            <span className="consequence">{t("research.removeHint")}</span>
          </ActionButton>
        ))}
    </>
  );
  const endResearch = cancel && (
    <div className="danger-zone">
      {confirmCancel ? (
        <>
          <p>{t("research.cancelConfirm", { n: p.data.length })}</p>
          <div className="row">
            <button
              type="button"
              className="btn btn-danger"
              disabled={g.isBusy}
              onClick={() => {
                g.send(cancel);
                navigate("/research");
              }}
            >
              {t("research.cancelYes")}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setConfirmCancel(false)}
            >
              {t("common.cancel")}
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          className={graphic ? "project-end-link" : "btn btn-danger-outline"}
          onClick={() => setConfirmCancel(true)}
        >
          {t("research.cancel")}
        </button>
      )}
    </div>
  );
  const reviewStatus = p.status === "review" && (
    <div>
      <p>{t("research.inReview", { journal: historicalRecords[p.historic??-1]?.label??demo.journals[p.j], date: day(p.due) })}</p>
      {reviewCriteria(v.science, p, p.j).requiresRevision && (
        <p className="hint">
          {pick("Gönderilen dosyada eksik hakem koşulları var. İlk inceleme revizyon isteyecek.|The submitted file falls short of the journal requirements. The first review will request a revision.")}
        </p>
      )}
    </div>
  );
  const strengthen = (
    <Card labelledBy="research-strengthen">
      <h2 id="research-strengthen" tabIndex={-1}>{t(graphic ? "research.strengthen" : "research.nextSteps")}</h2>
      {p.status === "paused" ? (
        <PausedActions q={p.q} />
      ) : active(p) || p.status === "revision" ? (
        <>
          {!graphic && <p className="label">{t("research.strengthen")}</p>}
          <div className="actions">
            <PauseAction q={p.q} />
            {a
              .filter((c) => c.type === "shared")
              .map((c) => (
                <ActionButton key="shared" c={c}>
                  <span className="action-title">{t("research.shared")}</span>
                  <ConsequenceLine
                    cost={b.shared}
                    runwayBefore={before}
                    runwayAfter={runway(v.lab.cash - b.shared, weekly)}
                  />
                </ActionButton>
              ))}
            {graphic && calibrate ? (
              <ActionButton c={calibrate}>
                <span className="action-title">{t("research.calibrate")}</span>
                <ConsequenceLine cost={serviceFee(device, v.t)} />
                <span className="consequence">
                  {t("research.calibrateHint")}
                </span>
              </ActionButton>
            ) : (
              p.d >= 0 && (
                <Link className="action" to="/devices/workshop">
                  <span className="action-title">
                    {t("research.calibrate")}
                  </span>
                  <span className="consequence">
                    {t("research.calibrateHint")}
                  </span>
                </Link>
              )
            )}
            {!graphic && teamActions}
          </div>
          {!graphic && endResearch}
        </>
      ) : p.status === "review" ? (
        reviewStatus
      ) : (
        <p>
          {t("research.publishedNote")}{" "}
          <Link to="/publications">{t("nav.publications")} →</Link>
        </p>
      )}
    </Card>
  );
  const budget = (
    <Card title={t("research.budget")}>
      <KeyValue
        rows={[
          [
            t("research.weeklyRun"),
            <span className="mono">{active(p) ? money(b.run) : "—"}</span>,
          ],
          [
            t("research.setup"),
            <span className="mono">
              {v.science ? money((p.setupPaid ?? pilot[q].cost)) : "—"}
            </span>,
          ],
          ...(initial !== undefined
            ? [
                [
                  pick("Ayrılan (plana göre)|Allocated (per plan)"),
                  <span className="mono">
                    {money((v.science ? (p.setupPaid ?? pilot[q].cost) : 0) + initial * b.run)}
                  </span>,
                ] as [string, React.ReactNode],
              ]
            : []),
          ...(p.spent !== undefined
            ? [
                [
                  pick("Harcanan|Spent"),
                  <span className="mono">{money(p.spent)}</span>,
                ] as [string, React.ReactNode],
              ]
            : []),
          [
            t("stat.runway"),
            <span className="mono">
              {before === null ? "—" : t("common.approxWeeks", { n: before })}
            </span>,
          ],
        ]}
      />
    </Card>
  );
  const team = (
    <Card title={t("research.teamDevices")}>
      {v.lab.openFields && (
        <p className="hint">
          {pick("Proje ekibi|Project team")} · {p.team.length}/
          {researchScale(v.lab).teamLimit}
          {researchScale(v.lab).teamLimit < 7 &&
            pick(
              " · Birden fazla dalda yayın yaparak ekip sınırını artırabilirsin.| · Publish in multiple disciplines to raise the team limit.",
            )}
        </p>
      )}
      <KeyValue
        rows={[
          ...p.team.map((i, k): [string, string] => [
            names.person(i, p.authors?.[k]),
            (k ? t("research.member") : t("research.leadRole")) +
              experienceLabel(i, p.authors?.[k]),
          ]),
          [
            names.device(p.d),
            device
              ? device.broken
                ? t("device.broken")
                : t("device.inUse")
              : "—",
            device?.broken ? "danger" : undefined,
          ],
        ]}
      />
      {graphic && <div className="actions">{teamActions}</div>}
      <RetoolPicker q={q} />
      <LeadButtons q={q} />
    </Card>
  );
  const chain = priorityChain(v, q);
  const priority = (
    <Card title={t("priority.title")}>
      <PriorityChain chain={chain} self={v.lab.id} />
    </Card>
  );
  const rivals = (
    <Card title={t("research.rivalsKnown")}>
      {known.length ? (
        <ul className="plain">
          {known.map((n) => (
            <li key={n.id}>
              <b>{names.lab(n.source)}</b> · {kind.news(n.kind)}
              <br />
              <span className="muted">
                {t("news.event", { date: dayShort(n.t) })} ·{" "}
                {t("news.arrived", { date: dayShort(n.arrival) })}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t("research.rivalsNone")}</p>
      )}
      <p className="hint">{t("research.rivalsNote")}</p>
    </Card>
  );
  const timeline = (
    <Card title={t("research.history")}>
      <ol className="timeline">
        {history.map((n) => (
          <li key={n.id}>
            <span className="mono">{dayShort(n.t)}</span> {kind.news(n.kind)}
          </li>
        ))}
      </ol>
    </Card>
  );
  const decisions = <ProjectProgram project={p} expanded={graphic} />;
  const council = <ProjectCouncil p={p} />;
  return (
    <>
      {header}
      {referee}
      {journals}
      {notes}
      {decisions}
      {council}
      {archive}
      <Card className="indicators">
        {elapsed}
        {estimate}
        {collected}
        {evidence}
      </Card>
      <div className="split split-wide">
        <div className="stack">
          {hypothesis}
          {results}
          {strengthen}
        </div>
        <div className="stack">
          {budget}
          {team}
          {priority}
          {rivals}
          {timeline}
        </div>
      </div>
    </>
  );
}
