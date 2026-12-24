import { useEffect, useState } from "react";
import { useI18n } from "../../../i18n";
import { useView } from "../../../game/client";
import { useRouteParam } from "../../../router";
import { useMedia } from "../../../settings";
import { useNames } from "../../../screens/common";
import { EvidenceChip } from "../../../components/ui";
import { paperLevel } from "../../../game/selectors";
import { paperKey } from "../../../game/citationIndex";
import type { Paper } from "../../../../../../packages/contracts";
import { DossierCard } from "./Dossier";
import { RealPaperTeaser } from "../../../features/realpapers/RealPapers";
import { PaperRecord } from "./PaperRecord";
import { JournalCovers } from "./JournalGuide";
import {
  journalColor,
  paperFeed,
  topicDossier,
  trackedTopics,
  type Filter,
} from "./model";
import { FictionMark } from "../../../features/chapters/FictionMark";

const PAGE = 30;

function FollowMenu() {
  const { acts, send, isBusy } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const options = acts.filter((c) => c.type === "follow" && c.q !== undefined);
  if (!options.length) return null;
  return (
    <details className="g-lit-follow">
      <summary>+ {pick("Konu takip et|Follow a topic")}</summary>
      <div role="menu">
        {options.map((c) => (
          <button
            key={c.q}
            type="button"
            role="menuitem"
            disabled={isBusy}
            onClick={() => send(c)}
          >
            {names.topic(c.q!)} <FictionMark q={c.q} />
          </button>
        ))}
      </div>
    </details>
  );
}

function Preprints() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const list = v.lab.preprints ?? [];
  if (!list.length) return null;
  return (
    <div className="g-lit-preprints">
      <b>
        {pick("Ön baskılarım|My preprints")} · {list.length}
      </b>{" "}
      <span>
        ·{" "}
        {pick(
          "hakemli yayın ve atıf sayısına girmez|excluded from peer-reviewed publication and citation totals",
        )}
      </span>
      {list.map((q) => {
        const done = v.papers.some((p) => p.q === q && p.a === v.lab.id);
        return (
          <p key={q}>
            {names.topic(q)} <FictionMark q={q} /> ·{" "}
            <span data-done={done || undefined}>
              {done
                ? pick("makaleye dönüştü|published")
                : pick("hakemli yayın yok|no peer-reviewed paper")}
            </span>
          </p>
        );
      })}
    </div>
  );
}

/** Left column: tracked topic dossiers and preprints. */
function Topics() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const topics = trackedTopics(v);
  return (
    <section className="g-lit-topics" aria-labelledby="g-lit-topics">
      <div className="g-lit-colhead">
        <h2 id="g-lit-topics">
          {pick("Takip ettiğim konular|Followed topics")} · {topics.length}
        </h2>
        <FollowMenu />
      </div>
      {topics.length ? (
        topics.map((q) => <DossierCard key={q} d={topicDossier(v, q)} />)
      ) : (
        <p className="g-lit-empty-dark">
          {pick(
            "Henüz konu takip etmiyorsun. Bir konuyu takip ettiğinde ona ulaşan yayınlar burada toplanır.|You are not following any topic yet. Papers reaching a followed topic collect here.",
          )}
        </p>
      )}
      <Preprints />
    </section>
  );
}

function Cover({ j }: { j: number }) {
  const names = useNames();
  return (
    <span
      className="g-lit-cover"
      aria-hidden
      style={{ background: journalColor(j) }}
    >
      {names.journal(j)}
    </span>
  );
}

function PaperCard({
  paper,
  cites,
  on,
  select,
}: {
  paper: Paper;
  cites: number;
  on: boolean;
  select: () => void;
}) {
  const { view: v } = useView();
  const { pick, dayShort, year } = useI18n();
  const names = useNames();
  const own = paper.a === v.lab.id;
  return (
    <button
      type="button"
      className="g-lit-paper"
      aria-pressed={on}
      onClick={select}
    >
      <Cover j={paper.j} />
      <span className="g-lit-paper-main">
        <span className="g-lit-paper-meta">
          <span className="mono">
            {dayShort(paper.t)} {year(paper.t)}
          </span>{" "}
          · {names.journal(paper.j)}
        </span>
        <b>{names.topic(paper.q)} <FictionMark q={paper.q} /></b>
        <span className={own ? "g-lit-self" : "g-lit-lab"}>
          {own ? pick("Sen|You") : names.lab(paper.a)}
        </span>
      </span>
      <span className="g-lit-paper-side">
        <EvidenceChip level={paperLevel(paper)} />
        <span className="mono">
          {pick("atıf|cited")} {cites}
          {paper.openAccess && " · " + pick("açık erişim|open access")}
        </span>
      </span>
    </button>
  );
}

