import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import {
  bondLetters, bondState, createWorld, enableHistory, legalActions, member, projectView, setScenario, step, type BondContact,
} from "../packages/engine";
import { bondsLabels, bondsPhrases } from "../apps/web/src/features/bonds/text";
import { spell } from "../apps/web/src/features/bonds/letters";
import { lettersDe } from "../apps/web/src/features/bonds/letters/de";
import { lettersEn } from "../apps/web/src/features/bonds/letters/en";
import { lettersEs } from "../apps/web/src/features/bonds/letters/es";
import { lettersFr } from "../apps/web/src/features/bonds/letters/fr";
import { lettersIt } from "../apps/web/src/features/bonds/letters/it";
import { lettersNl } from "../apps/web/src/features/bonds/letters/nl";
import { lettersTr } from "../apps/web/src/features/bonds/letters/tr";
import { effectsOf, momentsOf, senderOf, whereIs } from "../apps/web/src/features/bonds/model";
import { voiceOf } from "../apps/web/src/features/bonds/voices";
import { createI18n } from "../apps/web/src/i18n";

const LETTERS = { tr: lettersTr, en: lettersEn, de: lettersDe, fr: lettersFr, es: lettersEs, nl: lettersNl, it: lettersIt };
const DIR = "apps/web/src/features/bonds/";
const variables = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();

describe("letter texts", () => {
  for (const [lang, table] of Object.entries(LETTERS))
    test(`${lang} has every letter and every reply`, () => {
      expect(Object.keys(table).sort()).toEqual(bondLetters.map((s) => s.id).sort());
      for (const s of bondLetters) {
        const texts = table[s.id];
        expect(texts.length, s.id).toBe(1 + (s.o?.length ?? 0));
        expect(variables(texts[0]), s.id).toEqual(variables(lettersEn[s.id][0]));
        for (const text of texts) {
          expect(text.trim().length, s.id).toBeGreaterThan(3);
          expect(text, s.id).not.toMatch(/[|%]/);
          for (const isWoman of [true, false])
            expect(spell(text, isWoman, { paper: "P", who: "W" }), s.id).not.toMatch(/[{}]/);
        }
      }
      const bodies = Object.values(table).map((x) => x[0]);
      expect(new Set(bodies).size).toBe(bodies.length);
    });

  test("a letter uses only what the engine provides", () => {
    const papers = new Set(["paper", "theirs", "clash", "first"]);
    const persons = new Set(["end", "lost"]);
    for (const s of bondLetters) {
      const used = variables(lettersEn[s.id][0]);
      if (used.includes("{paper}")) expect(papers.has(s.need ?? ""), s.id).toBe(true);
      if (used.includes("{who}")) expect(persons.has(s.need ?? ""), s.id).toBe(true);
    }
  });

  test("grammatical endings follow the writer", () => {
    expect(spell("arrivat{o/a} {who}", true, { who: "W" })).toBe("arrivata W");
    expect(spell("arrivat{o/a}", false)).toBe("arrivato");
  });
});

describe("interface texts", () => {
  const sources = readdirSync(DIR).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(DIR + f, "utf8")).join("\n");
  const pairs = [...sources.matchAll(/"([^"|\n]+)\|([^"|\n]+)"/g)].filter((m) => m[1].trim() && m[1] !== "Türkçe").map((m) => m[2]);

  test("every string is translated into the five other languages", () => {
    expect(pairs.length).toBeGreaterThan(100);
    for (const label of Object.values(bondsLabels)) expect(pairs).toContain(label.split("|")[1]);
    for (const [lang, table] of Object.entries(bondsPhrases)) {
      for (const key of pairs) {
        expect(table[key], `${lang}: ${key}`).toBeTruthy();
        expect(variables(table[key]), `${lang}: ${key}`).toEqual(variables(key));
      }
      expect(Object.keys(table).filter((k) => !pairs.includes(k)), lang).toEqual([]);
    }
  });

  test("every reply says what it does", () => {
    const i18n = createI18n("tr");
    for (const s of bondLetters)
      for (const o of s.o ?? []) {
        const text = effectsOf(o, i18n);
        if (o.w || o.c || o.m || o.rep || o.act) expect(text.length, s.id).toBeGreaterThan(0);
        for (const line of text) expect(line).not.toMatch(/undefined|\{/);
      }
  });
});

describe("what the team says", () => {
  const world = (history = false) => {
    const w = createWorld("bonds-voice", 1, true, true, [0]);
    if (history) {
      setScenario(w, "standard");
      enableHistory(w);
    }
    w.labs[0].cash = 2_000_000;
    return w;
  };

  test("the line follows the person’s state and history", () => {
    const w = world();
    step(w, { type: "hire", i: 1 });
    step(w);
    const p = member(w.labs[0].institute, 1);
    const line = () => voiceOf(projectView(w, 0), 1).line!;
    const fresh = line();
    p.fatigue = 90;
    const tired = line();
    p.fatigue = 0;
    p.offer = { lab: 1, due: w.t + 5 };
    const offer = line();
    delete p.offer;
    const record = bondState(w.labs[0])!.people[p.id];
    record.moments.push(["y10", w.t]);
    const years = line();
    expect(new Set([fresh, tired, offer, years]).size).toBe(4);
    expect(voiceOf(projectView(w, 0), 0).by).toBe("notebook");
  });

  test("a real scientist is not quoted, and the record stays neutral", () => {
    const w = world(true);
    step(w);
    step(w, legalActions(projectView(w, 0)).find((c) => c.type === "recruit")!);
    step(w);
    step(w);
    const slot = w.labs[0].staff.at(-1)!;
    const v = projectView(w, 0);
    expect(voiceOf(v, slot)).toEqual({ by: "record" });
    const record = bondState(w.labs[0])!.people[member(w.labs[0].institute, slot).id];
    record.moments.push(["tired", 3], ["counter", 3]);
    Object.assign(record, { left: 4, how: "dismissed" });
    record.moments.push(["left", 4]);
    const texts = momentsOf(record).map((m) => m.text.split("|")[1]);
    expect(texts).toEqual(["Joined the team", "Left the team"]);
  });

  test("letters from every kind of writer have a sender, even after the person is gone", () => {
    const w = world();
    step(w);
    step(w);
    const s = bondState(w.labs[0])!;
    const base: BondContact = { k: 0, role: "student", name: 3, trait: 0, warmth: 0, status: "gone", met: 1, flags: {} };
    s.contacts.push(base);
    s.letters = bondLetters.map((spec, i) => ({ i, t: 2, s: spec.id, k: 0 }));
    const v = projectView(w, 0);
    for (const r of bondState(v.lab)!.letters) expect(senderOf(v, r).name).toBeTruthy();
    for (const status of ["circle", "training", "near", "away", "rival", "retired", "gone"] as const)
      expect(whereIs({ ...base, status })).toContain("|");
  });
});
