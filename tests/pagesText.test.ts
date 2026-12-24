import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { pagesPhrases } from "../apps/web/src/locales/phrases/pages";
import { developmentPhrases } from "../apps/web/src/locales/phrases/development";
import { grafikMarketPhrases } from "../apps/web/src/locales/phrases/grafikMarket";
import { remaining1Phrases } from "../apps/web/src/locales/phrases/remaining1";
import { remaining2Phrases } from "../apps/web/src/locales/phrases/remaining2";
import { screens2Phrases } from "../apps/web/src/locales/phrases/screens2";
import { systemPhrases } from "../apps/web/src/locales/phrases/system";

const FILES = [
  "components/Listing.tsx",
  "components/ScientificCorrespondence.tsx",
  "screens/Career.tsx",
  "screens/Knowledge.tsx",
];

test("the sectioned pages read in all seven languages", () => {
  const keys = FILES.flatMap((f) =>
    [...readFileSync("apps/web/src/" + f, "utf8").matchAll(/"(\S[^"\n]+)\|([^"\n|]*\w[^"\n|]*)"/g)]
      .filter((m) => !m[1].startsWith(")"))
      .map((m) => m[2]),
  );
  expect(keys.length).toBeGreaterThan(45);
  for (const lang of ["de", "fr", "es", "nl", "it"] as const) {
    const table = Object.assign(
      {},
      ...[developmentPhrases, grafikMarketPhrases, remaining1Phrases, remaining2Phrases, screens2Phrases, systemPhrases, pagesPhrases].map((t) => t[lang]),
    ) as Record<string, string>;
    for (const key of keys) {
      expect(table[key], lang + ": " + key).toBeTruthy();
      const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(vars(table[key]), lang + ": " + key).toEqual(vars(key));
    }
  }
});
