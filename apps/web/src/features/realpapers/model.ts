import { date } from "../../../../../packages/engine/math";
import type { Lang } from "../../i18n";

/** One row of papers.json: id, publication date, field, authors, journal, source, original title. */
export type PaperRow = [string, string, string, string, string, string, string?];
export type PaperTexts = Record<string, [title: string, summary: string]>;

export type RealPaper = {
  id: string;
  /** "1905-06-09", "1905-06" or "1905": only as exact as the record. */
  published: string;
  field: string;
  authors: string;
  journal: string;
  source: string;
  title: string;
  summary: string;
  original: string;
  originalLang: "de" | "en";
};

/** How the page is typeset: letterpress, offset print or screen. */
export type PrintEra = "letterpress" | "offset" | "screen";
const OFFSET_FROM = 1946;
const SCREEN_FROM = 1990;
/** A paper counts as new for one year of the career. */
const NEW_WEEKS = 52;

export const yearOf = (p: Pick<RealPaper, "published">) => Number(p.published.slice(0, 4));

export const printEra = (year: number): PrintEra =>
  year >= SCREEN_FROM ? "screen" : year >= OFFSET_FROM ? "offset" : "letterpress";

/** Last day the recorded date can mean, so a paper never shows up before it was in print. */
export const latestDay = (published: string) =>
  published.length === 4 ? published + "-12-31" : published.length === 7 ? published + "-31" : published;

export const isOut = (published: string, week: number) => latestDay(published) <= date(week);

export const isNew = (published: string, week: number) =>
  isOut(published, week) && !isOut(published, week - NEW_WEEKS);

export const sourceUrl = (source: string) =>
  source.startsWith("PMC")
    ? `https://pmc.ncbi.nlm.nih.gov/articles/${source}/`
    : "https://doi.org/" + encodeURI(source).replace(/[<>;()]/g, encodeURIComponent);

/** Joins the records with one language; newest first, as in a reading room. */
export function buildPapers(rows: PaperRow[], texts: PaperTexts, english: PaperTexts): RealPaper[] {
  return rows
    .map(([id, published, field, authors, journal, source, original]): RealPaper => {
      const [title, summary] = texts[id] ?? english[id];
      return {
        id, published, field, authors, journal, source, title, summary,
        original: original ?? english[id][0],
        originalLang: original ? "de" : "en",
      };
    })
    .sort((a, z) => latestDay(z.published).localeCompare(latestDay(a.published)));
}

export const decadeOf = (p: Pick<RealPaper, "published">) => Math.floor(yearOf(p) / 10) * 10;

/** Consecutive papers under one decade heading. */
export function byDecade(papers: RealPaper[]): [decade: number, papers: RealPaper[]][] {
  return [...new Set(papers.map(decadeOf))].map((d) => [d, papers.filter((p) => decadeOf(p) === d)]);
}

export function formatPublished(published: string, locale: string): string {
  if (published.length === 4) return published;
  const day = published.length === 10;
  return new Date((day ? published : published + "-01") + "T00:00:00Z").toLocaleDateString(locale, {
    day: day ? "numeric" : undefined, month: "long", year: "numeric", timeZone: "UTC",
  });
}

const TEXTS: Record<Lang, () => Promise<{ default: unknown }>> = {
  tr: () => import("./text/tr.json"),
  en: () => import("./text/en.json"),
  de: () => import("./text/de.json"),
  fr: () => import("./text/fr.json"),
  es: () => import("./text/es.json"),
  nl: () => import("./text/nl.json"),
  it: () => import("./text/it.json"),
};

/** The records load only when a literature page opens. */
export async function loadPapers(lang: Lang): Promise<RealPaper[]> {
  const [rows, texts, english] = await Promise.all([import("./papers.json"), TEXTS[lang](), TEXTS.en()]);
  return buildPapers(
    rows.default as unknown as PaperRow[],
    texts.default as PaperTexts,
    english.default as PaperTexts,
  );
}
