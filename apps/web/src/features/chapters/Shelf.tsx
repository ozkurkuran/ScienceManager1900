import { chapterGoals, type ChapterRecord } from "../../../../../packages/engine";
import { useGame, useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { chapterRecords, goalText, rivalOf, spanOf } from "./model";
import { openChapter } from "./Overlay";
import { editionOf } from "./press";
import { Trophy } from "./Trophy";

function Issue({ record: r, index }: { record: ChapterRecord; index: number }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const page = editionOf(v, r);
  return (
    <li>
      <button type="button" className="ch-issue" data-press={page.style} onClick={() => openChapter(index)}>
        <span className="ch-issue-name">{pick("Bilim Postası|The Science Post")}</span>
        <span className="ch-issue-date">{spanOf(r)}</span>
        <strong>{format(pick(page.headline.text), { n: r.count, rival: rivalOf(r.rival, r.start).group })}</strong>
        <span className="ch-issue-foot" data-met={r.level >= 2}>
          <Trophy goal={chapterGoals[r.goal]} />
          {pick(goalText(r.goal).name)} · {r.count}/{r.target}
        </span>
      </button>
    </li>
  );
}

/** Front pages of the finished chapters, newest first. */
export function Shelf() {
  const { view: v } = useView();
  const records = chapterRecords(v);
  if (!records.length) return null;
  return (
    <ul className="ch-shelf">
      {records.map((r, i) => <Issue key={r.end} record={r} index={i} />).reverse()}
    </ul>
  );
}

/** Section of the institute journal dialog. */
export function ChaptersJournal() {
  const g = useGame();
  const { pick } = useI18n();
  if (!g.view || !chapterRecords(g.view).length) return null;
  return (
    <article>
      <h3>{pick("Birinci sayfalar|Front pages")}</h3>
      <Shelf />
    </article>
  );
}
