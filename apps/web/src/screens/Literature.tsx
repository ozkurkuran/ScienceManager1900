import { useMemo } from "react";
import { demo } from "../../../../packages/content";
import { useInterface } from "../components/Interface";
import { WIDE_QUERY } from "../components/ResearchSide";
import { Card, EmptyState, EvidenceChip, PageHeader } from "../components/ui";
import { citationIndex, paperKey } from "../game/citationIndex";
import { useView } from "../game/client";
import { paperLevel, reviewTime } from "../game/selectors";
import { useShown } from "../game/useShown";
import { useI18n } from "../i18n";
import { setRouteParam, useRouteParam } from "../router";
import { useMedia } from "../settings";
import { RealPapersCard } from "../features/realpapers/RealPapers";
import { LiteratureDesk } from "../ui/grafik/literature/LiteratureDesk";
import type { View } from "../../../../packages/engine";
import { useNames } from "./common";
import { PhysicsArchive, SourceUpdates } from "./Council";
import { WatchList } from "./Programs";
import { Chronicle, Report } from "./Reports";
import {
  CitationTrail,
  orderPapers,
  PaperActions,
  PaperOrderButtons,
  PaperTable,
  usePaperOrder,
  type PaperOrder,
} from "./ScienceWorld";
import { FictionMark } from "../features/chapters/FictionMark";
import "../styles/wide.css";

type Paper = View["papers"][number];
type Index = ReturnType<typeof citationIndex>;

const LIST_PAGE = 20;
/** Table rows carry the whole record, so a page of the table holds fewer papers. */
const TABLE_PAGE = 8;

export function Literature() {
  const { mode } = useInterface();
  return mode === "graphic" ? <LiteratureDesk /> : <LiteratureText />;
}

function Preprints() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const labels = useNames();
  if (!v.lab.preprints?.length) return null;
  return (
    <Card title={pick("Ön baskılarım|My preprints")}>
      <p>
        {pick(
          "Ön baskılar hakemli yayın ve atıf toplamına girmez.|Preprints are excluded from peer-reviewed publication and citation totals.",
        )}
      </p>
      {v.lab.preprints.map((q) => (
        <p key={q}>
          {labels.topic(q)} ·{" "}
          {v.papers.some((p) => p.q === q && p.a === v.lab.id)
            ? pick("Makaleye dönüştü|Published")
            : pick("Hakemli yayın yok|No peer-reviewed paper")}
        </p>
      ))}
    </Card>
  );
}

function Journals({ papers }: { papers: Paper[] }) {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const labels = useNames();
  return (
    <Card title={pick("Dergi rehberi · Simülasyon|Journal guide · Simulation")}>
      {demo.journals.map((name, j) => {
        const list = papers.filter((p) => p.j === j);
        return (
          <details className="profile" key={name}>
            <summary>
              {name} · {t("common.weeks", { n: reviewTime(v, j) })} ·{" "}
              {list.length} {pick("yayın|papers")}
            </summary>
            <p>
              {pick(
                [
                  "En kısa değerlendirme süresi. Konunun temel ölçüm hedefini kullanır.|Fastest review. Uses the base reading target for the topic.",
                  "Temel hedefe bir ölçüm ekler. Kabul edilen makale kuruma iki itibar puanı getirir.|Requires one extra reading. An accepted paper earns two reputation points.",
                  "İki ek ölçüm ve güçlü kanıt arar. Kabul edilen makale kuruma üç itibar puanı getirir.|Seeks two extra readings and strong evidence. An accepted paper earns three reputation points.",
                ][j],
              )}
            </p>
            {list.length > 0 && (
              <>
                <b>{pick("Son sayıdan|Latest paper")}</b>
                <p>
                  {labels.topic(list[0].q)} · {labels.lab(list[0].a)}
                </p>
              </>
            )}
          </details>
        );
      })}
    </Card>
  );
}

