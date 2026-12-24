import { references } from "../../../../packages/content/dossiers.json";
import { useRef, useState, useMemo } from "react";
import { names, pilot } from "../../../../packages/content";
import { useI18n } from "../i18n";
import "./ArchiveIndex.css";

const links = new Map(references.map(r => [r.id, r]));

type Entry = {
  id: string;
  code: string;
  kind: string;
  period: string;
  title: string;
  detail: string[];
  topic: string;
  refs: string[];
};
type Catalog = { records: Entry[]; sources: Record<string, string> };
const kinds: Record<string, string> = {
  topic: "Kariyer konusuna bağlı|Linked to a career topic",

  precursor: "1900 öncesi|Before 1900",
  direct: "Oyun verisinde kayıtlı|In game data",
  derived: "Model girdileri|Model inputs",
  summary: "Yalnızca dizinde|Index only",
  physics: "Fizik ekleri|Physics supplements",
  scenario: "Gelecek senaryoları · kurgu|Future scenarios · fiction",
  source: "Kaynakça|Bibliography",
};
const categories: Record<string, string> = {
  SCI: "Bilim insanları|Scientists",
  UNI: "Kurumlar|Institutions",
  AWD: "Ödüller|Awards",
  JRN: "Dergiler|Journals",
  EQU: "Cihazlar|Instruments",
  COM: "Şirketler|Companies",
  ACC: "Kazalar|Accidents",
  EDU: "Eğitim|Education",
  ETH: "Etik|Ethics",
  FUN: "Fonlar|Funding",
  INF: "İletişim|Communication",
  SOC: "Toplum|Society",
  FAIL: "Çürütülen kuramlar|Refuted theories",
  PAT: "Patentler|Patents",
  ECO: "Ekonomi|Economy",
  POL: "Siyaset|Politics",
  ...names,
};
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i");
const topics = new Map(pilot.map((t) => [t.key, t.topic]));
const size = 20;

function Search({ data }: { data: Catalog }) {
  const { pick } = useI18n();
  const [query, setQuery] = useState(""),
    [kind, setKind] = useState(""),
    [code, setCode] = useState(""),
    [limit, setLimit] = useState(size);
  const index = useMemo(() => {
    const sources: Entry[] = Object.entries(data.sources).map(
      ([id, title]) => ({
        id,
        title,
        code: id.split("-")[0],
        kind: "source",
        period: "",
        topic: "",
        detail: [],
        refs: [],
      }),
    );
    return [...data.records, ...sources].map((r) => ({
      r,
      text: normalize(
        [
          r.id,
          r.period,
          r.title,
          ...r.detail,
          topics.get(r.topic),
          ...r.refs.map((k) => data.sources[k]),
        ].join(" "),
      ),
    }));
  }, [data]);
  const terms = normalize(query).trim().split(/\s+/);
  const results = index.filter(
    ({ r, text }) =>
      (kind ? r.kind === kind : r.kind !== "source") &&
      (!code || r.code === code) &&
      terms.every((t) => text.includes(t)),
  );
  return (
    <>
      <p>
        {pick(
          "Tüm dönemler dahildir. Türkçe arşiv kayıtları ilerideki keşifleri açıklayabilir. Kaynaklar bağımsız olarak doğrulanmadı.|Includes all periods. Turkish archive records may reveal later discoveries. Sources have not been independently verified.",
        )}
      </p>
      <div className="archive-controls">
        <label>
          {pick("Dizinde ara|Search index")}
          <input
            type="search"
            placeholder={pick("Ad, yayın veya kimlik|Name, publication or ID")}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(size);
            }}
          />
        </label>
        <label>
          {pick("Alan|Category")}
          <select
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setLimit(size);
            }}
          >
            <option value="">{pick("Tüm alanlar|All categories")}</option>
            {Object.entries(categories).map(([id, label]) => (
              <option key={id} value={id}>
                {pick(label)} · {id}
              </option>
            ))}
          </select>
        </label>
        <label>
          {pick("Kayıt türü|Record type")}
          <select
            value={kind}
            onChange={(e) => {
              setKind(e.target.value);
              setLimit(size);
            }}
          >
            <option value="">{pick("Tüm kayıtlar|All entries")}</option>
            {Object.entries(kinds).map(([id, label]) => (
              <option key={id} value={id}>
                {pick(label)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status">
        {results.length} {pick("sonuç|results")}
      </p>
      {results.slice(0, limit).map(({ r }) => (
        <details key={r.id}>
          <summary>
            {r.title || r.id}
            <small>
              {r.id} · {pick(kinds[r.kind])} {r.period}
            </small>
          </summary>
          {r.topic && (
            <p>
              <strong>{pick("Kariyer konusu|Career topic")}</strong> ·{" "}
              {pick(topics.get(r.topic) ?? r.topic)} ({r.topic})
            </p>
          )}
          {r.detail.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
          {r.kind === "source" && (
            <p>
              {data.records
                .filter((a) => a.refs.includes(r.id))
                .map((a) => a.id)
                .join(", ") ||
                pick(
                  "Doğrudan ana kayıt bağlantısı yok|No direct main entry link",
                )}
            </p>
          )}
          {r.refs.map((k) => (
            <p key={k}>
              <small>{k}</small>
              {links.get(k)?.title ?? data.sources[k]}{" "}
              {links.has(k) && <a href={links.get(k)!.url} target="_blank" rel="noopener noreferrer">
                {links.get(k)!.related ? pick("İlgili okuma|Related reading") : pick("Kaynağı aç|Open source")}
              </a>}
            </p>
          ))}
        </details>
      ))}
      {results.length > limit && (
        <button type="button" onClick={() => setLimit(limit + size)}>
          {pick("Daha fazla göster|Show more")}
        </button>
      )}
    </>
  );
}

export function ArchiveIndex() {
  const { pick } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Catalog>(),
    [error, setError] = useState(false),
    [open, setOpen] = useState(false);
  const title = pick("Araştırma dizini|Research index");
  function show() {
    setOpen(true);
    ref.current?.showModal();
    setError(false);
    if (!data)
      void import("../../../../packages/content/archive-index.json")
        .then((m) => setData(m.default))
        .catch(() => setError(true));
  }
  return (
    <>
      <button type="button" className="btn g-lit-btn" onClick={show}>
        {title}
      </button>
      <dialog
        className="archive-index"
        ref={ref}
        aria-label={title}
        onClose={() => setOpen(false)}
      >
        <header>
          <strong>{title}</strong>
          <button type="button" onClick={() => ref.current?.close()}>
            {pick("Kapat|Close")}
          </button>
        </header>
        {open &&
          (data ? (
            <Search data={data} />
          ) : (
            <p role="status">
              {error
                ? pick(
                    "Dizin yüklenemedi. Kapatıp yeniden açın.|Could not load the index. Close and reopen it.",
                  )
                : pick("Yükleniyor…|Loading…")}
            </p>
          ))}
      </dialog>
    </>
  );
}
