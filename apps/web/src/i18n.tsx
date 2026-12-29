import { featurePhrases } from "./features/text";
import { defaults, type Preferences } from "./settings";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { date } from "../../../packages/engine/math";
import { messages, type MessageKey } from "./messages";
import { deMessages } from "./locales/de";
import { frMessages } from "./locales/fr";
import { esMessages } from "./locales/es";
import { nlMessages } from "./locales/nl";
import { itMessages } from "./locales/it";
import { councilPhrases } from "./locales/phrases/council";
import { pagesPhrases } from "./locales/phrases/pages";
import { systemPhrases } from "./locales/phrases/system";
import { developmentPhrases } from "./locales/phrases/development";
import { grafikStaffPhrases } from "./locales/phrases/grafikStaff";
import { screens2Phrases } from "./locales/phrases/screens2";
import { literaturePhrases } from "./locales/phrases/literature";
import { wideLayoutPhrases } from "./locales/phrases/wideLayouts";
import { remaining1Phrases } from "./locales/phrases/remaining1";
import { remaining2Phrases } from "./locales/phrases/remaining2";
import { grafikMarketPhrases } from "./locales/phrases/grafikMarket";
import { usedDevicesPhrases } from "./locales/phrases/usedDevices";
import { grafikGapsPhrases } from "./locales/phrases/grafikGaps";
import { grafikCareerPhrases } from "./locales/phrases/grafikCareer";
import { stagePhrases } from "./locales/phrases/stages";
import { timeControlsPhrases } from "./locales/phrases/timeControls";
import { grafikWeekPhrases } from "./locales/phrases/grafikWeek";
import { grafikProjectPhrases } from "./locales/phrases/grafikProject";
import { grafikResearchPhrases } from "./locales/phrases/grafikResearch";
import { institutionCareerPhrases } from "./locales/phrases/institutionCareer";

/**
 * Active UI languages. To enable a new language:
 * 1. Add its code to `LANGUAGES`.
 * 2. Add its metadata to `LANGUAGE_META`.
 * 3. Add its `Partial<Record<MessageKey, string>>` table to `EXTRA_MESSAGES`.
 */
export const LANGUAGES = ["tr", "en", "de", "fr", "es", "nl", "it"] as const;
export type Lang = (typeof LANGUAGES)[number];

export type LanguageMeta = {
  /** Native language name shown in the settings picker. */
  label: string;
  /** Short code shown in the compact top-bar switcher. */
  short: string;
  /** BCP 47 locale for date formatting. */
  locale: string;
  /** BCP 47 locale for number and currency formatting. */
  numberLocale: string;
};

export const LANGUAGE_META: Record<Lang, LanguageMeta> = {
  tr: {
    label: "Türkçe",
    short: "TR",
    locale: "tr-TR",
    numberLocale: "tr-TR",
  },
  en: {
    label: "English",
    short: "EN",
    locale: "en-GB",
    numberLocale: "en-US",
  },
  de: {
    label: "Deutsch",
    short: "DE",
    locale: "de-DE",
    numberLocale: "de-DE",
  },
  fr: {
    label: "Français",
    short: "FR",
    locale: "fr-FR",
    numberLocale: "fr-FR",
  },
  es: {
    label: "Español",
    short: "ES",
    locale: "es-ES",
    numberLocale: "es-ES",
  },
  nl: {
    label: "Nederlands",
    short: "NL",
    locale: "nl-NL",
    numberLocale: "nl-NL",
  },
  it: {
    label: "Italiano",
    short: "IT",
    locale: "it-IT",
    numberLocale: "it-IT",
  },
};

const EXTRA_MESSAGES: Partial<
  Record<Lang, Partial<Record<MessageKey, string>>>
> = {
  de: deMessages,
  fr: frMessages,
  es: esMessages,
  nl: nlMessages,
  it: itMessages,
};

