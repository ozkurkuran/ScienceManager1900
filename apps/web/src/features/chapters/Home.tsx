import { ArrowRight, Mail } from "lucide-react";
import { chapterGoals } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { Link, useTutorial } from "../../router";
import { chapterStanding, chapterText, rivalOf, rivalWords, type ChapterStanding } from "./model";
import { openChapter } from "./Overlay";
import { Duel, GoalMeter, useTask, useTimeLeft } from "./parts";
import { Trophy } from "./Trophy";

/** A letter stays on the home card this long. */
const LETTER_WEEKS = 10;

export function CloseChapter({ s }: { s: ChapterStanding }) {
  const g = useView();
  const { pick } = useI18n();
  if (!s.closable) return null;
  return (
    <button type="button" className="btn btn-primary" disabled={g.isBusy} onClick={() => g.send({ type: "chapter", x: 1 })}>
      {pick("Bölümü kapat, törene geç|Close the chapter and celebrate")}
    </button>
  );
}

/** What the number means now: still to go, or the further mark once the goal is met. */
export function GoalState({ s }: { s: ChapterStanding }) {
  const { pick } = useI18n();
  if (!s.progress || !s.reached) return null;
  return (
    <p className="ch-state">
      {format(pick("Hedef tamam. Sıradaki işaret {n}.|Goal reached. The next mark is {n}."), { n: s.aim })}
    </p>
  );
}

/** Card on the home screen, in both interfaces; null before the first paper. */
export function ChaptersHome() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const task = useTask();
  const left = useTimeLeft();
  const tutorial = useTutorial();
  const s = chapterStanding(v);
  if (!s || tutorial || v.over) return null;
  const offer = s.now.pick === undefined ? undefined : s.now.offers[s.now.pick];
  const letter = s.now.letters.at(-1);
  const rival = rivalOf(s.now.rival, s.now.start);
  return (
    <section className="card ch-home" aria-labelledby="ch-home-title">
      <p className="ch-eyebrow">
        {format(pick("Bölüm {n}|Chapter {n}"), { n: s.index + 1 })} · {s.from}–{s.to} · {left(s.weeksLeft)}
      </p>
      <div className="ch-home-row">
        {offer && <Trophy goal={chapterGoals[offer[0]]} />}
        <h2 id="ch-home-title">{offer ? task(offer[0], offer[1]) : pick(chapterText(s.index).name)}</h2>
        {s.progress && (
          <b className="ch-count">
            {s.progress.count}
            <small>/{s.aim}</small>
          </b>
        )}
      </div>
      {offer ? (
        <>
          <GoalMeter s={s} />
          <GoalState s={s} />
          <Duel s={s} />
        </>
      ) : (
        <p>{pick(chapterText(s.index).intro)}</p>
      )}
      {letter && v.t - letter.t <= LETTER_WEEKS && (
        <blockquote className="ch-letter">
          <Mail size={15} aria-hidden /> “{pick(rivalWords(s.now.rival, letter.phase, letter.you, letter.them))}”
          <footer>{rival.head}</footer>
        </blockquote>
      )}
      <p className="ch-actions">
        <CloseChapter s={s} />
        {!offer && (
          <button type="button" className="btn btn-primary" onClick={() => openChapter()}>
            {pick("Hedefini seç|Choose your goal")}
          </button>
        )}
        <Link to="/goals">
          {pick("Bölüm ayrıntısı|Chapter details")} <ArrowRight size={14} aria-hidden />
        </Link>
      </p>
    </section>
  );
}
