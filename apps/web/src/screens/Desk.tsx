import { FeatureHome } from "../features";
import { LAST_STAGE } from "../game/stageRules";
import { useStages } from "../game/stages";
import { FilterIcon, NewsCard, NewsDocument, type NewsFace, type JournalPage } from "../ui/grafik/NewsDocs";
import {useInterface} from "../components/Interface";
import {CouncilLink} from "./Council";
import { WatchList, ProgramOffice } from "./Programs";
import { labName } from "../game/identity";
import { InstitutionProfile } from "./Profiles";
import { Bulletin, paperBrief, Report } from "./Reports";
import { disciplines as codes, names as disciplines } from "../../../../packages/content";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { grid, burn, active, noisy, yearAt } from "../../../../packages/engine";
import { useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { Link, navigate } from "../router";
import { useView } from "../game/client";
import {
  freeStaff,
  newsByArrival,
  ownPapers,
  projectLevel,
  runningProjects,
  runway,
  citations,
  deviceState,
  channelOf,
  URGENT_SCORE,
  type Decision,
} from "../game/selectors";
import {
  Card,
  Chip,
  EmptyState,
  EvidenceChip,
  PageHeader,
  StatTile,
} from "../components/ui";
import { LabScene } from "../components/LabScene";
import { useDecisionText } from "../components/DecisionQueue";
import { markAllNewsSeen, markNewsSeen, seenNews, seenEvent } from "../game/read";
import { MARK_ALL_THRESHOLD } from "../game/notifications";
import { MobileWeekBar } from "../components/Shell";
import {
  NewsItem,
  NewsMeta,
  ProjectStatus,
  useKindLabel,
  useNames,
  useNewsName,
} from "./common";
import { ProposalCard } from "./Research";
import { CampaignCard, useArchiveYear } from "./Campaign";
import { b } from "../../../../packages/content";
import { startedAt } from "../game/selectors";
import { inboxCategories, type InboxCategory } from "../game/design";
import { UpcomingCard } from "../components/DesignCards";
import { NextResearchLink } from "../components/Guide";

export function DecisionList({
  decisions,
  onOpen,
}: {
  decisions: Decision[];
  onOpen: (index: number) => void;
}) {
  const { t } = useI18n();
  const text = useDecisionText();
  if (!decisions.length)
    return <p className="muted">{t("desk.noDecisions")}</p>;
  return (
    <ul className="decision-list">
      {decisions.map((d, index) => {
        const x = text(d);
        return (
          <li key={d.id}>
            <button
              type="button"
              className={"decision-row decision-" + d.kind}
              onClick={() => onOpen(index)}
            >
              <Chip
                tone={
                  d.kind === "lowCash"
                    ? "warning"
                    : d.kind === "broken"
                      ? "danger"
                      : "info"
                }
              >
                {x.category}
              </Chip>
              <span className="decision-row-title">{x.title}</span>
              <span className="muted">{x.body}</span>
              <ChevronRight size={18} aria-hidden className="chev" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function LabSummary() {
  const { view: v } = useView();
  const { t } = useI18n();
  return (
    <span>
      {t("desk.labSummary", {
        zone: v.lab.devices.filter((_, i) => noisy(v.lab, i)).length,
        broken: v.lab.devices.filter((z) => z.broken).length,
        empty: grid(v.lab) ** 2 - v.lab.devices.length,
      })}
    </span>
  );
}

export function Overview({
  decisions,
  onDecisions,
}: {
  decisions: Decision[];
  onDecisions: (index?: number) => void;
}) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, money, day, pick } = useI18n();
  const { stage } = useStages();
  const names = useNames();
  const weekly = burn(v.lab);
  const weeks = runway(v.lab.cash, weekly);
  const running = runningProjects(v);
  const offers = v.available.filter(
    (q) => !v.lab.projects.some((p) => p.q === q),
  );
  const firstOffer = offers.find((q) =>
    acts.some((c) => c.type === "open" && c.q === q),
  );
  const own = ownPapers(v);
  const { preferences } = useI18n();
  const weeksShown = new Set<number>();
  const news = newsByArrival(v)
    .filter((n) => {
      if (n.score >= URGENT_SCORE || preferences.notices === "all") return true;
      if (preferences.notices === "urgent" || weeksShown.has(n.arrival))
        return false;
      weeksShown.add(n.arrival);
      return true;
    })
    .slice(0, 4);
  const states = v.lab.devices.map((_, d) => deviceState(v, d));
  const elapsed = (q: number) => {
    const s = startedAt(v, q);
    return s === null ? "—" : t("common.weeksShort", { n: v.t - s });
  };
  const {pin:selected,selectPin:setSelected}=useInterface();
  return (
    <>
      <PageHeader
        label={t("nav.overview")}
        title={labName(v, v.lab.id)}
        purpose={t("overview.purpose", {
          date: day(0),
          mode: v.departments
            ? v.departments.map((i) => pick(disciplines[codes[i]])).join(", ")
            : t(v.science ? "mode.science" : "mode.classic"),
        })}
        actions={
          <>
            <Link className="btn" to="/research/proposals">
              {t("overview.reviewProposals", { n: offers.length })}
            </Link>
            <Link className="btn btn-primary" to="/research/new">
              {t("nav.newResearch")}
            </Link>
          </>
        }
      />
      <FeatureHome />
      <div className="stats">
        <StatTile
          label={t("stat.cash")}
          value={money(v.lab.cash)}
          note={t("finance.weeklyNet", { money: money(-weekly) })}
          tone="danger"
        />
        <StatTile
          label={t("stat.runway")}
          value={weeks === null ? "—" : t("common.approxWeeks", { n: weeks })}
          note={t("finance.runwayNote")}
        />
        <StatTile label={t("stat.reputation")} value={v.lab.rep} />
        <StatTile
          label={t("nav.staff")}
          value={v.lab.staff.length}
          note={t("overview.freeStaff", { n: freeStaff(v).length })}
        />
        <StatTile
          label={t("nav.research")}
          value={t("overview.active", {
            n: v.lab.projects.filter(active).length,
          })}
          note={t("overview.offers", { n: offers.length })}
        />
        <StatTile
          label={t("overview.pubCites")}
          value={
            own.length +
            " / " +
            own.reduce((s, r) => s + citations(v, r.a, r.q), 0)
          }
        />
      </div>
      {stage > 0 && <InstitutionProfile />}
      <div className="split split-lab">
        <section className="card card-dark" aria-labelledby="lab-title">
          <div className="card-head">
            <h2 id="lab-title">{t("overview.lab")}</h2>
            <Link to="/labs" className="link-brass">
              {t("overview.toLab")}
            </Link>
          </div>
          <LabScene
            lab={v.lab}
            selected={selected}
            onSelect={setSelected}
            onMove={() => navigate("/labs")}
            label={names.device}
            canMove={false}
            compact
          />
          <p className="card-foot">
            <LabSummary />
          </p>
        </section>
        <Card title={t("overview.thisWeek")}>
          {running.length ? (
            <ul className="rows">
              {running.map((p) => (
                <li key={p.q}>
                  <Link to={"/research/" + p.q}>{names.topic(p.q)}</Link>
                  <span className="muted">
                    {names.device(p.d)} · {p.team.map(names.person).join(", ")}
                  </span>
                  <span className="row">
                    <ProjectStatus p={p} />
                    {p.d >= 0 && v.lab.devices[p.d]?.broken && (
                      <Chip tone="danger">{t("device.broken")}</Chip>
                    )}
                    {p.d >= 0 && noisy(v.lab, p.d) && (
                      <Chip tone="warning">{t("device.inZone")}</Chip>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : firstOffer !== undefined ? (
            <ProposalCard q={firstOffer} />
          ) : (
            <EmptyState title={t("overview.idleTitle")}>
              {t("overview.idle")}
            </EmptyState>
          )}
        </Card>
      </div>
      <div className="split">
        <div className="stack">
          <Card
            title={t("overview.decisions")}
            action={
              decisions.length > 0 && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onDecisions()}
                >
                  {t("overview.allDecisions", { n: decisions.length })}
                </button>
              )
            }
          >
            <DecisionList decisions={decisions} onOpen={onDecisions} />
          </Card>
          <Card
            title={t("nav.research")}
            action={<Link to="/research">{t("nav.researchCenter")}</Link>}
          >
            {v.lab.projects.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t("research.project")}</th>
                      <th scope="col">{t("research.field")}</th>
                      <th scope="col">{t("research.status")}</th>
                      <th scope="col">{t("evidence.title")}</th>
                      <th scope="col" className="num">
                        {t("research.data")}
                      </th>
                      <th scope="col" className="num">
                        {t("research.elapsed")}
                      </th>
                      <th scope="col" className="num">
                        {pick("Haftalık|Weekly")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.lab.projects.map((p) => (
                      <tr key={p.q}>
                        <th scope="row">
                          <Link to={"/research/" + p.q}>
                            {names.topic(p.q)}
                          </Link>
                        </th>
                        <td>{names.field(p.q)}</td>
                        <td>
                          <ProjectStatus p={p} />
                        </td>
                        <td>
                          <EvidenceChip level={projectLevel(v, p)} />
                        </td>
                        <td className="num mono">
                          {t("research.readings", { n: p.data.length })}
                        </td>
                        <td className="num mono">
                          {elapsed(p.q)}
                        </td>
                        <td className="num mono">
                          {active(p) ? money(b.run) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={t("research.emptyTitle")} />
            )}
            {firstOffer !== undefined && running.length > 0 && (
              <ProposalCard q={firstOffer} />
            )}
          </Card>
        </div>
        <div className="stack">
          <UpcomingCard />
          <Card
            title={t("overview.news")}
            action={<Link to="/inbox">{t("nav.inbox")}</Link>}
          >
            {news.length ? (
              news.map((n) => <NewsItem key={n.id} n={n} compact />)
            ) : (
              <EmptyState title={t("inbox.empty")} />
            )}
          </Card>
          <Bulletin />
          <Card
            title={t("overview.devices")}
            action={<Link to="/labs">{t("lab.inventory")}</Link>}
          >
            <dl className="kv">
              {(["ready", "inUse", "broken"] as const).map((s) => (
                <div key={s}>
                  <dt>{t(("device." + s) as MessageKey)}</dt>
                  <dd className="mono">
                    {states.filter((x) => x === s).length}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
      <WatchList alerts />
      {stage === LAST_STAGE && (
        <>
          <CouncilLink />
          <ProgramOffice />
          <CampaignCard />
        </>
      )}
    </>
  );
}

export function MobileDesk({
  guide,
  decisions,
  onDecisions,
}: {
  guide: React.ReactNode;
  decisions: Decision[];
  onDecisions: (index?: number) => void;
}) {
  const g = useView();
  const { view: v, acts } = g;
  const { t } = useI18n();
  const { stage } = useStages();
  const names = useNames();
  const running = runningProjects(v);
  const firstOffer = v.available.find(
    (q) =>
      !v.lab.projects.some((p) => p.q === q) &&
      acts.some((c) => c.type === "open" && c.q === q),
  );
  return (
    <div className="m-desk">
      <div className="desk-group">
        {guide}
        <FeatureHome />
        <Link
          to="/labs"
          className="m-lab-preview"
          aria-label={t("overview.toLab")}
        >
          <LabScene
            lab={v.lab}
            selected={null}
            onSelect={() => navigate("/labs")}
            onMove={() => {}}
            label={names.device}
            canMove={false}
            compact
          />
          <span className="m-lab-label">
            {t("overview.lab")}
            {v.lab.devices.some((z) => z.broken) && (
              <b>
                {" "}
                ·{" "}
                {t("desk.brokenCount", {
                  n: v.lab.devices.filter((z) => z.broken).length,
                })}
              </b>
            )}
          </span>
        </Link>
        <div className="m-section-head">
          <h2>{t("desk.decisionsTitle", { n: decisions.length })}</h2>
          {decisions.length > 0 && (
            <span className="hint">{t("desk.swipeHint")}</span>
          )}
        </div>
        <DecisionList decisions={decisions} onOpen={onDecisions} />
        {stage > 0 && <InstitutionProfile />}
      </div>
      <div className="desk-group">
        <h2 className="m-h2">{t("desk.running")}</h2>
        {running.length ? (
          <ul className="m-list">
            {running.map((p) => (
              <li key={p.q}>
                <Link to={"/research/" + p.q} className="m-row">
                  <span>{names.topic(p.q)}</span>
                  <EvidenceChip level={projectLevel(v, p)} />
                </Link>
              </li>
            ))}
          </ul>
        ) : firstOffer !== undefined ? (
          <ProposalCard q={firstOffer} />
        ) : (
          <EmptyState title={t("overview.idleTitle")}>
            {t("overview.idle")}
          </EmptyState>
        )}
        <UpcomingCard limit={3} />
        <Bulletin />
        <WatchList alerts />
      {stage === LAST_STAGE && (
        <>
          <CouncilLink />
          <ProgramOffice />
          <CampaignCard />
        </>
      )}
      </div>
      <MobileWeekBar />
    </div>
  );
}

type Filter = "all" | "unread" | InboxCategory;

/** Delay between the event and its arrival, shown when a channel was slow. */
function LateNote({ n }: { n: { t: number; arrival: number } }) {
  const { pick } = useI18n();
  const weeks = n.arrival - n.t;
  if (weeks <= 0) return null;
  return (
    <span className="late-note">
      {weeks} {pick("hafta gecikmeli|weeks late")}
    </span>
  );
}

/** J and K walk through the visible news, like a stack of letters. */
function useLetterKeys(
  list: { id: number }[],
  selected: number | null,
  select: (id: number) => void,
) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const key = e.key.toLowerCase();
      if (key !== "j" && key !== "k") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (!list.length) return;
      const at = list.findIndex((n) => n.id === selected);
      const next = key === "j" ? Math.min(list.length - 1, at + 1) : Math.max(0, at - 1);
      if (at === -1) select(list[0].id);
      else if (next !== at) select(list[next].id);
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [list, selected, select]);
}
const CATEGORY_LABELS: [InboxCategory, string][] = [
  ["decision", "Karar|Decision"],
  ["research", "Araştırma|Research"],
  ["funds", "Fon ve para|Funds"],
  ["rivals", "Rakip ve dergi|Rivals"],
  ["institute", "Kurum|Institute"],
  ["world", "Dünya|Global"],
];

export function Inbox({ isMobile }: { isMobile: boolean }) {
  const g = useView();
  const { view: v } = g;
  const { t, day, pick } = useI18n();
  const names = useNames();
  const kind = useKindLabel();
  const rowName = useNewsName();
  const {mode}=useInterface();
  const [filter, setFilter] = useState<Filter>("all");
  const [seen, setSeen] = useState(seenNews);
  const archive = useArchiveYear();
  const all = newsByArrival(v).filter(
    (n) => archive.year === null || yearAt(n.arrival) === archive.year,
  );
  const [selected, setSelected] = useState<number | null>(
    isMobile ? null : (all[0]?.id ?? null),
  );
  useEffect(() => {
    const update = () => setSeen(seenNews());
    window.addEventListener(seenEvent, update);
    return () => window.removeEventListener(seenEvent, update);
  }, []);
  useEffect(() => {
    if (selected !== null && all.some((n) => n.id === selected))
      markNewsSeen(selected);
  }, [selected, archive.year]);
  const categories = new Map(all.map((n) => [n.id, inboxCategories(v, n)]));
  const filters: [Filter, string, number][] = [
    ["all", t("inbox.all"), all.length],
    ["unread", t("inbox.unread"), all.filter((n) => !seen.has(n.id)).length],
    ...CATEGORY_LABELS.map(
      ([c, label]) =>
        [
          c,
          pick(label),
          all.filter((n) => categories.get(n.id)!.has(c)).length,
        ] as [Filter, string, number],
    ),
  ];
  const unread = all.filter((n) => !seen.has(n.id)).length;
  const list = all.filter((n) =>
    filter === "all"
      ? true
      : filter === "unread"
        ? !seen.has(n.id)
        : categories.get(n.id)!.has(filter),
  );
  const current = all.find((n) => n.id === selected);
  useLetterKeys(list, selected, setSelected);
  const graphic = mode === "graphic";
  const face = (n: (typeof all)[number]): NewsFace => {
    const ch = channelOf(v, n);
    return {
      channel: ch,
      channelLabel: t(("channel." + ch) as MessageKey),
      source: names.lab(n.source),
      field: n.q >= 0 ? names.field(n.q) : "",
      title: kind.news(n.kind) + (n.q >= 0 ? " · " + names.topic(n.q) : ""),
      urgent: n.score >= URGENT_SCORE,
      own: n.source === v.lab.id,
      eventDay: day(n.t),
      arrivalDay: day(n.arrival),
      lateWeeks: Math.max(0, n.arrival - n.t),
      seed: n.source,
      year: yearAt(n.arrival),
    };
  };
  const journalPage = (n: (typeof all)[number]): JournalPage | undefined => {
    if (n.kind !== "published") return undefined;
    const paper = v.papers.find((p) => p.q === n.q && p.a === n.source);
    if (!paper) return undefined;
    const brief = paperBrief(v, paper, pick);
    return {
      journal: brief.journal,
      question: brief.question,
      result: brief.result,
      context: brief.context,
      authors: brief.authors,
      review: brief.review,
      citations: brief.citations,
      refs: paper.refs.length,
      groups: paper.groups,
    };
  };
  const actions = current && (
    <>
      {current.kind === "published" && !graphic &&
        v.papers
          .filter((p) => p.q === current.q && p.a === current.source)
          .map((p) => <Report key={p.q} paper={p} />)}
      <div className="row">
        {current.q >= 0 && v.lab.projects.some((p) => p.q === current.q) && (
          <Link className={graphic ? "btn btn-primary" : "btn"} to={"/research/" + current.q}>
            {t("inbox.openResearch")}
          </Link>
        )}
        {current.kind === "published" && current.source === v.lab.id && !v.over && (
          <NextResearchLink className="btn" />
        )}
        {isMobile && (
          <button type="button" className="btn" onClick={() => setSelected(null)}>
            ← {t("wizard.back")}
          </button>
        )}
        {graphic && !isMobile && (
          <span className="hint g-letter-keys">
            {pick("J / K: önceki ve sonraki haber|J / K: previous and next item")}
          </span>
        )}
      </div>
    </>
  );
  const channel = current && t(("channel." + channelOf(v, current)) as MessageKey);
  const detail = current && (graphic ? (
    <NewsDocument
      f={face(current)}
      page={journalPage(current)}
      urgentChip={current.score >= URGENT_SCORE ? <Chip tone="danger">{t("news.urgent")}</Chip> : undefined}
      actions={actions}
    />
  ) : (
    <Card>
      <p className="chips">
        <Chip tone="info">
          {t(("channel." + channelOf(v, current)) as MessageKey)}
        </Chip>
        {current.score >= URGENT_SCORE && (
          <Chip tone="danger">{t("news.urgent")}</Chip>
        )}
      </p>
      <h2 className="detail-title">
        {kind.news(current.kind)}
        {current.q >= 0 ? " · " + names.topic(current.q) : ""}
      </h2>
      <p className="muted">
        {t("inbox.from", { source: names.lab(current.source) })}
      </p>
      <div className="date-pair">
        <div>
          <p className="label">{t("inbox.eventDate")}</p>
          <p className="mono">{day(current.t)}</p>
        </div>
        <div>
          <p className="label">{t("inbox.arrivalDate")}</p>
          <p className="mono">{day(current.arrival)}</p>
        </div>
      </div>
      <LateNote n={current} />
      {actions}
    </Card>
  ));
  return (
    <>
      <PageHeader
        label={t("inbox.label")}
        title={t("nav.inbox")}
        purpose={t("inbox.purpose")}
        actions={
          <>
            {archive.select}
            {unread > MARK_ALL_THRESHOLD && (
              <button
                type="button"
                className="btn mark-all-read"
                onClick={() => markAllNewsSeen(all.map((n) => n.id))}
              >
                {t("nav.markAll", { n: unread })}
              </button>
            )}
            {!g.room && (
              <button
                type="button"
                className="btn"
                disabled={g.isBusy || v.over}
                onClick={() => g.send({ type: "subscribe" })}
              >
                {v.lab.sub ? t("inbox.unsubscribe") : t("inbox.subscribe")}
              </button>
            )}
          </>
        }
      />
      {isMobile && current ? (
        detail
      ) : (
        <div className="inbox">
          <nav className="inbox-filters" aria-label={t("inbox.filters")}>
            {filters.map(([f, key, n]) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                data-empty={!n || undefined}
                onClick={() => setFilter(f)}
              >
                {graphic && <FilterIcon id={f} />}
                <span>{key}</span> <span className="mono">{n}</span>
              </button>
            ))}
          </nav>
          <Card className="inbox-list">
            {list.length ? (
              <ul>
                {list.map((n, i) => (
                  <li key={n.id}>
                    {graphic && (i === 0 || list[i - 1].arrival !== n.arrival) && (
                      <p className="inbox-day">{day(n.arrival)}</p>
                    )}
                    <button
                      type="button"
                      className={
                        "inbox-row" +
                        (n.id === selected ? " on" : "") +
                        (!seen.has(n.id) ? " unread" : "")
                      }
                      aria-label={rowName(n, !seen.has(n.id))}
                      onClick={() => setSelected(n.id)}
                    >
                      {!graphic && (
                      <span className="row-top">
                          <Chip
                            tone={
                              n.score >= URGENT_SCORE
                                ? "danger"
                                : n.source === v.lab.id
                                  ? "neutral"
                                  : "info"
                            }
                          >
                            {names.lab(n.source)}
                          </Chip>
                          <span className="mono muted">{day(n.arrival)}</span>
                        </span>
                      )}
                      {graphic ? (
                        <NewsCard f={face(n)} />
                      ) : (
                        <>
                          <span className="inbox-title">
                            {kind.news(n.kind)}
                            {n.q >= 0 ? " · " + names.topic(n.q) : ""}
                          </span>
                          <NewsMeta n={n} />
                          <LateNote n={n} />
                        </>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title={t("inbox.empty")} />
            )}
          </Card>
          {!isMobile && (
            <div className="message-preview" key={selected}>
              {detail || (
                <Card>
                  <EmptyState title={t("inbox.select")} />
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
