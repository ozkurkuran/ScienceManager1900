import { useRef, useState, type ReactNode } from "react";
import { useI18n } from "../../../i18n";
import { useView } from "../../../game/client";
import { useNames } from "../../../screens/common";
import { chronology } from "../../../screens/Reports";
import { EvidenceChip } from "../../../components/ui";
import { paperLevel } from "../../../game/selectors";
import { pilot } from "../../../../../../packages/content";
import records from "../../../../../../packages/content/dossiers.json";
import { firstWeekOf, newsYear, packRows } from "./model";

type News = (typeof records.physics)[number];
type Record = (typeof chronology)[number];

const FROM = 1893;
const ROW = 24;
/** Width of a hidden future tag ("1905 · ?"), as a share of the track; matches the CSS width. */
const FUTURE_W = 0.041;
const TO = 1914;
/** Rough tag width as a share of the track (about 1350 px wide), for row packing. */
const tagWidth = (chars: number) => (chars * 6.2 + 22) / 1350;

function useNewsText() {
  const { view: v } = useView();
  const names = useNames();
  return (x: News) => {
    const q = pilot.findIndex((p) => p.key === x.topic);
    const paper = v.papers.find((p) => p.q === q);
    const format = (s: string) =>
      s
        .replaceAll("{institution}", paper ? names.lab(paper.a) : "Enstitü")
        .replaceAll(
          "{scientist}",
          paper?.a === 0 && paper.authors?.length
            ? names.person(0, paper.authors[0])
            : "araştırma ekibi",
        );
    return { q, headline: format(x.headline), body: format(x.body) };
  };
}

function Impact({ x }: { x: News }) {
  const { pick } = useI18n();
  const rows: [string, number, string][] = [
    [pick("Bilimsel|Scientific"), x.scores[0], "#1f4e79"],
    [pick("Ekonomik|Economic"), x.scores[2], "#8a5a00"],
    [pick("Toplumsal|Social"), x.scores[3], "#8a5a00"],
  ];
  return (
    <div className="g-lit-impact">
      <h4>{pick("Etki|Impact")}</h4>
      {rows.map(([label, n, color]) => (
        <div key={label} role="img" aria-label={`${label} ${n}/100`}>
          <span>{label}</span>
          <span className="g-lit-bar">
            <i style={{ ["--v" as string]: n / 100, background: color }} />
          </span>
          <b className="mono">{n}/100</b>
        </div>
      ))}
      <small>
        {pick(
          "Puanlar haberin dünyadaki etkisini karşılaştırmak içindir.|Scores compare the news item's impact on the world.",
        )}
      </small>
    </div>
  );
}

function NewsCard({ x }: { x: News }) {
  const { view: v } = useView();
  const { pick, day, year } = useI18n();
  const future = newsYear(x.id) > year(v.t);
  const names = useNames();
  const text = useNewsText()(x);
  const own =
    text.q >= 0
      ? v.papers
          .filter((p) => p.q === text.q && p.a === v.lab.id)
          .sort((a, z) => a.t - z.t)[0]
      : undefined;
  return (
    <article
      className="g-lit-news"
      aria-labelledby="g-lit-news-title"
      data-future={future || undefined}
    >
      <div>
        <small className="g-lit-kicker">
          {future
            ? pick("Gelecek haberi · Kurgu|Upcoming news · Fiction")
            : pick("Dönem haberi · Kurgu|Period news · Fiction")}{" "}
          ·{" "}
          {newsYear(x.id)} · {x.id}
        </small>
        <h3 id="g-lit-news-title">{text.headline}</h3>
        <p className="g-lit-news-title">{pick(x.title)}</p>
        <p>{text.body}</p>
        {text.q >= 0 && v.science && (
          <p className="g-lit-yours">
            {own ? (
              <>
                {pick("Senin konunla ilgili|Related to your topic")}:{" "}
                <b>{names.topic(text.q)}</b> · {pick("yayının|your paper")}{" "}
                {day(own.t)} <EvidenceChip level={paperLevel(own)} />
              </>
            ) : (
              <>
                {pick("İlgili konu|Related topic")}:{" "}
                <b>{names.topic(text.q)}</b>
              </>
            )}
          </p>
        )}
      </div>
      <Impact x={x} />
    </article>
  );
}

