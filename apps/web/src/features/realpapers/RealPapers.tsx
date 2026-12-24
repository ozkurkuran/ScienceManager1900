import "./realpapers.css";
import { useEffect, useRef, useState } from "react";
import { names as fieldNames } from "../../../../../packages/content";
import { Card } from "../../components/ui";
import { useView } from "../../game/client";
import { useShown } from "../../game/useShown";
import { LANGUAGE_META, useI18n } from "../../i18n";
import { setRouteParam, useRouteParam } from "../../router";
import {
  byDecade, formatPublished, isNew, printEra, sourceUrl, yearOf, type RealPaper,
} from "./model";
import { useRealPapers } from "./useRealPapers";

const TEXT_PAGE = 12;

function usePublished() {
  const { lang } = useI18n();
  return (p: RealPaper) => formatPublished(p.published, LANGUAGE_META[lang].locale);
}

function Status({ failed, retry, empty }: { failed: boolean; retry: () => void; empty: boolean }) {
  const { pick } = useI18n();
  if (failed)
    return (
      <p className="rp-status" role="alert">
        {pick("Makaleler yüklenemedi.|The papers could not be loaded.")}{" "}
        <button type="button" className="btn" onClick={retry}>
          {pick("Yeniden dene|Try again")}
        </button>
      </p>
    );
  return (
    <p className="rp-status" role="status">
      {empty
        ? pick("Henüz bir makale çıkmadı. İlki 1900 yılının sonunda gelecek.|No paper is out yet. The first one arrives at the end of 1900.")
        : pick("Makaleler yükleniyor…|Loading papers…")}
    </p>
  );
}

function OriginalTitle({ p }: { p: RealPaper }) {
  const { pick } = useI18n();
  if (p.original === p.title) return null;
  return (
    <p className="rp-original">
      <span>{pick("Özgün başlık|Original title")}</span> <cite lang={p.originalLang}>{p.original}</cite>
    </p>
  );
}

function SourceLink({ p }: { p: RealPaper }) {
  const { pick } = useI18n();
  return (
    <a href={sourceUrl(p.source)} target="_blank" rel="noopener noreferrer">
      {pick("Makalenin kaydını aç|Open the paper’s record")} ↗
    </a>
  );
}

/** The opened paper, set like a journal page of its time. */
function JournalPage({
  p, older, newer, open, back,
}: {
  p: RealPaper;
  older?: RealPaper;
  newer?: RealPaper;
  open: (p: RealPaper) => void;
  back?: () => void;
}) {
  const { pick } = useI18n();
  const published = usePublished();
  return (
    <article className="rp-page" data-era={printEra(yearOf(p))} aria-labelledby="rp-title">
      {back && (
        <button type="button" className="g-lit-btn rp-back" onClick={back}>
          ‹ {pick("Yayınlara dön|Back to papers")}
        </button>
      )}
      <header className="rp-masthead">
        <span className="rp-journal">{p.journal}</span>
        <span className="rp-dateline">
          <time dateTime={p.published}>{published(p)}</time>
          <span>{pick(fieldNames[p.field])}</span>
        </span>
      </header>
      <div className="rp-body" key={p.id}>
        <h2 id="rp-title">{p.title}</h2>
        <p className="rp-authors">{p.authors}</p>
        <OriginalTitle p={p} />
        <p className="rp-summary">{p.summary}</p>
      </div>
      <footer className="rp-foot">
        <p>
          {pick(
            "Gerçek makale. Özet, bugünün bilgisiyle bu oyun için yazıldı.|A real paper. The summary was written for this game with today’s knowledge.",
          )}{" "}
          <SourceLink p={p} />
        </p>
        <nav aria-label={pick("Makaleler arasında gezin|Browse papers")}>
          <button type="button" className="g-lit-btn" disabled={!older} onClick={() => older && open(older)}>
            ‹ {pick("Önceki makale|Earlier paper")}
          </button>
          <button type="button" className="g-lit-btn" disabled={!newer} onClick={() => newer && open(newer)}>
            {pick("Sonraki makale|Later paper")} ›
          </button>
        </nav>
      </footer>
    </article>
  );
}