function RecordCard({ paper, index }: { paper: Paper; index?: Index }) {
  const { pick } = useI18n();
  return (
    <Card
      title={
        pick("Seçili yayın künyesi|Selected publication record") +
        " · #" +
        paperKey(paper)
      }
    >
      <Report paper={paper} />
      {index && <CitationTrail paper={paper} index={index} />}
      <PaperActions paper={paper} />
    </Card>
  );
}

/** Left column of the wide layout: one line per paper; the record opens beside it. */
function PaperList({
  papers,
  order,
  total,
  chosen,
}: {
  papers: Paper[];
  order: PaperOrder;
  total: (p: Paper) => number;
  chosen?: string;
}) {
  const { t, day, pick } = useI18n();
  const names = useNames();
  const [count, more] = useShown("literature", LIST_PAGE);
  return (
    <Card title={t("pub.index")}>
      <PaperOrderButtons order={order} found={papers.length} />
      <div className="record-list wide-papers">
        {papers.slice(0, count).map((p) => {
          const key = paperKey(p);
          return (
            <button
              key={key}
              type="button"
              className="record-row"
              aria-pressed={chosen === key}
              onClick={() => setRouteParam("paper", key)}
            >
              <span>
                <strong>{names.topic(p.q)} <FictionMark q={p.q} /></strong>
                <small>
                  {day(p.t)} · {names.journal(p.j)} · {names.lab(p.a)} ·{" "}
                  {t("pub.citations")} {total(p)}
                </small>
              </span>
              <EvidenceChip level={paperLevel(p)} />
            </button>
          );
        })}
      </div>
      {count < papers.length && (
        <button type="button" className="btn" onClick={more}>
          {pick("Daha fazla yayın|More papers")} · {papers.length - count}
        </button>
      )}
    </Card>
  );
}

function LiteratureText() {
  const { view: v } = useView();
  const { t } = useI18n();
  const wide = useMedia(WIDE_QUERY);
  const folded = useMedia("(max-width: 850px)");
  const requested = useRouteParam("paper");
  const order = usePaperOrder();
  const papers = useMemo(
    () => [...v.papers].sort((a, z) => z.t - a.t),
    [v.papers],
  );
  const index = useMemo(() => citationIndex(v.papers), [v.papers]);
  const focused = requested
    ? papers.find((p) => paperKey(p) === requested)
    : undefined;
  const header = (
    <PageHeader
      label={t("nav.world")}
      title={t("nav.literature")}
      purpose={t("lit.purpose")}
    />
  );
  const archives = v.science && (
    <>
      <PhysicsArchive />
      <SourceUpdates />
    </>
  );
  const empty = (
    <Card>
      <EmptyState title={t("lit.none")}>{t("lit.noneHint")}</EmptyState>
    </Card>
  );
  if (!wide)
    return (
      <>
        {header}
        {focused && <RecordCard paper={focused} />}
        <WatchList />
        {archives}
        <Preprints />
        <RealPapersCard />
        <Chronicle />
        <Journals papers={papers} />
        {papers.length ? (
          <Card>
            <PaperTable papers={papers} order={order} page={folded ? LIST_PAGE : TABLE_PAGE} />
          </Card>
        ) : (
          empty
        )}
      </>
    );
  const { ordered, total } = orderPapers(papers, index, order);
  const paper = focused ?? ordered[0] ?? papers[0];
  return (
    <>
      {header}
      <div className="wide-split">
        <div className="stack">
          <WatchList />
          {paper ? (
            <PaperList
              papers={ordered}
              order={order}
              total={total}
              chosen={paperKey(paper)}
            />
          ) : (
            empty
          )}
          <Preprints />
          <RealPapersCard />
        <Chronicle />
          {paper && <Journals papers={papers} />}
          {archives}
        </div>
        <aside className="wide-side" key={paper && paperKey(paper)}>
          {paper ? (
            <RecordCard paper={paper} index={index} />
          ) : (
            <Journals papers={papers} />
          )}
        </aside>
      </div>
    </>
  );
}
