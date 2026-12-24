import { Check } from "lucide-react";
import { chapterGoals } from "../../../../../packages/engine";
import { useGame } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { chapterText, goalText, rivalOf, type ChapterStanding } from "./model";
import { RivalHost, useTask } from "./parts";
import { Trophy } from "./Trophy";

/** Opening page of a chapter: who the rival is and which of three goals to pursue. */
export function Choice({ s, titleId, done }: { s: ChapterStanding; titleId: string; done: () => void }) {
  const g = useGame();
  const { pick, day } = useI18n();
  const task = useTask();
  const text = chapterText(s.index);
  const rival = rivalOf(s.now.rival, s.now.start);
  const chosen = s.now.auto ? undefined : s.now.pick;
  const choose = (i: number) => {
    if (i !== chosen) g.send({ type: "chapter", x: 0, i });
    done();
  };
  return (
    <div className="ch-choice">
      <p className="ch-eyebrow">
        {format(pick("Bölüm {n}|Chapter {n}"), { n: s.index + 1 })} · {s.from}–{s.to}
      </p>
      <h2 id={titleId}>{pick(text.name)}</h2>
      <p className="ch-intro">{pick(text.intro)}</p>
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
      <h3>{pick("Bu dönem neyin peşinden gideceksin?|What will you pursue in this period?")}</h3>
      <ul className="ch-offers">
        {s.now.offers.map(([goal, target], i) => (
          <li key={goal} data-chosen={i === s.now.pick}>
            <Trophy goal={chapterGoals[goal]} />
            <div>
              <h4>{pick(goalText(goal).name)}</h4>
              <p>
                <strong>{task(goal, target)}</strong>
              </p>
              <p className="ch-how">{pick(goalText(goal).how)}</p>
            </div>
            <button
              type="button"
              className={"btn " + (i === s.now.pick ? "" : "btn-primary")}
              aria-label={pick(goalText(goal).name) + " · " + pick("Bunu seç|Choose this")}
              disabled={g.isBusy || !s.changeable}
              onClick={() => choose(i)}
            >
              {i === s.now.pick ? (
                <>
                  <Check size={16} aria-hidden /> {chosen === i ? pick("Seçili|Chosen") : pick("Bununla kal|Keep this")}
                </>
              ) : (
                pick("Bunu seç|Choose this")
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="ch-note">
        {s.now.pick === undefined
          ? format(pick("Karar vermezsen {n} hafta sonra ilk hedef seçilir.|If you do not decide, the first goal is taken in {n} weeks."), {
              n: s.weeksToDecide,
            }) + " "
          : ""}
        {format(pick("Hedefini {date} tarihine kadar değiştirebilirsin.|You can change your goal until {date}."), { date: day(s.changeUntil) })}
      </p>
      <button type="button" className="btn ch-later" onClick={done}>
        {s.now.pick === undefined ? pick("Sonra karar vereyim|Decide later") : pick("Kapat|Close")}
      </button>
    </div>
  );
}
