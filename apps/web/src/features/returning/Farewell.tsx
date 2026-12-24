import { useState } from "react";
import { Share2 } from "lucide-react";
import type { View } from "../../../../../packages/engine";
import { Card } from "../../components/ui";
import { useGame, useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { careerCard, careerText } from "./card";
import { Dialog } from "./Dialog";
import { KEEPSAKE_NAME, KEEPSAKES, keepsakeEffect } from "./keepsakes";
import { canLeaveKeepsake, chooseKeepsake, isKeepsakeOf, keepsakeFrom, RETIRE_PAPERS, useKeepsake } from "./legacyStore";
import { ShareCard, siteAddress } from "./ShareCard";
import "./returning.css";

function CareerShare() {
  const g = useView();
  const i18n = useI18n();
  const data = careerCard(g.view, g.opening?.departments, i18n);
  return <ShareCard data={data} text={careerText(data, siteAddress())} />;
}

/** Opens the career card in a dialog (annual report, career page, end of the game). */
export function CareerShareButton() {
  const { room } = useGame();
  const { pick } = useI18n();
  const [open, setOpen] = useState(false);
  if (room) return null;
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        <Share2 size={16} aria-hidden /> {pick("Kariyer kartı|Career card")}
      </button>
      {open && (
        <Dialog id="ret-card-title" title={pick("Kariyer kartı|Career card")} onClose={() => setOpen(false)}>
          <CareerShare />
        </Dialog>
      )}
    </>
  );
}

/** One of four small things for the next career. */
export function KeepsakePicker({ view }: { view: View }) {
  const i18n = useI18n();
  const { pick } = i18n;
  const chosen = useKeepsake();
  const mine = chosen && isKeepsakeOf(chosen, view) ? chosen.kind : null;
  return (
    <fieldset className="ret-keepsakes">
      <legend>{pick("Sonraki kariyere tek bir hatıra|One keepsake for the next career")}</legend>
      <p className="hint">
        {pick(
          "Küçük bir destek; oyunu kolaylaştırmaz. Yeni bir hatıra seçersen eskisinin yerini alır.|A small help that does not make the game easy. A new keepsake replaces the old one.",
        )}
      </p>
      {chosen && !mine && (
        <p className="hint">
          {pick("Şu an sakladığın:|Kept now:")} {pick(KEEPSAKE_NAME[chosen.kind])} · {chosen.lab}
        </p>
      )}
      <div className="ret-options">
        {KEEPSAKES.map((kind) => (
          <label key={kind} className={mine === kind ? "on" : ""}>
            <input
              type="radio"
              name="keepsake"
              checked={mine === kind}
              onChange={() => chooseKeepsake(keepsakeFrom(view, kind))}
            />
            <span>
              <b>{pick(KEEPSAKE_NAME[kind])}</b>
              <small>{keepsakeEffect(kind, i18n)}</small>
            </span>
          </label>
        ))}
      </div>
      <p className="hint" role="status">
        {mine && pick("Saklandı. Yeni kariyer kurarken yanında olacak.|Kept. It will be there when you found a new career.")}
      </p>
    </fieldset>
  );
}

/** Share card and keepsake on the career page and at the end of the game. */
export function CareerFarewell() {
  const { view, room } = useView();
  const { pick } = useI18n();
  if (room) return null;
  const picker = canLeaveKeepsake(view) && <KeepsakePicker view={view} />;
  return (
    <Card
      title={view.over ? pick("Bu kariyerden kalanlar|What this career leaves") : pick("Kart ve hatıra|Card and keepsake")}
      action={<CareerShareButton />}
      className="ret-farewell"
    >
      {view.over ? (
        picker
      ) : picker ? (
        <details>
          <summary>{pick("Bu kariyeri emekliye ayırmayı düşünüyorsan|If you are thinking of retiring this career")}</summary>
          {picker}
        </details>
      ) : (
        <p className="hint">
          {format(
            pick(
              "{n} makaleden sonra bu kariyeri emekliye ayırıp yenisine küçük bir hatıra taşıyabilirsin.|After {n} papers you can retire this career and take a small keepsake to a new one.",
            ),
            { n: RETIRE_PAPERS },
          )}
        </p>
      )}
    </Card>
  );
}

/** Framed picture of the earlier institute in the journal of the career that inherited from it. */
export function LegacyFrame() {
  const { opening } = useView();
  const i18n = useI18n();
  const { pick } = i18n;
  const legacy = opening?.legacy;
  if (!legacy) return null;
  return (
    <article className="ret-frame">
      <svg viewBox="0 0 120 84" aria-hidden>
        <rect width="120" height="84" rx="3" fill="#6b4a2b" />
        <rect x="6" y="6" width="108" height="72" fill="#c69a55" />
        <rect x="10" y="10" width="100" height="64" fill="#efe2c4" />
        <path d="M22 66V36L42 26L62 36V66ZM62 66V42H98V66Z" fill="#b79a72" stroke="#5a4330" strokeWidth="1.5" />
        <path d="M28 42H34V49H28ZM50 42H56V49H50ZM68 48H74V55H68ZM80 48H86V55H80ZM38 54H46V66H38Z" fill="#5a4330" />
        <path d="M14 66H106" stroke="#5a4330" strokeWidth="1.5" />
      </svg>
      <div>
        <h3>{pick("Duvardaki çerçeve|The frame on the wall")}</h3>
        <p>
          {legacy.lab} · 1900–{legacy.year}
        </p>
        <p className="hint">
          {pick(KEEPSAKE_NAME[legacy.kind])}. {pick("Eski kurumdan bu odaya gelen tek şey.|The one thing that came here from the old institute.")}
        </p>
      </div>
    </article>
  );
}
