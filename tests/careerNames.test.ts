import { describe, expect, it } from "vitest";
import { NAME_MAX, careerNameCounts, suggestedCareerNames } from "../apps/web/src/game/careerNames";
import type { Lang } from "../apps/web/src/i18n";

const langs: Lang[] = ["tr", "en", "de", "fr", "es", "nl", "it"];

describe("suggested career names", () => {
  it("offers hundreds of founder and dozens of lab names in every language", () => {
    for (const lang of langs) {
      const { founders, labs } = careerNameCounts(lang);
      expect(founders, lang).toBeGreaterThanOrEqual(500);
      expect(labs, lang).toBeGreaterThanOrEqual(100);
    }
  });

  it("keeps the earlier first suggestion for a roll of 0", () => {
    expect(suggestedCareerNames("tr", [0, 0])).toEqual({
      founder: "Leyla Sönmez",
      lab: "Gümüşdere Laboratuvarı",
    });
    expect(suggestedCareerNames("de", [0, 0]).lab).toBe("Labor am Lindenhof");
  });

  it("gives distinct names that fit the input limit for every roll", () => {
    for (const lang of langs) {
      const { founders, labs } = careerNameCounts(lang);
      const seenFounders = new Set<string>();
      const seenLabs = new Set<string>();
      for (let i = 0; i < Math.max(founders, labs); i++) {
        const { founder, lab } = suggestedCareerNames(lang, [
          (i % founders + 0.5) / founders,
          (i % labs + 0.5) / labs,
        ]);
        expect(founder.length, founder).toBeLessThanOrEqual(NAME_MAX);
        expect(lab.length, lab).toBeLessThanOrEqual(NAME_MAX);
        expect(lab).not.toContain("{p}");
        seenFounders.add(founder);
        seenLabs.add(lab);
      }
      expect(seenFounders.size, lang).toBe(founders);
      expect(seenLabs.size, lang).toBe(labs);
    }
  });

  it("stays in range for a roll just below 1", () => {
    expect(suggestedCareerNames("en", [0.9999999999, 0.9999999999]).founder).toBeTruthy();
  });
});