const EXTRA_PHRASES: Partial<Record<Lang, Record<string, string>>> = {
  de: { ...featurePhrases("de"), ...stagePhrases.de, ...timeControlsPhrases.de, ...grafikCareerPhrases.de, ...grafikMarketPhrases.de, ...usedDevicesPhrases.de, ...grafikGapsPhrases.de, ...grafikProjectPhrases.de, ...grafikResearchPhrases.de, ...grafikWeekPhrases.de, ...councilPhrases.de, ...systemPhrases.de, ...developmentPhrases.de, ...screens2Phrases.de, ...remaining1Phrases.de, ...remaining2Phrases.de, ...grafikStaffPhrases.de, ...literaturePhrases.de, ...wideLayoutPhrases.de, ...pagesPhrases.de, ...institutionCareerPhrases.de },
  fr: { ...featurePhrases("fr"), ...stagePhrases.fr, ...timeControlsPhrases.fr, ...grafikCareerPhrases.fr, ...grafikMarketPhrases.fr, ...usedDevicesPhrases.fr, ...grafikGapsPhrases.fr, ...grafikProjectPhrases.fr, ...grafikResearchPhrases.fr, ...grafikWeekPhrases.fr, ...councilPhrases.fr, ...systemPhrases.fr, ...developmentPhrases.fr, ...screens2Phrases.fr, ...remaining1Phrases.fr, ...remaining2Phrases.fr, ...grafikStaffPhrases.fr, ...literaturePhrases.fr, ...wideLayoutPhrases.fr, ...pagesPhrases.fr, ...institutionCareerPhrases.fr },
  es: { ...featurePhrases("es"), ...stagePhrases.es, ...timeControlsPhrases.es, ...grafikCareerPhrases.es, ...grafikMarketPhrases.es, ...usedDevicesPhrases.es, ...grafikGapsPhrases.es, ...grafikProjectPhrases.es, ...grafikResearchPhrases.es, ...grafikWeekPhrases.es, ...councilPhrases.es, ...systemPhrases.es, ...developmentPhrases.es, ...screens2Phrases.es, ...remaining1Phrases.es, ...remaining2Phrases.es, ...grafikStaffPhrases.es, ...literaturePhrases.es, ...wideLayoutPhrases.es, ...pagesPhrases.es, ...institutionCareerPhrases.es },
  nl: { ...featurePhrases("nl"), ...stagePhrases.nl, ...timeControlsPhrases.nl, ...grafikCareerPhrases.nl, ...grafikMarketPhrases.nl, ...usedDevicesPhrases.nl, ...grafikGapsPhrases.nl, ...grafikProjectPhrases.nl, ...grafikResearchPhrases.nl, ...grafikWeekPhrases.nl, ...councilPhrases.nl, ...systemPhrases.nl, ...developmentPhrases.nl, ...screens2Phrases.nl, ...remaining1Phrases.nl, ...remaining2Phrases.nl, ...grafikStaffPhrases.nl, ...literaturePhrases.nl, ...wideLayoutPhrases.nl, ...pagesPhrases.nl, ...institutionCareerPhrases.nl },
  it: { ...featurePhrases("it"), ...stagePhrases.it, ...timeControlsPhrases.it, ...grafikCareerPhrases.it, ...grafikMarketPhrases.it, ...usedDevicesPhrases.it, ...grafikGapsPhrases.it, ...grafikProjectPhrases.it, ...grafikResearchPhrases.it, ...grafikWeekPhrases.it, ...councilPhrases.it, ...systemPhrases.it, ...developmentPhrases.it, ...screens2Phrases.it, ...remaining1Phrases.it, ...remaining2Phrases.it, ...grafikStaffPhrases.it, ...literaturePhrases.it, ...wideLayoutPhrases.it, ...pagesPhrases.it, ...institutionCareerPhrases.it },
};

/** Register a phrase lookup dictionary for `pick("TR|EN")` strings. */
export function registerPhrases(lang: Lang, phrases: Record<string, string>) {
  EXTRA_PHRASES[lang] = { ...EXTRA_PHRASES[lang], ...phrases };
}

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}


export type I18n = {
  preferences: Preferences;
  lang: Lang;
  /** UI message by key, with {name} placeholders. */
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  /** Content strings are stored as "Türkçe|English" (optionally "|Deutsch|..."). */
  pick: (s: string) => string;
  money: (minor: number) => string;
  /** Whole units only, for the narrowest places. */
  moneyShort: (minor: number) => string;
  num: (n: number, digits?: number) => string;
  percent: (ratio: number, digits?: number) => string;
  /** Long date: 14 Mart 1902 */
  day: (week: number) => string;
  /** Short date: 14 Mar */
  dayShort: (week: number) => string;
  weekOfYear: (week: number) => number;
  year: (week: number) => number;
};

export function format(
  template: string,
  vars: Record<string, string | number> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    k in vars ? String(vars[k]) : "{" + k + "}",
  );
}

function resolveMessage(lang: Lang, key: MessageKey): string {
  if (lang === "tr") return messages[key][0];
  if (lang === "en") return messages[key][1];
  return EXTRA_MESSAGES[lang]?.[key] ?? messages[key][1];
}

export function createI18n(
  lang: Lang,
  preferences: Preferences = defaults,
): I18n {
  const meta = LANGUAGE_META[lang];
  const pickIdx = LANGUAGES.indexOf(lang);
  const toDate = (week: number) => new Date(date(week) + "T00:00:00Z");
  return {
    preferences,
    lang,
    t: (key, vars) => format(resolveMessage(lang, key), vars),
    pick: (s) => {
      const parts = s.split("|");
      if (lang === "tr") return parts[0];
      if (lang === "en") return parts[1] ?? parts[0];
      if (parts[pickIdx]) return parts[pickIdx];
      const en = parts[1] ?? parts[0];
      return EXTRA_PHRASES[lang]?.[s] ?? EXTRA_PHRASES[lang]?.[en] ?? en;
    },
    money: (minor) =>
      (minor / 100).toLocaleString(meta.numberLocale, {
        maximumFractionDigits: 2,
      }) +
      " " +
      preferences.currency,
    moneyShort: (minor) =>
      Math.trunc(minor / 100).toLocaleString(meta.numberLocale) +
      " " +
      preferences.currency,
    percent: (ratio, digits = 2) =>
      ratio.toLocaleString(meta.numberLocale, {
        style: "percent",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
    num: (n, digits = 0) =>
      n.toLocaleString(meta.numberLocale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
    day: (week) =>
      toDate(week).toLocaleDateString(meta.locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    dayShort: (week) =>
      toDate(week).toLocaleDateString(meta.locale, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
    weekOfYear: (week) => {
      const d = toDate(week);
      const start = Date.UTC(d.getUTCFullYear(), 0, 1);
      return Math.floor((d.getTime() - start) / (7 * 86400000)) + 1;
    },
    year: (week) => toDate(week).getUTCFullYear(),
  };
}

const I18nContext = createContext<I18n>(createI18n("tr"));

export function I18nProvider({
  lang,
  preferences,
  children,
}: {
  lang: Lang;
  preferences: Preferences;
  children: ReactNode;
}) {
  return (
    <I18nContext.Provider value={createI18n(lang, preferences)}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
