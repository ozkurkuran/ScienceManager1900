import { useState, type ReactNode } from "react";
import { bondState, type BondLetter } from "../../../../../packages/engine";
import { Card } from "../../components/ui";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useTutorial } from "../../router";
import { LetterDialog } from "./Letter";
import { awaitsReply, lettersOf, openLetter, roleOf, senderOf } from "./model";
import { PersonLine } from "./People";
import { MEDIA, UI } from "./strings";
import "./bonds.css";

/** Card on the home screen, in both interfaces; null while there is nothing to read or answer. */
export function BondsHome(): ReactNode {
  const { view: v, room } = useView();
  const { pick } = useI18n();
  const isTutorial = useTutorial();
  if (room || isTutorial || v.over || !v.renewed) return null;
  const letters = lettersOf(v);
  const unread = letters.filter((r) => !r.read);
  const asking = letters.find(awaitsReply);
  const r = asking ?? unread.at(-1);
  if (!r) return null;
  const others = unread.filter((x) => x !== r).length;
  const name = pick(senderOf(v, r).name);
  return (
    <Card>
      <div className="bond-home">
        <svg viewBox="0 0 40 28" aria-hidden="true">
          <path d="M1 1H39V27H1Z" />
          <path d="M1 1L20 16L39 1M1 27L15 12M39 27L25 12" />
          <circle cx="20" cy="16" r="4" />
        </svg>
        <div>
          <h2>{pick(UI.post)}</h2>
          <p>
            {format(pick(r === asking && r.read ? UI.waiting : UI.wrote), { name })}
            {others > 0 && <> {format(pick(UI.others), { n: others })}</>}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openLetter(r.i)}>
          {pick(r === asking && r.read ? UI.answer : UI.read)}
        </button>
      </div>
    </Card>
  );
}

const RECENT = 6;

function Row({ r }: { r: BondLetter }) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const from = senderOf(v, r);
  const role = roleOf(v, r, pick);
  const mark = awaitsReply(r) ? UI.awaits : r.read ? undefined : UI.unread;
  return (
    <li>
      <button type="button" className={"bond-row" + (r.read ? "" : " bond-new")} onClick={() => openLetter(r.i)}>
        <span>
          <b>{pick(from.name)}</b>
          {role && <small>{role}</small>}
        </span>
        <span>
          <small>
            {pick(MEDIA[from.medium])} · {day(r.t)}
          </small>
          {mark && <em>{pick(mark)}</em>}
        </span>
      </button>
    </li>
  );
}

/** Section of the institute journal dialog. */
export function BondsJournal(): ReactNode {
  const { view: v } = useView();
  const { pick } = useI18n();
  const [isOpen, setOpen] = useState(false);
  const s = bondState(v.lab);
  if (!s) return null;
  const letters = [...s.letters].reverse();
  const left = s.contacts.filter((c) => c.away !== undefined && c.status !== "near" && c.status !== "circle").reverse();
  const hasRival = left.some((c) => c.status === "rival");
  return (
    <article className="bond-journal">
      <h3>{pick(UI.letters)}</h3>
      {letters.length === 0 && <p>{pick(UI.none)}</p>}
      <ul>
        {letters.slice(0, RECENT).map((r) => (
          <Row key={r.i} r={r} />
        ))}
      </ul>
      {letters.length > RECENT && (
        <details>
          <summary>{format(pick(UI.older), { n: letters.length - RECENT })}</summary>
          <ul>
            {letters.slice(RECENT).map((r) => (
              <Row key={r.i} r={r} />
            ))}
          </ul>
        </details>
      )}
      {left.length > 0 && (
        <details open={isOpen} onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary>{format(pick(UI.known), { n: left.length })}</summary>
          {isOpen && left.map((c) => <PersonLine key={c.k} c={c} />)}
          {hasRival && <p className="hint">{pick(UI.rivals)}</p>}
        </details>
      )}
    </article>
  );
}

/** Mounted once beside the career dialogs: own dialogs, finales, sounds. */
export function BondsOverlay(): ReactNode {
  return <LetterDialog />;
}
