import { chapterGoals, prizeNames, type ChapterRecord } from "../../../../../packages/engine";
import { format, useI18n } from "../../i18n";
import { useView } from "../../game/client";
import { labName, personName } from "../../game/identity";
import { useNames } from "../../screens/common";
import { chapterText, goalText, rivalOf, spanOf } from "./model";
import { editionOf } from "./press";
import { Trophy } from "./Trophy";

const PRIZES_SHOWN = 4;

/** Newspaper front page about a finished chapter, set in the type of its period. */
export function FrontPage({ record: r, id }: { record: ChapterRecord; id?: string }) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const names = useNames();
  const page = editionOf(v, r);
  const lab = labName(v, v.lab.id);
  const rival = rivalOf(r.rival, r.start);
  const best = page.best;
  return (
    <article className="ch-press" data-press={page.style}>
      <header>
        <p className="ch-press-ears">
          <span>{format(pick("Sayı {n}|No. {n}"), { n: r.i + 1 })}</span>
          <span>{day(r.end)}</span>
        </p>
        <p className="ch-press-name">{pick("Bilim Postası|The Science Post")}</p>
        <p className="ch-press-strap">
          {spanOf(r)} · {pick(chapterText(r.i).name)}
        </p>
      </header>
      <h3 id={id}>{format(pick(page.headline.text), { n: page.headline.n, rival: page.headline.rival })}</h3>
      <p className="ch-press-deck">
        {lab} · {format(pick("Hedef {target}, sonuç {n}|Goal {target}, result {n}"), { target: r.target, n: r.count })}
      </p>
      <div className="ch-press-columns">
        <section className="ch-press-lead">
          <figure>
            <Trophy goal={chapterGoals[r.goal]} />
            <figcaption>{pick(goalText(r.goal).name)}</figcaption>
          </figure>
          <p>
            {page.papers
              ? format(pick("Kurum bu dönemde {n} makale yayımladı.|The institute published {n} papers in this period."), { n: page.papers })
              : pick("Kurumdan bu dönemde yeni yayın çıkmadı. Defterler yine de doldu.|No new paper left the institute in this period. The notebooks filled up all the same.")}
          </p>
          {best && (
            <p>
              {pick("En çok ses getiren çalışma|The work most talked about")}: “{names.topic(best.q)}”, {names.journal(best.j)}, {day(best.t)}.{" "}
              {best.priority && pick("Bu soruya ilk olumlu yanıtı o verdi.|It gave the first positive answer to its question.")}
            </p>
          )}
        </section>
        <section>
          <h4>{pick("Karşı masa|Across the table")}</h4>
          <p className="ch-press-score">
            <span>{lab}</span> <b>{r.duel[0]}</b> – <b>{r.duel[1]}</b> <span>{rival.group}</span>
          </p>
          <blockquote>
            “{pick(page.quote)}”
            <footer>{rival.head}</footer>
          </blockquote>
        </section>
        <section>
          <h4>{pick("Kadrodan|From the staff")}</h4>
          {page.author && (
            <p>
              {personName(v, page.author.id)}: {format(pick("{n} makalede imza|{n} papers signed"), { n: page.author.papers })}.
            </p>
          )}
          {page.hired > 0 && <p>{format(pick("Ekibe katılan: {n}|Joined the team: {n}"), { n: page.hired })}.</p>}
          {page.trained > 0 && <p>{format(pick("Tamamlanan eğitim: {n}|Courses given: {n}"), { n: page.trained })}.</p>}
          {!page.author && !page.hired && !page.trained && (
            <p>{pick("Kapıdaki isimler değişmedi.|The names on the door are unchanged.")}</p>
          )}
          {page.prizes.length > 0 && (
            <>
              <h4>{pick("Ödül defteri|Prize list")}</h4>
              <ul>
                {page.prizes.slice(-PRIZES_SHOWN).map((p) => (
                  <li key={p.year + "-" + p.kind}>
                    {p.year} · {pick(prizeNames[p.kind])}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
      <footer className="ch-press-ad">
        <small>{pick("Küçük ilan|Small notice")}</small> {pick(chapterText(r.i).notice)}
      </footer>
    </article>
  );
}
