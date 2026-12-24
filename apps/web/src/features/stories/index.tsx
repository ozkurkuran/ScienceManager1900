import { useCallback, useEffect, useState, type ReactNode } from "react";
import { storyScene } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { personName } from "../../game/identity";
import { useI18n } from "../../i18n";
import { useTutorial } from "../../router";
import { Chronicle } from "./Chronicle";
import { consequence, echoEffects, lastNews, mediumNames, openStory, tell } from "./model";
import { useStoryRead } from "./read";
import { Effects, StoryDialog } from "./StoryDialog";
import "./stories.css";

/** A consequence stays on the home screen at most this long. */
const FRESH_WEEKS = 26;

/** One slip: the waiting decision, or the latest consequence until it is put away. */
export function StoriesHome(): ReactNode {
  const g = useView();
  const i18n = useI18n();
  const { pick, day } = i18n;
  const tutorial = useTutorial();
  const [read, putAway] = useStoryRead();
  const { view } = g;
  const state = view.lab.features?.stories;
  if (!state || g.room || view.over || tutorial) return null;
  const name = (id: number) => personName(view, id);
  const { pending, log } = state;
  if (pending) {
    const medium = storyScene(pending.id).medium;
    return (
      <section className="story-slip" data-medium={medium} aria-labelledby="story-slip-title">
        <p className="story-when">
          {pick(mediumNames[medium])} · {pick("Son gün|Deadline")}: {day(pending.due)}
        </p>
        <h2 id="story-slip-title">{tell(i18n, name, log, pending).title}</h2>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            g.setSpeed(0);
            openStory();
          }}
        >
          {pick("Oku ve karar ver|Read and decide")}
        </button>
      </section>
    );
  }
  const latest = log.reduce<(typeof log)[number] | undefined>(
    (best, e) => (lastNews(e) > (best ? lastNews(best) : -1) ? e : best),
    undefined,
  );
  if (!latest || lastNews(latest) <= read || view.t - lastNews(latest) > FRESH_WEEKS) return null;
  const text = tell(i18n, name, log, latest);
  const back = latest.back;
  const changes = echoEffects(i18n, latest, latest.person === undefined ? undefined : name(latest.person));
  return (
    <section className="story-slip" data-echo aria-labelledby="story-slip-title">
      <p className="story-when">
        {day(lastNews(latest))} · {back ? pick("Eski bir karardan haber|News of an old decision") : pick("Yanıt süresi doldu|Time to answer ran out")}
      </p>
      <h2 id="story-slip-title">{text.title}</h2>
      <p>
        {back ? consequence(i18n, name, latest) : `${text.choices[latest.i].label}. ${text.choices[latest.i].done}`}
      </p>
      {changes.length > 0 && (
        <p className="story-effects">
          <Effects list={changes} />
        </p>
      )}
      <button type="button" className="btn" onClick={() => putAway(lastNews(latest))}>
        {pick("Dosyaya kaldır|File it away")}
      </button>
    </section>
  );
}

/** Section of the institute journal dialog. */
export function StoriesJournal(): ReactNode {
  return <Chronicle />;
}

export function StoriesOverlay(): ReactNode {
  const { view } = useView();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const waiting = !!view.lab.features?.stories?.pending;
  useEffect(() => {
    const show = () => {
      if (!waiting) return;
      // The journal has a button for this too: one dialog at a time.
      document.querySelector<HTMLDialogElement>(".career-modal[open]")?.close();
      setOpen(true);
    };
    window.addEventListener("sm1900:story", show);
    window.addEventListener("hashchange", close);
    return () => {
      window.removeEventListener("sm1900:story", show);
      window.removeEventListener("hashchange", close);
    };
  }, [waiting, close]);
  return open ? <StoryDialog onClose={close} /> : null;
}
