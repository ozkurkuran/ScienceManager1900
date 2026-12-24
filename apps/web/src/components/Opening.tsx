import { takeOverCareer } from "../game/careerLock";
import { useGame } from "../game/client";
import { format, useI18n } from "../i18n";
import "./Opening.css";

/** Shown until the first view arrives. A long career counts up while it is replayed. */
export function Loading() {
  const { hasError, loading } = useGame();
  const { t, pick, percent } = useI18n();
  if (hasError || loading === undefined)
    return (
      <div className="loading" role="status">
        {hasError ? t("status.error") : t("status.loading")}
      </div>
    );
  return (
    <div className="loading opening">
      <label htmlFor="opening-progress">
        {format(pick("Kariyerin hazırlanıyor · {n}|Preparing your career · {n}"), { n: percent(loading, 0) })}
      </label>
      <progress id="opening-progress" value={loading} />
      <p>
        {pick(
          "Oyun güncellendiğinde uzun bir kariyer bir kez baştan hesaplanır. Sonraki açılışlar kısa sürer.|After an update of the game, a long career is worked out again once. It opens quickly after that.",
        )}
      </p>
    </div>
  );
}

/** Another tab plays this career and saves it. */
export function Elsewhere() {
  const { pick } = useI18n();
  return (
    <main className="loading opening">
      <h1>{pick("Kariyerin başka bir sekmede açık|Your career is open in another tab")}</h1>
      <p>
        {pick(
          "İki sekme aynı kaydın üzerine yazmasın diye oyun tek sekmede sürer. Burada devam edersen diğer sekme durur; ilerlemen korunur.|The game runs in one tab, so that two do not write over the same save. If you continue here, the other tab stops; your progress is kept.",
        )}
      </p>
      <button type="button" className="btn btn-primary" autoFocus onClick={takeOverCareer}>
        {pick("Burada devam et|Continue here")}
      </button>
    </main>
  );
}
