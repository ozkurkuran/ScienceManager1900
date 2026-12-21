import { describe, expect, test } from "vitest";
import { LANGUAGES } from "../apps/web/src/i18n";
import { MANUALS } from "../apps/web/src/locales/manual";

describe("user manual localization", () => {
  test("all active languages have complete 10-section manuals", () => {
    for (const lang of LANGUAGES) {
      const m = MANUALS[lang];
      expect(m, lang).toBeDefined();
      expect(m.title.length, `${lang}.title`).toBeGreaterThan(0);
      expect(m.sections.length, `${lang}.sections`).toBe(10);
      for (const s of m.sections) {
        expect(s.title.length, `${lang}.${s.id}.title`).toBeGreaterThan(0);
        expect(s.items.length, `${lang}.${s.id}.items`).toBeGreaterThan(0);
      }
    }
  });

  test("manual prose avoids percentage signs per UI rules", () => {
    for (const lang of LANGUAGES) {
      const text = JSON.stringify(MANUALS[lang]);
      expect(text, lang).not.toMatch(/%/);
    }
  });
});