/** Middle column (and, on mobile, the list under the dossiers). */
function Feed({
  selected,
  select,
}: {
  selected: string | null;
  select: (p: Paper) => void;
}) {
  const { view: v } = useView();
  const { pick, t, dayShort, year } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const [mostCited, setMostCited] = useState(false);
  const [count, setCount] = useState(PAGE);
  const feed = paperFeed(v.papers, v.lab.id, filter, mostCited);
  const tracked = trackedTopics(v);
  const unseen = tracked.reduce(
    (n, q) => n + topicDossier(v, q).unseen.length,
    0,
  );
  const chips: [Filter, string][] = [
    ["all", pick("Tümü|All")],
    ["mine", pick("Benimkiler|Mine")],
    ["rivals", pick("Rakipler|Rivals")],
    ["failed", pick("Doğrulanamayan|Not replicated")],
  ];
  return (
    <section className="g-lit-feed" aria-labelledby="g-lit-feed">
      <div className="g-lit-colhead">
        <h2 id="g-lit-feed">
          {pick("Kuruma ulaşan yayınlar|Papers that reached the institute")}
        </h2>
        <span>
          {pick(
            "Başka kurumların yayınları gecikmeyle gelir|Other institutes' papers arrive with a delay",
          )}
        </span>
      </div>
      <div
        className="g-lit-filters"
        role="group"
        aria-label={pick("Yayın süzgeci|Paper filter")}
      >
        {chips.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label} · {feed.counts[id]}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={mostCited}
          onClick={() => setMostCited(!mostCited)}
        >
          {pick("En çok atıf|Most cited")}
        </button>
      </div>
      <RealPaperTeaser />
      {filter === "failed" && (
        <p className="g-lit-note" role="status">
          {pick(
            "Başka bir kurumun daha önce bildirdiği olumlu bulguyu desteklemeyen tekrarlar. Tek bir tekrar ilk bulguyu çürütmez.|Repeats that did not support an earlier positive finding from another institute. One repeat does not disprove the finding.",
          )}
        </p>
      )}
      <div className="g-lit-list">
        {feed.list.slice(0, count).map((p) => (
          <PaperCard
            key={paperKey(p)}
            paper={p}
            cites={feed.cites(p)}
            on={selected === paperKey(p)}
            select={() => select(p)}
          />
        ))}
        {count < feed.list.length && (
          <button
            type="button"
            className="g-lit-more"
            onClick={() => setCount(count + PAGE)}
          >
            {pick("Daha fazla yayın|More papers")} · {feed.list.length - count}
          </button>
        )}
        {!v.papers.length && (
          <p className="g-lit-empty">
            {t("lit.none")} {t("lit.noneHint")}
          </p>
        )}
        {tracked.length > 0 && unseen === 0 && (
          <p className="g-lit-empty">
            {pick(
              "Takip ettiğin konularda yeni yayın yok. Son kontrol: {date}.|No new papers on your followed topics. Last checked: {date}.",
            ).replace("{date}", dayShort(v.t) + " " + year(v.t))}
          </p>
        )}
      </div>
    </section>
  );
}

/** 7.1 Konu panosu: dossiers, the feed, and the selected paper's record. */
export function TopicBoard({ small }: { small: boolean }) {
  const { view: v } = useView();
  const requested = useRouteParam("paper");
  const wide = useMedia("(min-width: 1101px)");
  const [chosen, choose] = useState<string | null>(requested);
  const [open, setOpen] = useState(!!requested);
  useEffect(() => {
    if (requested) {
      choose(requested);
      setOpen(true);
    }
  }, [requested]);
  const newest = [...v.papers].sort((a, z) => z.t - a.t)[0];
  const paper = v.papers.find((p) => paperKey(p) === chosen) ?? newest;
  const select = (p: Paper) => {
    choose(paperKey(p));
    setOpen(true);
  };
  if (small && open && paper)
    return <PaperRecord paper={paper} onBack={() => setOpen(false)} />;
  return (
    <div
      className="g-lit-board"
      data-idle={!trackedTopics(v).length || undefined}
    >
      <Topics />
      <Feed
        selected={paper && !small ? paperKey(paper) : null}
        select={select}
      />
      {!small && paper && <PaperRecord key={paperKey(paper)} paper={paper} />}
      {/* Before the first paper the right column shows what the journals expect. */}
      {wide && !paper && <JournalCovers />}
    </div>
  );
}
