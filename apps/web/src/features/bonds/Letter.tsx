import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { bondBlocked, bondLetter, isInvented, member, type BondLetter, type BondMedium } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { personName } from "../../game/identity";
import { format, useI18n } from "../../i18n";
import { useNames } from "../../screens/common";
import { spell, useLetterTexts } from "./letters";
import {
  awaitsReply, contactName, contactOf, effectsOf, isWoman, lettersOf, onOpenLetter, openLetter, remainsOf, roleOf, senderOf, shortTitle, toneOf,
} from "./model";
import { BLOCKED, MEDIA, UI } from "./strings";
import "./bonds.css";

const MOTIFS = [
  // Pendulum, mountain and star, flask.
  "M20 9V27M20 27a4 4 0 1 0 .1 0M11 9H29",
  "M7 33L17 17L23 26L27 20L34 33ZM29 11v6M26 14h6",
  "M17 10h6M18 10v9l-7 13h18l-7-13v-9M14 27h12",
];

/** A stamp and its postmark; the motif changes with the letter. */
function Stamp({ index, year }: { index: number; year: number }) {
  return (
    <svg className="bond-stamp" viewBox="0 0 92 56" aria-hidden="true">
      <g className="bond-stamp-paper">
        <rect x="46" y="4" width="40" height="46" rx="1" />
        <rect className="bond-stamp-picture" x="50" y="8" width="32" height="38" />
        <path transform="translate(46 5) scale(.98)" d={MOTIFS[index % MOTIFS.length]} />
      </g>
      <g className="bond-postmark">
        <circle cx="38" cy="29" r="20" />
        <circle cx="38" cy="29" r="14" />
        <text x="38" y="32.5">{year}</text>
        <path d="M58 20q5-4 10 0t10 0t10 0M58 28q5-4 10 0t10 0t10 0M58 36q5-4 10 0t10 0t10 0" />
      </g>
    </svg>
  );
}

