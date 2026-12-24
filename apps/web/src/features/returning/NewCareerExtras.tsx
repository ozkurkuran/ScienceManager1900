import { useState } from "react";
import type { NewCareerState } from "../../game/useNewCareer";
import { useGame } from "../../game/client";
import { useI18n } from "../../i18n";
import { KeepsakePicker } from "./Farewell";
import { KEEPSAKE_NAME, keepsakeEffect } from "./keepsakes";
import { canLeaveKeepsake, isKeepsakeOf } from "./legacyStore";
import { WeeklyPanel } from "./Weekly";
import "./returning.css";

/** Keepsake of an earlier career: shown on every step, because it changes the start. */
function Carry({ c }: { c: NewCareerState }) {
  const { view } = useGame();
  const i18n = useI18n();
  const { pick } = i18n;
  const [choosing, setChoosing] = useState(false);
  const mayChoose = !!view && !c.isNewPlayer && canLeaveKeepsake(view);
  if (!c.keepsake && !mayChoose) return null;
  const isMine = mayChoose && isKeepsakeOf(c.keepsake, view);
  return (
    <section className="ret-box" aria-label={pick("Önceki kariyerden hatıra|Keepsake of an earlier career")}>
      {c.keepsake && (
        <label className="ret-check">
          <input type="checkbox" checked={c.carry} onChange={(e) => c.setCarry(e.target.checked)} />
          <span>
            <b>
              {pick("Yanına al:|Take along:")} {pick(KEEPSAKE_NAME[c.keepsake.kind])}
            </b>
            <small>
              {c.keepsake.lab} · 1900–{c.keepsake.year}. {keepsakeEffect(c.keepsake.kind, i18n)}
            </small>
          </span>
        </label>
      )}
      {mayChoose && c.step === 0 && !choosing && (
        <button type="button" className="ret-link" onClick={() => setChoosing(true)}>
          {isMine
            ? pick("Hatırayı değiştir|Change the keepsake")
            : pick("Şimdiki kariyerinden bir hatıra seç|Choose a keepsake from the current career")}
        </button>
      )}
      {mayChoose && c.step === 0 && choosing && <KeepsakePicker view={view} />}
    </section>
  );
}

/** Weekly challenge and keepsake in the new-career flow, in both interfaces. */
export function NewCareerExtras({ c }: { c: NewCareerState }) {
  const { room } = useGame();
  if (room) return null;
  return (
    <div className="ret-extras">
      {c.science && <Carry c={c} />}
      {c.step === 0 && !c.isNewPlayer && <WeeklyPanel c={c} />}
    </div>
  );
}
