import { useState } from "react";
import { storyScene, type StoryEntry } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { personName } from "../../game/identity";
import { useI18n } from "../../i18n";
import { chronicle, consequence, mediumNames, openStory, tell } from "./model";

const SHOWN = 5;

function Chapter({ log, entry }: { log: StoryEntry[]; entry: StoryEntry }) {
  const { view } = useView();
  const i18n = useI18n();
  const { pick, day, year, money } = i18n;
  const name = (id: number) => personName(view, id);
  const text = tell(i18n, name, log, entry);
  const cash = (n: number) => n !== 0 && ` (${n > 0 ? "+" : "−"}${money(Math.abs(n))})`;
  const later = consequence(i18n, name, entry);
  return (
    <li>
      <p className="story-when">
        {day(entry.at)} · {pick(mediumNames[storyScene(entry.id).medium])}
      </p>
      <p>{text.body}</p>
      {entry.i < 0 ? (
        <p className="story-chosen">
          {pick(
            "{who} karar verilmeden ekipten ayrıldı, konu kapandı.|{who} left the team before a decision was made, and the matter was closed.",
          ).replace("{who}", name(entry.person!))}
        </p>
      ) : (
        <>
          <p className="story-chosen">
            <span>{entry.lapsed ? pick("Yanıt vermedin, geçerli olan|You did not answer, so this stood") : pick("Kararın|Your decision")}</span>{" "}
            {text.choices[entry.i].label}
            {cash(entry.cash)}
          </p>
          <p>{text.choices[entry.i].done}</p>
        </>
      )}
      {later && (
        <p className="story-later">
          <span>{year(entry.back!.at)}</span> {later}
          {cash(entry.back!.cash)}
        </p>
      )}
    </li>
  );
}

/** What happened, what the player chose, and what came of it. */
export function Chronicle() {
  const { view } = useView();
  const i18n = useI18n();
  const { pick, year } = i18n;
  const [all, showAll] = useState(false);
  const state = view.lab.features?.stories;
  if (!state || (!state.log.length && !state.pending)) return null;
  const chains = chronicle(state);
  const name = (id: number) => personName(view, id);
  return (
    <article className="story-chronicle">
      <h3>{pick("Hikâyeler|Stories")}</h3>
      {state.pending && (
        <button type="button" className="btn btn-primary" onClick={openStory}>
          {pick("Kararını bekleyen|Waiting for your decision")}: {tell(i18n, name, state.log, state.pending).title}
        </button>
      )}
      {(all ? chains : chains.slice(0, SHOWN)).map((chain) => {
        const entries = chain.map((n) => state.log[n]);
        const [first] = entries;
        return (
          <details key={chain[0]}>
            <summary>
              <span className="story-year">{year(first.at)}</span>
              <span>{tell(i18n, name, state.log, first).title}</span>
              {entries.some((e) => e.open) && <small>{pick("sürüyor|ongoing")}</small>}
            </summary>
            <ol>
              {entries.map((entry, n) => (
                <Chapter key={chain[n]} log={state.log} entry={entry} />
              ))}
            </ol>
          </details>
        );
      })}
      {!all && chains.length > SHOWN && (
        <button type="button" className="btn" onClick={() => showAll(true)}>
          {pick("Tüm hikâyeler|All stories")} ({chains.length})
        </button>
      )}
    </article>
  );
}
