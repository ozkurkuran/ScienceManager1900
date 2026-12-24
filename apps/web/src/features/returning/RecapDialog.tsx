import { openPanel } from "../rescue/events";
import { useEffect, useRef, useState } from "react";
import { useDecisionText } from "../../components/DecisionQueue";
import { openUnlock } from "../../components/UnlockTopics";
import { useGame, useView } from "../../game/client";
import { labName } from "../../game/identity";
import type { NextStep } from "../../game/nextStep";
import { careerKey } from "../../game/stageRules";
import { format, useI18n } from "../../i18n";
import { navigate, useRoute, useTutorial } from "../../router";
import { useKindLabel, useNames } from "../../screens/common";
import { Dialog, useQuietMoment } from "./Dialog";
import { absence, awayFor, parseSeen, recapLines, recapOf, type RecapProject } from "./recap";
import { dropRecord, readRecord, writeRecord } from "./storage";
import "./returning.css";

const SEEN = "sm1900.lastSeen";
/** A recap still open when the page reloads for a new release comes back. */
const PENDING = "sm1900.recap";
const HEARTBEAT_MS = 60000;
const SETUP = ["/new", "/start", "/future"];

/** Time away from this career, or null while there is nothing to recall. */
function useAbsence(career: string | null): [number | null, () => void] {
  const [away, setAway] = useState<number | null>(null);
  useEffect(() => {
    if (!career) return;
    const mark = () => {
      if (document.visibilityState === "visible") writeRecord(SEEN, { at: Date.now(), career });
    };
    // Runs when the career opens and when a tab left open comes back.
    const look = () => {
      if (document.visibilityState !== "visible") return;
      const gone = absence(parseSeen(readRecord(SEEN)), career, Date.now());
      const pending = readRecord(PENDING, "session") as { career?: unknown; away?: unknown } | null;
      const kept = pending?.career === career && typeof pending.away === "number" ? pending.away : null;
      const next = gone ?? kept;
      if (next !== null) {
        writeRecord(PENDING, { career, away: next }, "session");
        setAway(next);
      } else setAway(null);
      mark();
    };
    look();
    const timer = setInterval(mark, HEARTBEAT_MS);
    document.addEventListener("visibilitychange", look);
    window.addEventListener("pagehide", mark);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
      window.removeEventListener("pagehide", mark);
    };
  }, [career]);
  return [
    away,
    () => {
      dropRecord(PENDING, "session");
      setAway(null);
    },
  ];
}

const UNIT = {
  hour: "{n} saat|{n} hours",
  oneDay: "bir gün|one day",
  day: "{n} gün|{n} days",
  month: "{n} ay|{n} months",
} as const;
const STEP: Record<Exclude<NextStep["kind"], "advance">, string> = {
  submit: "Makaleni gönder|Submit your paper",
  resume: "Duran projeyi sürdür|Resume the paused project",
  start: "Yeni araştırma başlat|Start new research",
  unlock: "Yeni konu aç|Open new topics",
  trim: "Bütçeyi dengele|Balance the budget",
  rescue: "Alacaklılara cevap ver|Answer the creditors",
};
const TIME = "Zamanı ilerlet|Let time run";

function useProjectLine() {
  const { view: v } = useView();
  const { pick } = useI18n();
  return (p: RecapProject) => {
    if (p.status === "ready") return pick("gönderilmeye hazır|ready to submit");
    if (p.status === "review")
      return format(pick("hakemde, yaklaşık {n} hafta|in review, weeks to go: about {n}"), { n: Math.max(1, p.due! - v.t) });
    const readings = format(pick("ölçüm {n}/{m}|readings {n}/{m}"), { n: p.done, m: p.needed });
    return p.status === "paused" ? pick("duraklatıldı|paused") + " · " + readings : readings;
  };
}

