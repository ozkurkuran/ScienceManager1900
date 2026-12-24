import { useMemo } from "react";
import { CareerMapPanel } from "../components/CareerMapPanel";
import { InstitutionPanel } from "../components/InstitutionPanel";
import { SectionTabs, useDecade, useKept, useSection, useSteps } from "../components/Listing";
import { ReputationParts } from "../components/Reputation";
import { ResearchGroups } from "../components/ResearchGroups";
import { ScientificCorrespondence, sortCorrespondence } from "../components/ScientificCorrespondence";
import { Card, EmptyState, PageHeader, StatTile } from "../components/ui";
import { CareerFarewell } from "../features/returning/Farewell";
import { useView } from "../game/client";
import { careerEnd, citations, ownPapers } from "../game/selectors";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { scientificCorrespondences, yearAt, type View } from "../../../../packages/engine";
import { CampaignCard, ScienceRecord } from "./Campaign";
import { useKindLabel, useNames } from "./common";
import { DIFFICULTIES } from "./System";

const MILESTONES = [
  "opened",
  "published",
  "funded",
  "cited",
  "installed",
  "prize",
  "expanded",
  "succession",
  "presented",
  "accepted",
];
/** Letters and events named on the overview; the rest is one click away. */
const PREVIEW = 3;
const RECENT = 5;
const HISTORY_ROWS = 30;

type News = View["lab"]["inbox"][number];
const milestonesOf = (v: View) =>
  v.lab.inbox
    .filter((n) => n.source === v.lab.id && MILESTONES.includes(n.kind))
    .sort((a, z) => z.t - a.t);

