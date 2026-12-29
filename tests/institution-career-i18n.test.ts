import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { createI18n, type Lang } from "../apps/web/src/i18n";
import {
  formatIdentityTitle,
  institutionCareerPhrases,
  localizeDecisionDetail,
} from "../apps/web/src/locales/phrases/institutionCareer";
import { SUBSPECIALTIES } from "../packages/engine/careerMap";

const EXTRA_LANGS: Exclude<Lang, "tr" | "en">[] = ["de", "fr", "es", "nl", "it"];

const FILES = [
  "apps/web/src/components/InstitutionPanel.tsx",
  "apps/web/src/components/CareerMapPanel.tsx",
  "apps/web/src/screens/Campaign.tsx",
  "apps/web/src/screens/AnnualReport.tsx",
  "apps/web/src/screens/common.tsx",
];

// Terms that are legitimately identical in English and at least one other language.
const ALLOW_SAME = new Set([
  "Campus",
  "Discipline",
  "Science",
  "General",
  "open",
  "Finance",
  "Specialist",
  "wk",
]);

const varsOf = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("institution & career i18n coverage (de, fr, es, nl, it)", () => {
  test("every phrase entry has matching placeholders and contains no %", () => {
    for (const lang of EXTRA_LANGS) {
      const table = institutionCareerPhrases[lang]!;
      expect(Object.keys(table).length).toBeGreaterThan(200);
      for (const [en, trl] of Object.entries(table)) {
        expect(trl.length, `${lang}:${en}`).toBeGreaterThan(0);
        expect(trl, `${lang}:${en}`).not.toMatch(/%/);
        expect(varsOf(trl), `${lang}:${en}`).toEqual(varsOf(en));
      }
    }
  });

  test("all static TR|EN strings in K0-K6 / B0-B8 screens are translated in all 5 languages", () => {
    const strRe = /(["'])([^"'\n\\]*(?:\\.[^"'\n\\]*)*\|[^"'\n\\]*(?:\\.[^"'\n\\]*)*)\1/g;
    const candidates = new Set<string>();
    for (const file of FILES) {
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(strRe)) {
        const parts = m[2].split("|");
        if (parts.length !== 2) continue;
        if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]{2}/.test(parts[0]) || !/[a-zA-Z]{2}/.test(parts[1])) continue;
        if (parts[0].includes("=>") || parts[0].includes("||") || parts[1].includes("||")) continue;
        candidates.add(m[2]);
      }
    }
    for (const sub of SUBSPECIALTIES) candidates.add(sub.name);

    for (const lang of EXTRA_LANGS) {
      const i18n = createI18n(lang);
      const missing: string[] = [];
      for (const s of candidates) {
        const en = s.split("|")[1];
        if (ALLOW_SAME.has(en)) continue;
        if (i18n.pick(s) === en) missing.push(en);
      }
      expect(missing, `${lang} untranslated phrases`).toEqual([]);
    }
  });

  test("dynamic identity titles and decision details localize in all 5 languages", () => {
    const dynamicDetails = [
      "Otomatik bilimsel genişleme ile NAN dalı açılıyor.|Opening NAN via automatic scientific expansion.",
      "Ayrılan kadro için uzman işe alındı (Fizik).|Specialist recruited to fill vacant post (Physics).",
      "Kurum kapasitesi ve araştırma hedefi için uzman işe alındı (Fizik).|Specialist recruited for institutional capacity and research focus (Physics).",
      "Hedef alanda bekleyen 5 konu için yeni nesil cihaz alındı.|Purchased new-generation equipment unlocking 5 waiting topics.",
      "Kampüs aşama 3 inşaatı başlatıldı.|Started campus expansion to stage 3.",
      "NAN dalı için laboratuvar odası #2 hazırlanıyor.|Preparing laboratory room #2 for NAN.",
      "#G1 grubu bağımsız araştırma projesi başlattı.|Group #G1 opened an independent research project.",
    ];

    for (const lang of EXTRA_LANGS) {
      const { pick } = createI18n(lang);
      const title = formatIdentityTitle(
        lang,
        pick,
        "Uluslararası Fizik ve Nanoteknoloji Enstitüsü|International Physics and Nanotechnology Institute",
        ["Fizik", "Nanoteknoloji"],
        3,
      );
      expect(title).not.toBe("International Physics and Nanotechnology Institute");
      expect(title).not.toContain("Institute");

      for (const detail of dynamicDetails) {
        const en = detail.split("|")[1];
        const localized = localizeDecisionDetail(lang, pick, detail);
        expect(localized, `${lang}:${en}`).not.toBe(en);
        expect(localized, `${lang}:${en}`).not.toMatch(/%/);
      }
    }
  });
});