function RecapBody({ away, close }: { away: number; close: () => void }) {
  const g = useView();
  const { view: v } = g;
  const { pick, day, dayShort } = useI18n();
  const names = useNames();
  const kind = useKindLabel();
  const decisionText = useDecisionText();
  const projectLine = useProjectLine();
  const recap = recapOf(v, g.acts);
  const { n, unit } = awayFor(away);
  const { step } = recap;
  const lines = recapLines(v, pick);
  // Waiting costs a decision its deadline, so it comes before letting time run.
  const decision = !step || step.kind === "advance" ? recap.decisions[0] : undefined;
  const go = () => {
    close();
    if (decision) navigate(decision.options.find((o) => o.route)?.route ?? "/");
    else if (!step || step.kind === "advance") navigate("/");
    else if (step.kind === "unlock") openUnlock();
    else if (step.kind === "trim") openPanel("budget");
    else if (step.kind === "rescue") openPanel("rescue");
    else if (step.kind === "submit") navigate(`/research/${step.q}?tab=publish`);
    else navigate(step.kind === "resume" ? `/research/${step.q}` : `/research/new/${step.q}`);
  };
  return (
    <>
      <p className="ret-date">
        <strong>{day(v.t)}</strong>
        <span>{labName(v, 0)}</span>
      </p>
      <p>
        {format(pick("Son gelişinden bu yana {time} geçti. Laboratuvarda zaman durdu, hiçbir şey kaçırmadın.|It has been {time} since your last visit. Time stood still in the laboratory; you missed nothing."), {
          time: format(pick(UNIT[unit === "day" && n === 1 ? "oneDay" : unit]), { n }),
        })}
      </p>
      {recap.projects.length > 0 && (
        <section>
          <h3>{pick("Süren işler|Work in progress")}</h3>
          <ul className="ret-list">
            {recap.projects.map((p) => (
              <li key={p.q}>
                <b>{names.topic(p.q)}</b>
                <span>{projectLine(p)}</span>
                {(p.status === "active" || p.status === "paused") && (
                  <span className="ret-bar" aria-hidden>
                    <i style={{ scale: `${p.done / Math.max(1, p.needed)} 1` }} />
                  </span>
                )}
              </li>
            ))}
            {recap.moreProjects > 0 && <li>{format(pick("ve {n} proje daha|more projects: {n}"), { n: recap.moreProjects })}</li>}
          </ul>
        </section>
      )}
      {recap.news.length > 0 && (
        <section>
          <h3>{pick("Son olanlar|What happened last")}</h3>
          <ul className="ret-list">
            {recap.news.map((item) => (
              <li key={item.id}>
                <b>
                  {kind.news(item.kind)}
                  {item.q >= 0 && " · " + names.topic(item.q)}
                </b>
                <span>{dayShort(item.arrival)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(recap.decisions.length > 0 || lines.length > 0) && (
        <section>
          <h3>{pick("Kararını bekleyenler|Waiting for your decision")}</h3>
          <ul className="ret-list">
            {recap.decisions.map((d) => (
              <li key={d.id}>
                <b>{decisionText(d).title}</b>
              </li>
            ))}
            {recap.moreDecisions > 0 && <li>{format(pick("ve {n} karar daha|more decisions: {n}"), { n: recap.moreDecisions })}</li>}
            {lines.map((line) => (
              <li key={line}>
                <b>{line}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="ret-next">
        <p>
          {pick("Sıradaki adım:|Next step:")}{" "}
          {decision ? (
            <b>{decisionText(decision).title}</b>
          ) : !step || step.kind === "advance" ? (
            <b>{pick(TIME)}</b>
          ) : (
            <>
              <b>{pick(STEP[step.kind])}</b>
              {"q" in step && " · " + names.topic(step.q)}
            </>
          )}
        </p>
        <button type="button" className="btn btn-primary" data-first onClick={go}>
          {pick("Devam et|Continue")}
        </button>
      </div>
    </>
  );
}

/** "Kaldığın yer": where the career stood, after a real break. */
export function RecapDialog() {
  const { view: v, opening, isNewPlayer, isBlocked } = useGame();
  const { pick } = useI18n();
  const route = useRoute();
  const tutorial = useTutorial();
  const playing = !!v && !!opening && v.t > 0 && !v.over && !isNewPlayer && !isBlocked;
  const [away, close] = useAbsence(playing ? careerKey(opening.seed, v.identity) : null);
  const start = useRef(v?.t);
  if (away === null) start.current = v?.t;
  const wanted = away !== null && playing && !tutorial && !SETUP.includes(route) && start.current === v.t;
  // A player who already moved on does not need the reminder any more.
  const movedOn = away !== null && !!v && start.current !== v.t;
  useEffect(() => {
    if (movedOn) close();
  }, [movedOn]);
  const quiet = useQuietMoment(wanted);
  if (!wanted || !quiet) return null;
  return (
    <Dialog id="ret-recap-title" title={pick("Kaldığın yer|Where you left off")} onClose={close}>
      <RecapBody away={away} close={close} />
    </Dialog>
  );
}
