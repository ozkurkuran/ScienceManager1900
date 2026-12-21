import { useGame } from "../game/client";
import { LAST_STAGE, papersToNext, STAGES } from "../game/stageRules";
import { useStages } from "../game/stages";
import { format, useI18n } from "../i18n";
import { Link } from "../router";
import { groups } from "./Navigation";
import "./StageNotice.css";

/** One-time note listing the sections that a new paper (or time) has just opened. */
export function StageNotice() {
  const s = useStages();
  const { t, pick } = useI18n();
  if (s.stage <= s.announced) return null;
  const opened = STAGES.slice(s.announced + 1, s.stage + 1).flatMap((x) => x.paths as readonly string[]);
  const links = groups.flatMap(([, items]) => items).filter((item) => opened.includes(item.to));
  return (
    <section className="stage-notice" role="status">
      <strong>{pick("Yeni bölümler açıldı|New sections opened")}</strong>
      <ul>
        {links.map((item) => (
          <li key={item.to}>
            <Link to={item.to}>{t(item.key)}</Link>
          </li>
        ))}
        {opened.includes("/council") && (
          <>
            <li>
              <Link to="/council">{pick("Araştırma kurulu|Research council")}</Link>
            </li>
            <li>{pick("Kurum programları|Institute programs")}</li>
            <li>{pick("Kurum yönetimi|Management")}</li>
          </>
        )}
      </ul>
      <button type="button" className="btn" onClick={() => {
          // This button disappears; keep keyboard focus on the page.
          document.getElementById("main")?.focus({ preventScroll: true });
          s.acknowledge();
        }}>
        {pick("Tamam|OK")}
      </button>
    </section>
  );
}

/** Menu footer: what opens the next group, and a way to skip the waiting. */
export function StageHint() {
  const g = useGame();
  const s = useStages();
  const { pick } = useI18n();
  if (!g.view || s.stage >= LAST_STAGE) return null;
  return (
    <div className="stage-hint">
      <p>
        {format(
          pick("Yeni bölümler {n} yayın sonra açılır.|Papers until new sections open: {n}"),
          { n: papersToNext(g.view, s.stage) },
        )}
      </p>
      <button type="button" className="btn" onClick={(e) => {
          e.currentTarget.closest("nav")?.querySelector<HTMLElement>("a, button")?.focus();
          s.openAll();
        }}>
        {pick("Tümünü şimdi aç|Open everything now")}
      </button>
    </div>
  );
}
