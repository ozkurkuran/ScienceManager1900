import { chapterGoals, type ChapterRecord } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { labName } from "../../game/identity";
import { format, useI18n } from "../../i18n";
import { goalText, spanOf } from "./model";
import { useTask } from "./parts";
import { Trophy } from "./Trophy";

function Rewards({ r }: { r: ChapterRecord }) {
  const { pick, money } = useI18n();
  if (!r.money && !r.rep) return null;
  return (
    <ul className="ch-rewards">
      {r.money > 0 && (
        <li>
          {pick("Ödenek|Grant")} <b>+{money(r.money)}</b>
        </li>
      )}
      {r.rep > 0 && (
        <li>
          {pick("İtibar|Reputation")} <b>+{r.rep}</b>
        </li>
      )}
      <li>{pick("Ekibin morali yükseldi|The team’s spirits are up")}</li>
    </ul>
  );
}

/** Award evening for a reached goal, or a quiet word when it was missed. */
export function Ceremony({ record: r, titleId }: { record: ChapterRecord; titleId: string }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const task = useTask();
  if (r.level < 2)
    return (
      <div className="ch-quiet">
        <p className="ch-eyebrow">{spanOf(r)}</p>
        <h2 id={titleId}>{pick("Defterin son sayfası|The last page of the notebook")}</h2>
        <p className="ch-goal-line">{task(r.goal, r.target)}</p>
        <p className="ch-tally">{format(pick("Sonuç: {n} / {target}|Result: {n} / {target}"), { n: r.count, target: r.target })}</p>
        <p>
          {r.level === 1
            ? pick("Yolun yarısı geride kaldı. Akademi bu emeği küçük bir ödenekle destekliyor.|Half the way lies behind you. The academy supports the effort with a small grant.")
            : pick("Bu hedef tutmadı. Bulduğun her şey hâlâ defterlerinde ve ekibin yarın sabah yine burada olacak.|This goal was not met. Everything you found is still in the notebooks, and your team will be here again tomorrow.")}
        </p>
        <Rewards r={r} />
      </div>
    );
  const trophy = goalText(r.goal).trophy;
  return (
    <div className="ch-gala">
      <p className="ch-eyebrow">{pick("Akademi salonu, ödül gecesi|Academy hall, award night")}</p>
      <h2 id={titleId}>{pick(trophy)}</h2>
      <div className="ch-stage">
        <Trophy goal={chapterGoals[r.goal]} />
        <p className="ch-plaque">
          {labName(v, v.lab.id)}
          <small>
            {pick(goalText(r.goal).name)} · {spanOf(r)}
          </small>
        </p>
      </div>
      <p className="ch-speech">
        “
        {r.level === 3
          ? pick("Hedefi tutmakla kalmadılar, çıtayı da yerinden oynattılar.|They did not only reach the mark. They moved it.")
          : pick("Bu salonda çok söz verildi, azı tutuldu. Bu gece tutulan bir sözü kutluyoruz.|Many promises have been made in this hall and few were kept. Tonight we honour one that was.")}
        ” <span>{pick("Akademi başkanı|The president of the academy")}</span>
      </p>
      <p className="ch-seats">
        {pick("Ön sırayı ekibin doldurdu.|Your team fills the front row.")}
      </p>
      <Rewards r={r} />
      <p className="ch-note">{pick("Ödül laboratuvarının rafına kondu.|The award now stands on your laboratory shelf.")}</p>
    </div>
  );
}