function Timeline({ rows }: { rows: readonly News[] }) {
  const { day } = useI18n();
  const kind = useKindLabel();
  const names = useNames();
  return (
    <ol className="timeline">
      {rows.map((n) => (
        <li key={n.id}>
          <span className="mono">{day(n.t)}</span>
          <span>
            {kind.news(n.kind)}
            {n.q >= 0 ? " · " + names.topic(n.q) : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** What waits for an answer from the player on the other sections of this page. */
function Waiting({ letters }: { letters: ReturnType<typeof scientificCorrespondences> }) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const names = useNames();
  const title = v.lab.science?.identity?.find((r) => r.status === "proposed");
  if (v.over || (!letters.length && !title)) return null;
  return (
    <Card title={pick("Yanıtınızı bekleyenler|Waiting for your answer")}>
      <ul className="rows">
        {title && (
          <li>
            <Link to="/career?section=institute">
              {pick("Yeni bilimsel unvan önerisi|New scientific title proposal")} · {pick(title.title)}
            </Link>
          </li>
        )}
        {letters.slice(0, PREVIEW).map(({ record }) => (
          <li key={record.id}>
            <Link to="/career?section=letters">{names.topic(record.q)}</Link>
            <span className="muted">
              {names.lab(record.rivalLab)} · {pick("Son yanıt günü (dahil)|Deadline (inclusive)")}:{" "}
              <span className="mono">{day(record.dueWeek)}</span>
            </span>
          </li>
        ))}
      </ul>
      {letters.length > PREVIEW && (
        <p>
          <Link to="/career?section=letters">
            {pick("Bekleyen bütün yazışmalar|All waiting letters")} · {letters.length}
          </Link>
        </p>
      )}
    </Card>
  );
}

function Stats() {
  const { view: v } = useView();
  const { t, day, pick } = useI18n();
  const own = ownPapers(v);
  return (
    <div className="stats">
      <StatTile label={t("stat.reputation")} value={v.lab.rep} />
      {v.lab.institute && (
        <StatTile
          label={t("personal") + " · " + t("staff.founder")}
          value={v.lab.institute.people[v.lab.institute.generation * 7].fame}
        />
      )}
      {v.campaign && (
        <StatTile label={pick("Zorluk|Difficulty")} value={pick(DIFFICULTIES[v.difficulty ?? 1][1])} />
      )}
      <StatTile label={t("pub.published")} value={own.length} />
      <StatTile label={t("pub.citations")} value={own.reduce((s, r) => s + citations(v, r.a, r.q), 0)} />
      <StatTile label={t("career.verifications")} value={own.filter((p) => p.verification).length} />
      <StatTile
        label={t("career.remaining")}
        value={t("common.weeks", { n: Math.max(0, careerEnd(v) - v.t) })}
        note={t("career.endsOn", { date: day(careerEnd(v)) })}
      />
    </div>
  );
}

function History({ milestones }: { milestones: News[] }) {
  const { t, pick } = useI18n();
  const label = useKindLabel();
  const [kept, keep] = useKept("career.kind");
  const kinds = MILESTONES.filter((k) => milestones.some((n) => n.kind === k));
  const kind = kinds.includes(kept) ? kept : "";
  const decade = useDecade("career.decade", milestones, (n) => yearAt(n.t));
  const rows = decade.rows.filter((n) => !kind || n.kind === kind);
  const { shown, more } = useSteps(rows, HISTORY_ROWS, kind + "|" + decade.value);
  return (
    <Card title={t("career.history")}>
      {milestones.length ? (
        <>
          <div className="list-filters">
            {decade.select}
            {kinds.length > 1 && (
              <label className="field">
                <span>{pick("Olay türü|Kind of event")}</span>
                <select value={kind} onChange={(e) => keep(e.target.value)}>
                  <option value="">{pick("Bütün olaylar|All events")}</option>
                  {kinds.map((k) => (
                    <option key={k} value={k}>
                      {label.news(k)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <p className="hint" role="status">
            {pick("{n} olay · en yeni üstte|{n} events · newest first").replace("{n}", String(rows.length))}
          </p>
          <Timeline rows={shown} />
          {more}
        </>
      ) : (
        <EmptyState title={t("career.noHistory")} />
      )}
    </Card>
  );
}

const SECTIONS = ["overview", "letters", "institute", "history"] as const;
type Section = (typeof SECTIONS)[number];

export function Career() {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const asked = useSection(SECTIONS);
  const letters = useMemo(() => sortCorrespondence(scientificCorrespondences(v)), [v]);
  const milestones = useMemo(() => milestonesOf(v), [v]);
  const all = letters.waiting.length + letters.past.length;
  const has: Record<Section, boolean> = {
    overview: true,
    letters: all > 0,
    institute: !!v.campaign,
    history: true,
  };
  const section = has[asked] ? asked : "overview";
  const tabs = [
    { id: "overview", label: pick("Genel bakış|At a glance") },
    { id: "letters", label: pick("Yazışmalar|Correspondence"), count: letters.waiting.length || undefined },
    { id: "institute", label: pick("Kurum ve yön|Institute and direction") },
    { id: "history", label: pick("Bilanço ve tarihçe|Record and history") },
  ] satisfies { id: Section; label: string; count?: number }[];
  return (
    <>
      <PageHeader
        label={t("nav.career")}
        title={t("nav.careerPage")}
        purpose={t("career.purpose")}
        actions={
          <Link className="btn" to="/reports">
            {t("nav.annualReport")}
          </Link>
        }
      />
      <SectionTabs
        path="/career"
        label={t("nav.careerPage")}
        current={section}
        tabs={tabs.filter((x) => has[x.id])}
      />
      {section === "overview" && (
        <>
          <Waiting letters={letters.waiting} />
          {v.over && <CareerFarewell />}
          <Stats />
          <CampaignCard />
          <ReputationParts />
          <Card
            title={pick("Son olaylar|Latest events")}
            action={
              milestones.length > RECENT && (
                <Link to="/career?section=history">
                  {pick("Bütün tarihçe|Full history")} · {milestones.length}
                </Link>
              )
            }
          >
            {milestones.length ? (
              <Timeline rows={milestones.slice(0, RECENT)} />
            ) : (
              <EmptyState title={t("career.noHistory")} />
            )}
          </Card>
          {!v.over && <CareerFarewell />}
        </>
      )}
      {section === "letters" && <ScientificCorrespondence {...letters} />}
      {section === "institute" && (
        <>
          <CareerMapPanel />
          <InstitutionPanel />
          <ResearchGroups />
        </>
      )}
      {section === "history" && (
        <>
          <ScienceRecord />
          <History milestones={milestones} />
        </>
      )}
    </>
  );
}
