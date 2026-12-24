import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { disciplines, names } from "../packages/content";
import { date } from "../packages/engine/math";
import { LANGUAGES } from "../apps/web/src/i18n";
import { realPapersPhrases } from "../apps/web/src/features/realpapers/phrases";
import {
  byDecade, formatPublished, isNew, isOut, latestDay, loadPapers, printEra, sourceUrl, type PaperRow, type PaperTexts,
} from "../apps/web/src/features/realpapers/model";

const DIR = "apps/web/src/features/realpapers/";
const read = <T,>(file: string) => JSON.parse(readFileSync(DIR + file, "utf8")) as T;
const rows = read<PaperRow[]>("papers.json");
/** First week whose Monday-style date is on or after `day`. */
const weekFrom = (day: string) => {
  let week = 0;
  while (date(week) < day) week++;
  return week;
};

describe("records of real papers", () => {
  test("have unique ids and sources, known fields and possible dates", () => {
    expect(new Set(rows.map((r) => r[0])).size).toBe(rows.length);
    expect(new Set(rows.map((r) => r[5])).size).toBe(rows.length);
    for (const [id, published, field, authors, journal, source] of rows) {
      expect(published, id).toMatch(/^\d{4}(-\d\d(-\d\d)?)?$/);
      if (published.length === 10) expect(new Date(published).toISOString().slice(0, 10), id).toBe(published);
      expect(Number(published.slice(0, 4)), id).toBeGreaterThanOrEqual(1900);
      expect(Number(published.slice(0, 4)), id).toBeLessThanOrEqual(2026);
      expect(disciplines, id).toContain(field);
      expect(names[field], id).toBeTruthy();
      expect(authors && journal, id).toBeTruthy();
      expect(source, id).toMatch(/^(10\.\d{4,9}\/\S+|PMC\d+)$/);
    }
  });

  test.each(LANGUAGES)("carry a title and a short summary in %s", (lang) => {
    const texts = read<PaperTexts>(`text/${lang}.json`);
    const english = read<PaperTexts>("text/en.json");
    expect(Object.keys(texts).sort()).toEqual(rows.map((r) => r[0]).sort());
    for (const [id, [title, summary]] of Object.entries(texts)) {
      expect(title.trim(), id).not.toBe("");
      expect(summary.length, id).toBeGreaterThan(40);
      expect(summary.length, id).toBeLessThan(330);
      if (lang !== "en") expect(summary, id).not.toBe(english[id][1]);
    }
  });

  test("keep the original title of the papers written in German", async () => {
    const papers = await loadPapers("tr");
    const relativity = papers.find((p) => p.id === "einstein-relativity")!;
    expect(relativity).toMatchObject({
      title: "Hareketli cisimlerin elektrodinamiği üzerine", original: "Zur Elektrodynamik bewegter Körper", originalLang: "de",
    });
    expect((await loadPapers("de")).find((p) => p.id === "einstein-relativity")!.title).toBe(relativity.original);
  });
});

describe("dates", () => {
  test("a paper is out only once its recorded date has passed", () => {
    const week = weekFrom("1905-06-09");
    expect(isOut("1905-06-09", week - 1)).toBe(false);
    expect(isOut("1905-06-09", week)).toBe(true);
    expect(latestDay("1906")).toBe("1906-12-31");
    expect(isOut("1906", weekFrom("1906-06-01"))).toBe(false);
    expect(isOut("1906-02", weekFrom("1906-03-01"))).toBe(true);
  });
  test("a paper stays new for one year", () => {
    const week = weekFrom("1905-06-09");
    expect([isNew("1905-06-09", week - 1), isNew("1905-06-09", week), isNew("1905-06-09", week + 60)]).toEqual([false, true, false]);
  });
  test("are shown only as exactly as they are known", () => {
    expect(formatPublished("1905-06-09", "tr-TR")).toBe("9 Haziran 1905");
    expect(formatPublished("1905-06", "tr-TR")).toBe("Haziran 1905");
    expect(formatPublished("1906", "tr-TR")).toBe("1906");
  });
});

test("papers run newest first under their decades, each in the print of its time", async () => {
  const papers = await loadPapers("en");
  const days = papers.map((p) => latestDay(p.published));
  expect(days).toEqual([...days].sort().reverse());
  expect(byDecade(papers).map(([d]) => d)).toEqual([2020, 2010, 2000, 1990, 1980, 1970, 1960, 1950, 1940, 1930, 1920, 1910, 1900]);
  expect([1945, 1946, 1989, 1990].map(printEra)).toEqual(["letterpress", "offset", "offset", "screen"]);
});

test("source links survive the odd characters of old identifiers", () => {
  const url = sourceUrl("10.1175/1520-0469(1963)020<0130:DNF>2.0.CO;2");
  expect(url).not.toMatch(/[<>;]/);
  expect(decodeURIComponent(new URL(url).pathname)).toBe("/10.1175/1520-0469(1963)020<0130:DNF>2.0.CO;2");
  expect(sourceUrl("PMC1524425")).toBe("https://pmc.ncbi.nlm.nih.gov/articles/PMC1524425/");
});

test("every phrase of the feature is translated", () => {
  const source = readFileSync(DIR + "RealPapers.tsx", "utf8");
  const english = [...source.matchAll(/pick\(\s*"[^"|]*\|([^"]*)"/g)].map((m) => m[1]);
  expect(english.length).toBeGreaterThan(15);
  for (const [lang, table] of Object.entries(realPapersPhrases))
    for (const key of [...english, "Real"]) expect(table[key], lang + ": " + key).toBeTruthy();
});
