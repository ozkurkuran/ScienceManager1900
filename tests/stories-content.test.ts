import { expect, test } from "vitest";
import {
  createWorld,
  lastWeek,
  projectView,
  setScenario,
  storyCandidates,
  storyScenes,
  yearAt,
  type StoryNeed,
  type StoryScene,
} from "../packages/engine";
import { era5 } from "../packages/engine/features/storiesEra5";
import { createI18n, LANGUAGES } from "../apps/web/src/i18n";
import { featureLabels, featurePhrases } from "../apps/web/src/features/text";
import { storyTexts } from "../apps/web/src/features/stories/text/all";
import { storiesLabels, storiesPhrases } from "../apps/web/src/features/stories/text";
import { mediumNames } from "../apps/web/src/features/stories/model";

const byId = new Map(storyScenes.map((s) => [s.id, s]));
const needs = () => storyScenes.flatMap((s) => [s.need, ...s.choices.flatMap((c) => (c.then ?? []).map((b) => b.if))]);

test("the pool is large enough and spread over the eras", () => {
  const roots = storyScenes.filter((s) => s.from !== undefined);
  expect(byId.size).toBe(storyScenes.length);
  expect(roots.length).toBeGreaterThanOrEqual(110);
  const open = (year: number) => roots.filter((s) => s.from! <= year && year <= s.to!).length;
  expect(open(1904)).toBeGreaterThanOrEqual(15);
  for (let year = 1900; year <= 2024; year++) expect(open(year), String(year)).toBeGreaterThan(0);
});

test("every link, earlier choice and default resolves", () => {
  const followed = new Set<string>();
  for (const s of storyScenes) {
    expect(s.choices.length, s.id).toBeGreaterThanOrEqual(2);
    expect(s.choices.length, s.id).toBeLessThanOrEqual(3);
    expect(s.choices[s.lapse].now.cash ?? 0, s.id).toBeGreaterThanOrEqual(0);
    for (const c of s.choices) {
      if (c.then?.length) expect(c.after ?? c.year, s.id).toBeDefined();
      if (c.after) expect(c.after[0] >= 1 && c.after[0] <= c.after[1] && c.after[1] <= 15, s.id).toBe(true);
      for (const b of c.then ?? []) if (b.to) followed.add(b.to);
    }
  }
  for (const id of followed) expect(byId.get(id)?.from, id).toBeUndefined();
  for (const s of storyScenes) if (s.from === undefined) expect(followed, s.id).toContain(s.id);
  for (const { chose } of needs().filter((n): n is StoryNeed => !!n))
    if (chose) {
      const [id, i] = chose.split("/");
      expect(byId.get(id)?.choices[Number(i)], chose).toBeDefined();
    }
});

test("at least half of the events have a delayed consequence", () => {
  const roots = storyScenes.filter((s) => s.from !== undefined);
  expect(roots.filter((s) => s.choices.some((c) => c.then?.length)).length).toBeGreaterThan(roots.length / 2);
});

const strongLab = () => {
  const w = createWorld("reach", 1, true, true, [0]);
  setScenario(w, "university");
  const l = projectView(w, 0).lab;
  const people = [0, 1, 2, 3].map((id) => ({ ...l.institute.people[0], id, trait: id % 3, skill: 20, fame: 20 }));
  return (need: StoryNeed = {}) => ({
    ...l,
    cash: 1e9,
    rep: 999,
    // Every slot of the staff list is a gifted, famous scientist, one of each trait.
    staff: [0, 1, 2, 3],
    institute: { ...l.institute, posts: [0, 1, 2, 3], people },
    devices: Array.from({ length: 20 }, () => l.devices[0]),
    projects: Array.from({ length: Math.max(20, need.papers ?? 0) }, (_, n) => ({
      ...({} as (typeof l.projects)[number]),
      q: n * 7,
      status: "published" as const,
    })),
  });
};
const ids = (scenes: StoryScene[]) => scenes.map((s) => s.id);

test("every new event can happen in a strong institute of its years", () => {
  const strong = strongLab();
  for (const s of storyScenes) {
    if (s.from === undefined) continue;
    const rich = strong(s.need);
    expect(ids(storyCandidates(rich, s.from)), s.id).toContain(s.id);
    expect(ids(storyCandidates(rich, s.from - 1)), s.id).not.toContain(s.id);
    expect(ids(storyCandidates(rich, s.from, [{ at: 0, id: s.id, i: 0, cash: 0 }]))).not.toContain(s.id);
  }
});

