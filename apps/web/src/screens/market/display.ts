import { useLayoutEffect, type RefObject } from "react";

const CIRCUMFLEX: Record<string, string> = {
  â: "a",
  î: "i",
  û: "u",
  ô: "o",
  Â: "A",
  Î: "İ",
  Û: "U",
  Ô: "O",
};
const PATTERN = /[âîûôÂÎÛÔ]/g;
const HAS = /[âîûôÂÎÛÔ]/;

/**
 * Grafik text never shows circumflex letters ("Prizma tezgâhı" is shown as
 * "Prizma tezgahı"). Display only: game data and saves keep their spelling.
 */
export function plain(text: string) {
  return text.replace(PATTERN, (c) => CIRCUMFLEX[c]);
}

function clean(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (HAS.test(root.nodeValue ?? "")) root.nodeValue = plain(root.nodeValue!);
    return;
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const value = n.nodeValue ?? "";
    if (HAS.test(value)) n.nodeValue = plain(value);
  }
}

/**
 * Applies `plain` to every text node below `ref`, including text from shared
 * components (supplier records, technical profiles) that Metin also uses.
 */
export function usePlainText(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    clean(root);
    const observer = new MutationObserver((records) => {
      for (const r of records) clean(r.target);
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [ref]);
}

const WEEK_MS = 604800000;
const START = Date.UTC(1900, 0, 1);
const SEASONS = [
  "Kış|Winter",
  "İlkbahar|Spring",
  "Yaz|Summer",
  "Sonbahar|Autumn",
] as const;

/** Season of a game week (December–February is winter), for catalogue headings. */
export function seasonOf(week: number) {
  const month = new Date(START + week * WEEK_MS).getUTCMonth();
  return SEASONS[Math.floor(((month + 1) % 12) / 3)];
}

export const projectId = (index: number) =>
  "R-" + String(index + 1).padStart(2, "0");