function Sheet({ r, medium }: { r: BondLetter; medium: BondMedium }) {
  const { view: v } = useView();
  const i18n = useI18n();
  const { pick, day, year, lang } = i18n;
  const names = useNames();
  const texts = useLetterTexts(lang);
  const c = contactOf(v, r.k);
  const spec = bondLetter(r.s);
  const from = senderOf(v, r);
  const tone = toneOf(c);
  const head = member(v.lab.institute, 0).id;
  const greeting = isInvented(head)
    ? format(pick(tone === "fond" ? UI.dear : UI.formal), { name: personName(v, head) })
    : pick(UI.hello);
  const body =
    texts &&
    spell(texts[r.s][0], isWoman(c), {
      ...(r.q === undefined ? {} : { paper: shortTitle(names.topic(r.q)) }),
      ...(r.who === undefined ? {} : { who: contactName(contactOf(v, r.who)) }),
    });
  const left = spec.need === "end" ? remainsOf(v, c, i18n) : [];
  const isWritten = medium === "letter" || medium === "note";
  return (
    <div className={"bond-sheet bond-" + medium} lang={lang}>
      <div className="bond-head">
        {isWritten ? (
          <p className="bond-date">{day(r.t)}</p>
        ) : (
          <dl>
            <div>
              <dt>{pick(medium === "phone" ? UI.caller : UI.from)}</dt>
              <dd>{pick(from.name)}</dd>
            </div>
            <div>
              <dt>{pick(UI.date)}</dt>
              <dd>{day(r.t)}</dd>
            </div>
          </dl>
        )}
        {medium === "letter" && <Stamp index={r.i} year={year(r.t)} />}
      </div>
      {(medium === "letter" || medium === "mail") && <p>{greeting}</p>}
      <p className="bond-body" aria-live="polite">
        {body ?? pick(texts === null ? UI.failed : UI.loading)}
      </p>
      {medium === "letter" && <p className="bond-close">{pick(tone === "fond" ? UI.fond : UI.polite)}</p>}
      {(isWritten || medium === "mail") && <p className="bond-signature">{pick(from.name)}</p>}
      {left.length > 0 && (
        <section className="bond-remains">
          <h3>{pick(UI.remains)}</h3>
          <ul>
            {left.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Replies({ r }: { r: BondLetter }) {
  const g = useView();
  const { view: v } = g;
  const i18n = useI18n();
  const { pick, day, lang } = i18n;
  const texts = useLetterTexts(lang);
  const options = bondLetter(r.s).o;
  if (!options || !texts) return null;
  const label = (x: number) => spell(texts[r.s][x + 1], isWoman(contactOf(v, r.k)));
  if (r.x !== undefined)
    return (
      <p className="bond-answer">
        {r.x < 0 ? (
          pick((r.xt ?? 0) < r.due! ? UI.decided : UI.unanswered)
        ) : (
          <>
            <b>{format(pick(UI.chosen), { date: day(r.xt!) })}</b> {label(r.x)}
          </>
        )}
      </p>
    );
  if (v.over) return null;
  return (
    <section className="bond-replies" aria-label={pick(UI.reply)}>
      <h3>{pick(UI.reply)}</h3>
      {options.map((o, x) => {
        const blocked = bondBlocked(v.lab, v.t, r, x);
        const effects = effectsOf(o, i18n);
        const sentences = effects.filter((e) => e.endsWith("."));
        const changes = effects.filter((e) => !e.endsWith("."));
        return (
          <button
            type="button"
            className="bond-option"
            key={x}
            disabled={g.isBusy || !!blocked}
            onClick={() => g.send({ type: "bond", i: r.i, x })}
          >
            <span>{label(x)}</span>
            {sentences.length > 0 && <small>{sentences.join(" ")}</small>}
            {changes.length > 0 && <small>{changes.join(" · ")}</small>}
            {blocked && <small className="bond-blocked">{pick(BLOCKED[blocked])}</small>}
          </button>
        );
      })}
      <p className="bond-hint">{format(pick(UI.until), { date: day(r.due!) })}</p>
    </section>
  );
}

/** Shows one letter at a time, above whatever screen or dialog is open. */
export function LetterDialog() {
  const g = useView();
  const { view: v } = g;
  const { pick } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const marked = useRef<number>(undefined);
  const [open, setOpen] = useState<number>();
  const letters = lettersOf(v);
  const r = open === undefined ? undefined : letters[open];
  const isNew = !!r && !r.read;
  useEffect(() => onOpenLetter(setOpen), []);
  useEffect(() => {
    const close = () => setOpen(undefined);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);
  useEffect(() => {
    if (r === undefined) return;
    g.setSpeed(0);
    if (!ref.current?.open) ref.current?.showModal();
    ref.current?.scrollTo({ top: 0 });
    // Only a newly chosen letter opens the dialog again.
  }, [open]);
  useEffect(() => {
    // Asked once per letter, so a refused save cannot repeat it for ever.
    if (!isNew || g.isBusy || v.over || marked.current === open) return;
    marked.current = open;
    g.send({ type: "bond", i: open, n: 0 });
  }, [isNew, open, g, v.over]);
  if (!r) return null;
  const from = senderOf(v, r);
  const role = roleOf(v, r, pick);
  const next = letters.find((x) => !x.read && x.i !== r.i);
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="career-modal bond-dialog" aria-labelledby="bond-title" onClose={() => setOpen(undefined)}>
      <header>
        <h2 id="bond-title">
          {pick(MEDIA[from.medium])}
          {role && <small>{role}</small>}
        </h2>
        <button type="button" className="btn" aria-label={pick(UI.close)} onClick={close}>
          <X size={18} />
        </button>
      </header>
      <div className="bond-content">
        <Sheet r={r} medium={from.medium} />
        <Replies r={r} />
        <footer>
          {next && !awaitsReply(r) && (
            <button type="button" className="btn btn-primary" onClick={() => openLetter(next.i)}>
              {pick(UI.next)}
            </button>
          )}
          <button type="button" className="btn" onClick={close}>
            {pick(UI.close)}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