test("no story of the invented years can reach a career that ends in 2026", () => {
  const rich = strongLab()();
  const invented = new Set(ids(era5));
  expect(era5).toHaveLength(50);
  expect(era5.filter((s) => s.from !== undefined)).toHaveLength(44);
  for (const s of era5) if (s.from !== undefined) expect(s.from, s.id).toBeGreaterThanOrEqual(2027);
  expect(yearAt(lastWeek)).toBe(2026);
  for (let year = 1900; year <= 2026; year++)
    expect(ids(storyCandidates(rich, year)).filter((id) => invented.has(id)), String(year)).toEqual([]);
  // Their follow-ups hang on them alone, never on an older story.
  for (const s of storyScenes)
    for (const b of s.choices.flatMap((c) => c.then ?? []))
      if (b.to && invented.has(b.to)) expect(invented.has(s.id), s.id).toBe(true);
});

test("every decade after 2030 offers at least three stories and no year is empty", () => {
  const rich = strongLab()();
  const open = (year: number) => ids(storyCandidates(rich, year));
  for (let year = 2027; year < 2100; year++) expect(open(year).length, String(year)).toBeGreaterThan(0);
  for (let decade = 2030; decade <= 2090; decade += 10) {
    const found = new Set(Array.from({ length: 10 }, (_, n) => open(decade + n)).flat());
    expect(found.size, String(decade)).toBeGreaterThanOrEqual(3);
  }
});

test("a laboratory without papers never waits long for a new story after 2026", () => {
  const starts = era5
    .filter((s) => s.from !== undefined && !s.need?.papers)
    .map((s) => s.from!)
    .sort((a, b) => a - b);
  expect(starts.length).toBeGreaterThanOrEqual(36);
  expect(starts[0]).toBe(2027);
  starts.slice(1).forEach((year, n) => expect(year - starts[n], String(year)).toBeLessThanOrEqual(3));
});

test("a consequence with a fixed year comes after its story and before the end of 2100", () => {
  for (const s of era5)
    for (const { year } of s.choices)
      if (year !== undefined) {
        expect(year, s.id).toBeGreaterThan(s.to!);
        expect(year, s.id).toBeLessThanOrEqual(2100);
      }
});

test.each([...LANGUAGES])("all scenes are written in %s", (lang) => {
  const texts = storyTexts(lang);
  expect(Object.keys(texts).sort()).toEqual([...byId.keys()].sort());
  for (const s of storyScenes) {
    const text = texts[s.id];
    expect(text.title && text.body, s.id).toBeTruthy();
    expect(text.title, s.id).not.toMatch(/[{}]/);
    expect(text.choices.length, s.id).toBe(s.choices.length);
    s.choices.forEach((c, i) => {
      expect(text.choices[i].label && text.choices[i].done, s.id).toBeTruthy();
      const endings = (c.then ?? []).filter((b) => !b.to).length;
      expect(text.choices[i].later.length, s.id + "/" + i).toBe(endings);
      for (const line of text.choices[i].later) {
        expect(line, s.id).toContain("{year}");
      }
    });
    const all = JSON.stringify(text);
    expect(all, s.id).not.toContain("|");
    expect(all.replace(/\{(who|year)\}/g, ""), s.id).not.toMatch(/\{\w*\}/);
    expect(all.includes("{who}"), s.id).toBe(!!s.cast);
    if (s.from === undefined) expect(text.body, s.id).toContain("{year}");
  }
});

test("translations are not copies of the English text", () => {
  const en = storyTexts("en");
  for (const lang of LANGUAGES)
    if (lang !== "en")
      for (const [id, text] of Object.entries(storyTexts(lang))) {
        expect(text.body, lang + " " + id).not.toBe(en[id].body);
        text.choices.forEach((c, i) => expect(c.done, lang + " " + id).not.toBe(en[id].choices[i].done));
      }
});

test("interface texts, news names and media have every language", () => {
  const keys = Object.keys(storiesPhrases.de);
  for (const lang of ["de", "fr", "es", "nl", "it"] as const) {
    expect(Object.keys(storiesPhrases[lang])).toEqual(keys);
    for (const text of Object.values(storiesPhrases[lang])) expect(text).toBeTruthy();
    for (const label of [...Object.values(storiesLabels), ...Object.values(mediumNames)])
      expect(featurePhrases(lang)[label.split("|")[1]], label).toBeTruthy();
    expect(createI18n(lang).pick(featureLabels.story)).not.toBe(featureLabels.story.split("|")[1]);
  }
});
