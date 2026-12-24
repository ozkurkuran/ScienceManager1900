import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { chapterGoals, chapterYears } from "../packages/engine";
import { chaptersLabels, chaptersPhrases } from "../apps/web/src/features/chapters/text";
import { CHAPTERS, GOALS, HEADS, WORDS } from "../apps/web/src/features/chapters/content";

const FOLDER = "apps/web/src/features/chapters/";
/** A quoted string with one bar; it starts right after the quote, unlike a type union. */
const PAIR = /"((?! )(?:[^"\\\n]|\\.)*\|(?:[^"\\\n]|\\.)*)"/g;
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

function pairs(): string[] {
  const sources = readdirSync(FOLDER)
    .filter((f) => /\.tsx?$/.test(f) && !/^text/.test(f))
    .map((f) => readFileSync(FOLDER + f, "utf8"));
  const written = sources.flatMap((s) => [...s.matchAll(PAIR)].map((m) => m[1]));
  return [...new Set([...written, ...Object.values(chaptersLabels)])];
}

test("every chapter text has both halves and the same placeholders", () => {
  expect(pairs().length).toBeGreaterThan(150);
  for (const p of pairs()) {
    const halves = p.split("|");
    expect(halves, p).toHaveLength(2);
    expect(placeholders(halves[0]), p).toEqual(placeholders(halves[1]));
  }
});

test("every chapter text exists in the five other languages", () => {
  for (const [lang, table] of Object.entries(chaptersPhrases))
    for (const p of pairs()) {
      const english = p.split("|")[1];
      expect(table[english], `${lang}: ${english}`).toBeTruthy();
      expect(placeholders(table[english]), `${lang}: ${english}`).toEqual(placeholders(english));
    }
});

test("each chapter, goal and rival group has its texts", () => {
  expect(CHAPTERS).toHaveLength(chapterYears.length);
  for (const goal of chapterGoals) expect(GOALS[goal]).toBeDefined();
  for (const a of [1, 2, 3]) {
    expect(HEADS[a].names).toHaveLength(4);
    expect(WORDS[a].map((row) => row.length)).toEqual([3, 3, 3]);
  }
});
