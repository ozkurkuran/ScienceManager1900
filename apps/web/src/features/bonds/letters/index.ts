import { useEffect, useState } from "react";
import type { Lang } from "../../../i18n";
import type { LetterTexts } from "./types";

/** The letters are long, so each language loads only when the first letter is opened. */
const LOADERS: Record<Lang, () => Promise<LetterTexts>> = {
  tr: () => import("./tr").then((m) => m.lettersTr),
  en: () => import("./en").then((m) => m.lettersEn),
  de: () => import("./de").then((m) => m.lettersDe),
  fr: () => import("./fr").then((m) => m.lettersFr),
  es: () => import("./es").then((m) => m.lettersEs),
  nl: () => import("./nl").then((m) => m.lettersNl),
  it: () => import("./it").then((m) => m.lettersIt),
};
const loaded = new Map<Lang, LetterTexts>();

/** The letters in the current language; undefined while loading, null when that failed. */
export function useLetterTexts(lang: Lang): LetterTexts | null | undefined {
  const [state, setState] = useState<{ lang: Lang; texts: LetterTexts | null }>();
  useEffect(() => {
    if (loaded.has(lang)) return;
    let isCurrent = true;
    LOADERS[lang]().then(
      (texts) => {
        loaded.set(lang, texts);
        if (isCurrent) setState({ lang, texts });
      },
      () => isCurrent && setState({ lang, texts: null }),
    );
    return () => {
      isCurrent = false;
    };
  }, [lang]);
  return loaded.get(lang) ?? (state?.lang === lang ? state.texts : undefined);
}

/** Fills in names, and the ending that fits the writer: `arrivat{o/a}`. */
export function spell(text: string, isWoman: boolean, vars: Record<string, string> = {}) {
  return text
    .replace(/\{([^{}/]*)\/([^{}/]*)\}/g, (_, man: string, woman: string) => (isWoman ? woman : man))
    .replace(/\{(\w+)\}/g, (all, key: string) => vars[key] ?? all);
}
