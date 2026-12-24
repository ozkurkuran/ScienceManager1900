import { bondState, isInvented, member, type BondContact } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useNames } from "../../screens/common";
import {
  contactName, contactOf, lettersOf, momentsOf, openLetter, recordOfSlot, senderOf, shortTitle, warmthText, whereText,
} from "./model";
import { MEDIA, UI } from "./strings";
import { voiceOf } from "./voices";
import "./bonds.css";

/** Buttons for everything one person has written. */
export function LettersFrom({ k }: { k: number }) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const list = lettersOf(v).filter((r) => r.k === k);
  if (!list.length) return null;
  return (
    <details className="bond-from">
      <summary>{format(pick(UI.fromYou), { n: list.length })}</summary>
      <ul>
        {list.map((r) => (
          <li key={r.i}>
            <button type="button" className="bond-link" onClick={() => openLetter(r.i)}>
              {pick(MEDIA[senderOf(v, r).medium])} · {day(r.t)}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

const SHOWN = 3;

/** What the lab and one member of staff have been through together. */
export function BondStrip({ slot }: { slot: number }) {
  const { view: v } = useView();
  const { pick, year } = useI18n();
  const names = useNames();
  const record = recordOfSlot(v, slot);
  if (!record) return null;
  const moments = momentsOf(record);
  if (!moments.length) return null;
  const line = (m: (typeof moments)[number]) => (
    <li key={m.t + m.text}>
      <span className="mono">{year(m.t)}</span>{" "}
      {format(pick(m.text), { paper: m.q === undefined ? "" : shortTitle(names.topic(m.q)) })}
    </li>
  );
  const c = record.k === undefined ? undefined : contactOf(v, record.k);
  const latest = moments.slice(-SHOWN);
  const earlier = moments.slice(0, -SHOWN);
  return (
    <section className="bond-strip">
      <h3>
        {pick(UI.history)}
        {c && slot !== 0 && <small>{pick(warmthText(c))}</small>}
      </h3>
      {earlier.length > 0 ? (
        <details>
          <summary>
            <ol>{latest.map(line)}</ol>
          </summary>
          <ol>{earlier.map(line)}</ol>
        </details>
      ) : (
        <ol>{latest.map(line)}</ol>
      )}
      {c && <LettersFrom k={c.k} />}
    </section>
  );
}

/** Name, present post and letters of one student in the genealogy. */
export function StudentBond({ id }: { id: number }) {
  const { view: v } = useView();
  const c = bondState(v.lab)?.contacts.find((x) => x.student === id);
  return c ? <PersonLine c={c} /> : null;
}

/** One invented person: who they are, where they are now, how things stand. */
export function PersonLine({ c }: { c: BondContact }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  return (
    <div className="bond-person">
      <p>
        <strong>{contactName(c)}</strong> · {whereText(v, c, pick)}
        {c.status !== "gone" && <> · {pick(warmthText(c))}</>}
        {c.sentBy !== undefined && <> · {format(pick(UI.sentBy), { name: contactName(contactOf(v, c.sentBy)) })}</>}
      </p>
      <LettersFrom k={c.k} />
    </div>
  );
}

/** Journal notes: invented people speak, real scientists only have their record. */
export function TeamVoice({ slot }: { slot: number }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const voice = voiceOf(v, slot);
  const isReal = !isInvented(member(v.lab.institute, slot).id);
  return (
    <>
      {voice.line && (
        <blockquote>
          {format(pick(voice.line), { paper: voice.q === undefined ? "" : shortTitle(names.topic(voice.q)) })}
        </blockquote>
      )}
      {isReal && <p className="hint">{pick(UI.realNote)}</p>}
      <BondStrip slot={slot} />
    </>
  );
}