function Shelf({
  papers, chosen, open,
}: {
  papers: RealPaper[];
  chosen?: string;
  open: (p: RealPaper) => void;
}) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const list = useRef<HTMLDivElement>(null);
  const [field, setField] = useState("");
  const fields = [...new Set(papers.map((p) => p.field))].sort((a, z) =>
    pick(fieldNames[a]).localeCompare(pick(fieldNames[z])),
  );
  const shown = field ? papers.filter((p) => p.field === field) : papers;
  const decades = byDecade(shown);
  // Keeps the opened paper in sight without moving the page itself.
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box || !row || box.scrollHeight <= box.clientHeight) return;
    const top = row.offsetTop - box.offsetTop;
    if (top < box.scrollTop + 40 || top + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = top - box.clientHeight / 3;
  }, [chosen]);
  function jump(decade: number) {
    const box = list.current;
    const head = box?.querySelector<HTMLElement>(`[data-decade="${decade}"]`);
    if (!box || !head) return;
    if (box.scrollHeight > box.clientHeight) box.scrollTop = head.offsetTop - box.offsetTop;
    else head.scrollIntoView({ block: "start" });
  }
  return (
    <section className="rp-shelf" aria-labelledby="rp-shelf">
      <div className="g-lit-colhead">
        <h2 id="rp-shelf">{pick("Tarihten makaleler|Papers from history")}</h2>
        <span>
          {pick("Gerçek tarihlerinde yayımlanır|Published on their real dates")} · {papers.length}
        </span>
      </div>
      <div className="rp-tools">
        <label>
          <span className="sr-only">{pick("Bilim dalı|Branch of science")}</span>
          <select value={field} onChange={(e) => setField(e.target.value)}>
            <option value="">{pick("Bütün dallar|All branches")}</option>
            {fields.map((f) => (
              <option key={f} value={f}>
                {pick(fieldNames[f])}
              </option>
            ))}
          </select>
        </label>
        {decades.length > 1 && (
          <div className="rp-decades" role="group" aria-label={pick("On yıla git|Go to decade")}>
            {decades.map(([d]) => (
              <button key={d} type="button" onClick={() => jump(d)}>
                {d}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="rp-list" ref={list}>
        {decades.map(([d, rows]) => (
          <section key={d} data-decade={d} aria-label={String(d)}>
            <h3>{d}–{d + 9}</h3>
            {rows.map((p) => (
              <button
                key={p.id}
                type="button"
                className="rp-row"
                data-paper={p.id}
                aria-pressed={chosen === p.id}
                onClick={() => open(p)}
              >
                <span className="rp-year">{yearOf(p)}</span>
                <span className="rp-row-main">
                  <b>{p.title}</b>
                  <small>{p.authors}</small>
                </span>
                {isNew(p.published, v.t) && <span className="rp-new">{pick("Yeni|New")}</span>}
              </button>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}

/** Grafik: the shelf of real papers beside the opened page. */
export function RealPapers({ small }: { small: boolean }) {
  const { papers, failed, retry } = useRealPapers();
  const requested = useRouteParam("real");
  if (!papers?.length)
    return (
      <div className="rp-empty">
        <Status failed={failed} retry={retry} empty={!!papers} />
      </div>
    );
  const asked = papers.findIndex((p) => p.id === requested);
  const at = Math.max(0, asked);
  const paper = papers[at];
  const open = (p: RealPaper) => setRouteParam("real", p.id);
  const page = (
    <JournalPage
      p={paper}
      older={papers[at + 1]}
      newer={papers[at - 1]}
      open={open}
      back={small ? () => setRouteParam("real", null) : undefined}
    />
  );
  if (small && asked >= 0) return page;
  return (
    <div className="rp-room">
      <Shelf papers={papers} chosen={small ? undefined : paper.id} open={open} />
      {!small && page}
    </div>
  );
}

/** One line above the feed: the latest real paper, on its way to the shelf. */
export function RealPaperTeaser() {
  const { papers } = useRealPapers();
  const { pick } = useI18n();
  const published = usePublished();
  const p = papers?.[0];
  if (!p) return null;
  return (
    <button type="button" className="rp-teaser" onClick={() => setRouteParam("real", p.id)}>
      <span className="rp-year">{yearOf(p)}</span>
      <span className="rp-row-main">
        <small>
          {pick("Tarihten · gerçek makale|From history · real paper")} · {published(p)}
        </small>
        <b>{p.title}</b>
        <small>{p.authors}</small>
      </span>
      <span aria-hidden>›</span>
    </button>
  );
}

/** Metin: the same papers as a plain, folded list. */
export function RealPapersCard() {
  const { papers, failed, retry } = useRealPapers();
  const { pick } = useI18n();
  const published = usePublished();
  const [count, more] = useShown("real-papers", TEXT_PAGE);
  return (
    <Card title={pick("Tarihten makaleler|Papers from history") + (papers?.length ? " · " + papers.length : "")}>
      {!papers?.length ? (
        <Status failed={failed} retry={retry} empty={!!papers} />
      ) : (
        <>
          <p className="hint">
            {pick(
              "Gerçek makaleler, gerçek yayın tarihlerinde burada belirir. Özetler bugünün bilgisiyle yazıldı.|Real papers appear here on their real publication dates. The summaries were written with today’s knowledge.",
            )}
          </p>
          {papers.slice(0, count).map((p) => (
            <details className="profile" key={p.id}>
              <summary>
                {yearOf(p)} · {p.title}
              </summary>
              <p>
                {p.authors} · <cite>{p.journal}</cite> · {published(p)} · {pick(fieldNames[p.field])}
              </p>
              <OriginalTitle p={p} />
              <p>{p.summary}</p>
              <SourceLink p={p} />
            </details>
          ))}
          {count < papers.length && (
            <button type="button" className="btn" onClick={more}>
              {pick("Daha fazla yayın|More papers")} · {papers.length - count}
            </button>
          )}
        </>
      )}
    </Card>
  );
}
