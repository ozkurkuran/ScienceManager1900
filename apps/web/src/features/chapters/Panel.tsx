import { chapterCount, chapterGoals, chapterYears } from "../../../../../packages/engine";
import { Card } from "../../components/ui";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { Link } from "../../router";
import { chapterRecords, chapterStanding, chapterText, goalText, rivalOf, rivalWords, type ChapterStanding } from "./model";
import { CloseChapter, GoalState } from "./Home";
import { openChapter } from "./Overlay";
import { Duel, GoalMeter, RivalHost, useTask, useTimeLeft } from "./parts";
import { Shelf } from "./Shelf";
import { Trophy } from "./Trophy";

function RivalPanel({ s }: { s: ChapterStanding }) {
  const { pick, day } = useI18n();
  const rival = rivalOf(s.now.rival, s.now.start);
  return (
    <section className="ch-rival-panel">
      <aside className="ch-rival">
        <span className="ch-seal" aria-hidden>{rival.group[0]}</span>
        <p>
          <strong>
            {pick("Rakip|Rival")}: {rival.head} · {rival.group}
          </strong>
          <RivalHost a={s.now.rival} />
          <span>{pick(rival.manner)}</span>
        </p>
      </aside>
      <Duel s={s} />
      {s.progress && (
        <p className="ch-note">
          {pick("Rakibin sayıları yayımladığı makalelerden gelir.|The rival’s numbers come from its published papers.")}
        </p>
      )}
      {[...s.now.letters].reverse().map((l) => (
        <blockquote key={l.t} className="ch-letter">
          “{pick(rivalWords(s.now.rival, l.phase, l.you, l.them))}”
          <footer>
            {rival.head} · {day(l.t)} · {l.you} – {l.them}
          </footer>
        </blockquote>
      ))}
    </section>
  );
}

function Current({ s }: { s: ChapterStanding }) {
  const { pick, day } = useI18n();
  const task = useTask();
  const left = useTimeLeft();
  const offer = s.now.pick === undefined ? undefined : s.now.offers[s.now.pick];
  return (
    <Card className="ch-current">
      <p className="ch-eyebrow">
        {format(pick("Bölüm {n}|Chapter {n}"), { n: s.index + 1 })} · {s.from}–{s.to} · {left(s.weeksLeft)}
      </p>
      <h2>{pick(chapterText(s.index).name)}</h2>
      <p className="ch-intro">{pick(chapterText(s.index).intro)}</p>
      <div className="ch-current-body">
        <section>
          {offer && s.progress ? (
            <>
              <div className="ch-home-row">
                <Trophy goal={chapterGoals[offer[0]]} />
                <h3>
                  {pick(goalText(offer[0]).name)}
                  <small>{task(offer[0], offer[1])}</small>
                </h3>
                <b className="ch-count">
                  {s.progress.count}
                  <small>/{s.aim}</small>
                </b>
              </div>
              <GoalMeter s={s} />
              <GoalState s={s} />
              <p>{pick(goalText(offer[0]).how)}</p>
              <p className="ch-actions">
                <CloseChapter s={s} />
                <Link className="btn" to={goalText(offer[0]).route}>
                  {pick("İşe koyul|Get to work")}
                </Link>
                {s.changeable && (
                  <button type="button" className="btn" onClick={() => openChapter()}>
                    {pick("Hedefi değiştir|Change the goal")}
                  </button>
                )}
              </p>
              <p className="ch-note">{format(pick("Bölüm sonu: {date}|End of the chapter: {date}"), { date: day(s.now.end) })}</p>
            </>
          ) : (
            <p className="ch-actions">
              <button type="button" className="btn btn-primary" onClick={() => openChapter()}>
                {pick("Hedefini seç|Choose your goal")}
              </button>
            </p>
          )}
        </section>
        <RivalPanel s={s} />
      </div>
    </Card>
  );
}

/** Top of the goals page: the running chapter with its goal and rival. */
export function ChapterPanel() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const s = chapterStanding(v);
  if (s && !v.over) return <Current s={s} />;
  if (v.over || chapterRecords(v).length) return null;
  return (
    <Card className="ch-current">
      <p className="ch-eyebrow">
        {format(pick("Bölüm {n}|Chapter {n}"), { n: 1 })} · {chapterYears[0][0]}–{chapterYears[0][1]}
      </p>
      <h2>{pick(chapterText(0).name)}</h2>
      <p className="ch-intro">
        {pick("İlk makalen yayımlanınca bu bölümün hedefini ve rakibini göreceksin.|When your first paper is published, you will see this chapter’s goal and rival.")}
      </p>
    </Card>
  );
}

/** Finished chapters as front pages, and the ones still to come. */
export function ChapterHistory() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const records = chapterRecords(v);
  const s = chapterStanding(v);
  const ahead = s ? chapterYears.slice(s.index + 1, chapterCount(v)) : [];
  if (!records.length && !ahead.length) return null;
  return (
    <Card title={pick("Bölümler|Chapters")}>
      <Shelf />
      {ahead.length > 0 && !v.over && (
        <details className="ch-ahead">
          <summary>{pick("Sıradaki bölümler|Chapters to come")}</summary>
          <ol start={s!.index + 2}>
            {ahead.map(([from, to], i) => (
              <li key={from}>
                {from}–{to} · {pick(chapterText(s!.index + 1 + i).name)}
              </li>
            ))}
          </ol>
        </details>
      )}
    </Card>
  );
}
