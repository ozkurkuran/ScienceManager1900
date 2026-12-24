import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  storyOptions,
  storyScene,
  storyStakes,
  type StoriesState,
  type StoryEntry,
  type StoryPending,
} from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { personName } from "../../game/identity";
import { useI18n } from "../../i18n";
import { atStake, effects, mediumNames, tell, type Effect } from "./model";
import { storyTexts } from "./text/all";

export function Effects({ list }: { list: Effect[] }) {
  return list.map((e) => (
    <span key={e.text} className="story-effect" data-tone={e.tone}>
      {e.text}
    </span>
  ));
}

function Choices({ state, pending }: { state: StoriesState; pending: StoryPending }) {
  const g = useView();
  const i18n = useI18n();
  const { pick, day } = i18n;
  const lab = g.view.lab;
  const name = (id: number) => personName(g.view, id);
  const text = tell(i18n, name, state.log, pending);
  const who = pending.person === undefined ? undefined : name(pending.person);
  const options = storyOptions(lab, pending);
  return (
    <>
      <p className="story-body">{text.body}</p>
      <div className="story-choices" role="group" aria-label={pick("Kararın|Your decision")}>
        {options.map(({ choice, now: stakes, cash, affordable }, i) => {
          const now = effects(i18n, stakes, cash, who);
          const later = atStake(i18n, choice, pending.person);
          return (
            <button
              key={i}
              type="button"
              className="story-choice"
              disabled={g.isBusy || !affordable}
              onClick={() => g.send({ type: "story", n: pending.at, i })}
            >
              <strong>{text.choices[i].label}</strong>
              <span className="story-effects">
                {now.length ? <Effects list={now} /> : <span className="story-effect">{pick("Bugün bir bedeli yok|No cost today")}</span>}
              </span>
              {later.length > 0 && (
                <small>
                  {pick("İleride etkilenebilir|May matter later")}: {later.join(", ")}
                </small>
              )}
              {!affordable && <small className="story-warning">{pick("Kasadaki para yetmiyor.|Not enough money.")}</small>}
            </button>
          );
        })}
      </div>
      <p className="story-deadline">
        {pick("Son gün|Deadline")}: {day(pending.due)}. {pick("Yanıt vermezsen şu karar geçerli olur|If you do not answer, this will stand")}:{" "}
        <em>{text.choices[storyScene(pending.id).lapse].label}</em>
      </p>
    </>
  );
}

function Outcome({ state, entry, close }: { state: StoriesState; entry: StoryEntry; close: () => void }) {
  const g = useView();
  const i18n = useI18n();
  const { pick } = i18n;
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const name = (id: number) => personName(g.view, id);
  const text = tell(i18n, name, state.log, entry).choices[entry.i];
  const now = effects(
    i18n,
    storyStakes(storyScene(entry.id).choices[entry.i].now, entry.person),
    entry.cash,
    entry.person === undefined ? undefined : name(entry.person),
  );
  return (
    <>
      <p className="story-chosen">
        <span>{pick("Kararın|Your decision")}</span> {text.label}
      </p>
      <p className="story-body" ref={ref} tabIndex={-1} role="status">
        {text.done}
      </p>
      {now.length > 0 && (
        <p className="story-effects">
          <Effects list={now} />
        </p>
      )}
      {entry.open && <p className="story-deadline">{pick("Bu hikâye burada bitmedi.|This story is not over yet.")}</p>}
      <button type="button" className="btn btn-primary" onClick={close}>
        {pick("Çalışmaya dön|Back to work")}
      </button>
    </>
  );
}

/** One scene as a letter, a telegram, a cutting, a note or an e-mail. */
export function StoryDialog({ onClose }: { onClose: () => void }) {
  const { view } = useView();
  const { pick, day, lang } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const state = view.lab.features!.stories!;
  // The scene stays on screen after the answer, until the player closes it.
  const [{ scene, index }] = useState(() => ({ scene: state.pending!, index: state.log.length }));
  const answered = state.log[index];
  const gone = answered ? answered.id !== scene.id || answered.i < 0 : state.pending?.at !== scene.at;
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  // Another career was loaded, or the person left while the letter lay open.
  useEffect(() => {
    if (gone) onClose();
  }, [gone, onClose]);
  if (gone) return null;
  const close = () => ref.current?.close();
  const medium = storyScene(scene.id).medium;
  const { title } = storyTexts(lang)[scene.id];
  return (
    <dialog ref={ref} className="story-modal" data-medium={medium} onClose={onClose} aria-labelledby="story-title">
      <header>
        <p className="story-medium">
          <span>{pick(mediumNames[medium])}</span>
          <time>{day(scene.at)}</time>
        </p>
        <button type="button" className="story-close" aria-label={pick("Kapat|Close")} onClick={close}>
          <X size={18} />
        </button>
      </header>
      <div className="story-sheet">
        <h2 id="story-title">{title}</h2>
        {answered ? (
          <Outcome state={state} entry={answered} close={close} />
        ) : (
          <Choices state={state} pending={scene} />
        )}
      </div>
    </dialog>
  );
}
