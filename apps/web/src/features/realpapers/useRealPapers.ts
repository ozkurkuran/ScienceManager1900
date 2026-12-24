import { useCallback, useEffect, useMemo, useState } from "react";
import { useView } from "../../game/client";
import { useI18n, type Lang } from "../../i18n";
import { isOut, loadPapers, type RealPaper } from "./model";

const cache = new Map<Lang, RealPaper[]>();

/** Papers already in print at the current week, and the next one still to come. */
export function useRealPapers() {
  const { view: v } = useView();
  const { lang } = useI18n();
  const [, loaded] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const all = cache.get(lang);
  useEffect(() => {
    if (cache.has(lang)) return;
    let live = true;
    setFailed(false);
    loadPapers(lang).then(
      (papers) => {
        cache.set(lang, papers);
        if (live) loaded((n) => n + 1);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [lang, attempt]);
  const papers = useMemo(() => all?.filter((p) => isOut(p.published, v.t)), [all, v.t]);
  return { papers, failed, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