function SourceShelf({ record }: { record?: Record }) {
  const { pick, preferences, year } = useI18n();
  const { view: v } = useView();
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const refs = records.references;
  const matches = refs.filter((r) =>
    (r.id + " " + r.title).toLowerCase().includes(search.trim().toLowerCase()),
  );
  const known = chronology.filter(([y]) => y <= year(v.t)).length;
  return (
    <aside className="g-lit-shelf" aria-labelledby="g-lit-shelf">
      <h3 id="g-lit-shelf" className="g-lit-kicker">
        {pick("Kaynak rafı|Source shelf")}
      </h3>
      {record ? (
        <>
          <b>
            {record[0]} · {record[1]}
          </b>
          <small>
            {pick(
              "Gerçek kayıt · yılı biliniyor, gün atanmaz|Real record · year known, no day assigned",
            )}
          </small>
          <p>
            {preferences.length === "short"
              ? pick(record[2]).split(". ")[0].replace(/\.?$/, ".")
              : pick(record[2])}
          </p>
          <a href={record[3]} target="_blank" rel="noopener noreferrer">
            {pick("Kurum kaynağı|Institutional source")} ↗
          </a>
        </>
      ) : (
        <small>
          {pick(
            "Üst şeritten bir kayıt seç.|Pick a record from the upper lane.",
          )}
        </small>
      )}
      <div className="g-lit-chips">
        <span className="chip chip-warning">
          {known} {pick("tarihsel kayıt|historical records")}
        </span>
        {v.science && (
          <span className="chip chip-warning">
            {refs.length} {pick("ek kaynak bağlantısı|additional source links")}
          </span>
        )}
      </div>
      {v.science && (
        <button
          type="button"
          className="g-lit-btn"
          onClick={() => dialog.current?.showModal()}
        >
          {pick("Kaynak bağlantılarını aç|Open source links")} · {refs.length}
        </button>
      )}
      <dialog
        ref={dialog}
        className="g-lit-drawer"
        aria-labelledby="g-lit-drawer-title"
      >
        <header>
          <h3 id="g-lit-drawer-title">
            {pick("Ek kaynak bağlantıları|Additional source links")} ·{" "}
            {refs.length}
          </h3>
          <button
            type="button"
            className="g-lit-btn"
            autoFocus
            onClick={() => dialog.current?.close()}
          >
            {pick("Kapat|Close")}
          </button>
        </header>
        <p>
          {pick(
            "İlgili kaynak, aynı konuyu ele alan farklı bir eser olabilir. Arşivdeki özgün atfı değiştirmez.|A related link may refer to a different work on the subject. The original citation is preserved.",
          )}
        </p>
        <label>
          {pick("Kaynak kodu veya başlık|Source code or title")}{" "}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <p role="status">
          {matches.length} / {refs.length}
        </p>
        <ul>
          {matches.map((r) => (
            <li key={r.id}>
              <small className="mono">{r.id}</small>
              <span>{r.title}</span>
              <a href={r.url} target="_blank" rel="noopener noreferrer">
                {r.related
                  ? pick("İlgili kaynak|Related source")
                  : pick("Kaynak kaydı|Source record")}{" "}
                · {new URL(r.url).hostname}
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </aside>
  );
}

function useEra() {
  const { view: v } = useView();
  const { year, preferences } = useI18n();
  const now = year(v.t);
  const past = chronology.filter(([y]) => y <= now).sort((a, z) => a[0] - z[0]);
  const news = v.science
    ? [...records.physics].sort((a, z) => newsYear(a.id) - newsYear(z.id))
    : [];
  const seen = news.filter((x) => newsYear(x.id) <= now);
  /** Settings › "Show upcoming period news" opens future items too. */
  const reveal = preferences.futureNews === true;
  return { now, past, news, seen, reveal, open: reveal ? news : seen };
}

/** Lower-lane rows that fit under the axis (160 px lane, 24 px rows). */
const LOWER_ROWS = 6;

function Track({
  pickNews,
  pickRecord,
  news: chosen,
  record: chosenRecord,
}: {
  pickNews: (x: News) => void;
  pickRecord: (r: Record) => void;
  news?: News;
  record?: Record;
}) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const { now, past, news, reveal } = useEra();
  const to = Math.max(TO, now);
  // One spare year on the right keeps the last tags and labels inside the track.
  const pos = (y: number) => (y - FROM) / (to + 1 - FROM);
  const today = pos(now + (v.t - firstWeekOf(now)) / 52);
  const shortTitle = (x: News) => pick(x.title).split(/ ve | and |:/)[0];
  const upper = past.map((r) => ({
    x: pos(r[0]),
    w: tagWidth(String(r[0]).length + r[1].length + 3),
  }));
  const upperRows = packRows(upper, 0.004);
  const lane = (titled: boolean) =>
    news.map((x) => {
      const y = newsYear(x.id);
      const w =
        y <= now || titled
          ? tagWidth(Math.min(42, shortTitle(x).length + 7))
          : FUTURE_W;
      // Keep long tags near the right end inside the track.
      return { x: Math.min(pos(y), Math.max(0, 1 - w)), w };
    });
  // Revealed future titles are written out; when they need more rows than the
  // lane holds, the lane scrolls on its own and the page stays still.
  const titled = reveal;
  const lower = lane(titled);
  const lowerRows = packRows(lower, 0.001);
  const overflow = Math.max(0, ...lowerRows) >= LOWER_ROWS;
  const years = Array.from({ length: to - FROM + 1 }, (_, i) => FROM + i);
  return (
    <div className="g-lit-track" style={{ ["--t" as string]: today }}>
      <div className="g-lit-future" aria-hidden />
      <h3 className="g-lit-lane-title g-lit-upper-title">
        {pick(
          "Gerçek bilim tarihi · kaynaklı|Real history of science · sourced",
        )}
      </h3>
      <p className="g-lit-now">
        <b>
          {pick("bugün|today")} · {day(v.t)}
        </b>
        <small>
          {pick(
            "sağ taraf henüz yaşanmadı|the right side has not happened yet",
          )}
        </small>
      </p>
      <div className="g-lit-lane g-lit-upper">
        {past.map((r, i) => (
          <button
            key={r[1]}
            type="button"
            className="g-lit-tag g-lit-real"
            data-entry={r[0] + " · " + r[1]}
            aria-pressed={chosenRecord === r}
            style={{ ["--x" as string]: upper[i].x, top: upperRows[i] * ROW }}
            onClick={() => pickRecord(r)}
          >
            {r[0]} · {r[1]}
          </button>
        ))}
      </div>
      <div className="g-lit-axis" aria-hidden>
        {years.map((y) => (
          <span key={y} style={{ ["--x" as string]: pos(y) }}>
            {y}
          </span>
        ))}
      </div>
      <div
        className="g-lit-lane g-lit-lower"
        data-scroll={overflow || undefined}
      >
        {news.map((x, i) => {
          const y = newsYear(x.id);
          const future = y > now;
          return (
            <button
              key={x.id}
              type="button"
              className="g-lit-tag"
              data-news={1}
              data-future={future || undefined}
              data-open={(future && reveal) || undefined}
              data-titled={(future && titled) || undefined}
              disabled={future && !reveal}
              aria-pressed={chosen === x}
              aria-label={
                future
                  ? y +
                    " · " +
                    (reveal ? pick(x.title) + " · " : "") +
                    pick("henüz yaşanmadı|not happened yet")
                  : undefined
              }
              title={future && reveal ? pick(x.title) : undefined}
              style={{ ["--x" as string]: lower[i].x, top: lowerRows[i] * ROW }}
              onClick={() => pickNews(x)}
            >
              {future && !titled ? y + " · ?" : y + " · " + shortTitle(x)}
            </button>
          );
        })}
      </div>
      {v.science && (
        <h3 className="g-lit-lane-title g-lit-lower-title">
          {pick("Dönem haberleri · kurgu|Period news · fiction")} ·{" "}
          {news.length}
        </h3>
      )}
    </div>
  );
}

function VerticalTrack({
  pickNews,
  news: chosen,
}: {
  pickNews: (x: News) => void;
  news?: News;
}) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const { now, past, news, reveal } = useEra();
  type Row = { year: number; key: string; node: ReactNode; future: boolean };
  const rows: Row[] = [
    ...past.map((r) => ({
      year: r[0],
      key: r[1],
      future: false,
      node: (
        <div className="g-lit-vcard g-lit-real" data-entry={r[0] + " · " + r[1]}>
          <b>{r[1]}</b>
          <small>{pick("gerçek kayıt|real record")}</small>
        </div>
      ),
    })),
    ...news
      .filter((x) => newsYear(x.id) <= now)
      .map((x) => ({
        year: newsYear(x.id),
        key: x.id,
        future: false,
        node: (
          <button
            type="button"
            className="g-lit-vcard g-lit-gold"
            data-news={1}
            aria-pressed={chosen === x}
            onClick={() => pickNews(x)}
          >
            <b>{pick(x.title)}</b>
            <small>{pick("dönem haberi · kurgu|period news · fiction")}</small>
          </button>
        ),
      })),
  ].sort((a, z) => a.year - z.year);
  const upcoming = news.filter((x) => newsYear(x.id) > now);
  const futureYears = reveal
    ? []
    : [...new Set(upcoming.map((x) => newsYear(x.id)))];
  return (
    <ol className="g-lit-vertical">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="mono">{r.year}</span>
          {r.node}
        </li>
      ))}
      <li className="g-lit-vtoday">
        <i aria-hidden />
        <b>
          {pick("bugün|today")} · {day(v.t)}
        </b>
      </li>
      {reveal &&
        upcoming.map((x) => (
          <li key={x.id} data-future>
            <span className="mono">{newsYear(x.id)}</span>
            <button
              type="button"
              className="g-lit-vcard"
              data-news={1}
              data-open
              aria-pressed={chosen === x}
              onClick={() => pickNews(x)}
            >
              <b>{pick(x.title)}</b>
              <small>
                {pick("henüz yaşanmadı|not happened yet")} ·{" "}
                {pick("kurgu|fiction")}
              </small>
            </button>
          </li>
        ))}
      {futureYears.map((y) => {
        const n = news.filter((x) => newsYear(x.id) === y).length;
        return (
          <li key={y} data-future>
            <span className="mono">{y}</span>
            <div className="g-lit-vcard" data-news={n}>
              <b>{Array(n).fill("?").join(" · ")}</b>
              <small>{pick("henüz yaşanmadı|not happened yet")}</small>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** 7.3 Dönem ve tarih: sourced history above, fictional period news below. */
export function EraTimeline({ small }: { small: boolean }) {
  const { past, seen, open } = useEra();
  const [news, setNews] = useState<News | undefined>(seen.at(-1));
  const [record, setRecord] = useState<Record | undefined>(past.at(-1));
  const valid = news && open.includes(news) ? news : seen.at(-1);
  return (
    <div className="g-lit-era">
      {small ? (
        <VerticalTrack pickNews={setNews} news={valid} />
      ) : (
        <Track
          pickNews={setNews}
          pickRecord={setRecord}
          news={valid}
          record={record}
        />
      )}
      <div className="g-lit-era-bottom">
        {valid && <NewsCard x={valid} />}
        {!small && <SourceShelf record={record} />}
      </div>
      {small && <SourceShelf record={record} />}
    </div>
  );
}
