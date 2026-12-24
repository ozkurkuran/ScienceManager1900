import { useEffect, useRef, useState } from "react";
import { scenarios } from "../../../../../packages/engine";
import { disciplines, names as fieldNames } from "../../../../../packages/content";
import { useGame, useView } from "../../game/client";
import { labName } from "../../game/identity";
import { careerKey } from "../../game/stageRules";
import { ownPapers } from "../../game/selectors";
import { NAME_MAX, type NewCareerState } from "../../game/useNewCareer";
import { format, useI18n } from "../../i18n";
import { navigate, useRouteParam, useTutorial } from "../../router";
import { challengeCard, challengeText, weekName } from "./card";
import {
  challengeEnds,
  challengeFor,
  challengeOf,
  CHALLENGE_YEARS,
  currentChallenge,
  HORIZON,
  isFinished,
  isScorable,
  POINTS,
  scoreOf,
  type Challenge,
  type Score,
} from "./challenge";
import { parseLog, recordResult, streak, updateLog, useChallengeLog, type Result } from "./challengeStore";
import { Dialog, useQuietMoment } from "./Dialog";
import { ShareCard, siteAddress } from "./ShareCard";
import { dropRecord, readRecord, writeRecord } from "./storage";
import "./returning.css";

const DAY = 86400000;
const HISTORY = 6;
/** New-career screen with this panel in view. */
export const WEEKLY_ROUTE = "/new?week=1";
const TITLE = "Haftanın kariyeri|Career of the week";
const DIFFICULTY = { 1: "Normal|Normal", 2: "Zor|Hard" } as const;

function useSetup() {
  const { pick } = useI18n();
  return (c: Challenge) =>
    [pick(fieldNames[disciplines[c.field]]), pick(scenarios[c.scenario][0]), pick(DIFFICULTY[c.difficulty]), CHALLENGE_YEARS.join("–")].join(
      " · ",
    );
}

/** The challenge the open career belongs to, if any. */
export function useOpenChallenge(): Challenge | null {
  const { view, opening } = useGame();
  if (!view || !opening) return null;
  return challengeFor({ ...opening, scenario: view.lab.life?.start, difficulty: view.difficulty });
}

function ScoreRules() {
  const { pick } = useI18n();
  const { evidence } = POINTS;
  const rows: [string, string][] = [
    [pick("Her makale|Each paper"), "+" + POINTS.paper],
    [
      pick("Makalenin kanıtı: ön bulgu, güçlü, yinelenebilir, doğrulanmış|Its evidence: preliminary, strong, reproducible, verified"),
      [evidence.preliminary, evidence.strong, evidence.reproducible, evidence.verified].map((n) => "+" + n).join(" / "),
    ],
    [pick("Her itibar puanı|Each reputation point"), "+" + POINTS.reputation],
    [
      pick("Kasadaki paranın yeteceği her hafta (en çok 104)|Each week the cash would last (104 at most)"),
      "+" + POINTS.cashWeek,
    ],
  ];
  return (
    <details className="ret-rules">
      <summary>{pick("Puan nasıl hesaplanır?|How is the score worked out?")}</summary>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="hint">
        {pick(
          "Oyunun sunucusu ve sıralama tablosu yok. Sonuçlar yalnız bu tarayıcıda durur; arkadaşlarınla karşılaştırmak için kartını paylaşırsın.|The game has no server and no leaderboard. Results stay in this browser; share your card to compare with friends.",
        )}
      </p>
    </details>
  );
}

function PastWeeks() {
  const log = useChallengeLog();
  const { pick, num } = useI18n();
  const setup = useSetup();
  const weeks = Object.entries(log.best).sort(([a], [z]) => (a < z ? 1 : -1));
  if (!weeks.length) return null;
  const row = streak(log, currentChallenge().id);
  return (
    <details className="ret-rules">
      <summary>
        {pick("Oynadığın haftalar|Weeks you have played")} · {num(weeks.length)}
        {row > 1 && " · " + format(pick("üst üste {n}|{n} in a row"), { n: row })}
      </summary>
      <ol className="ret-weeks">
        {weeks.slice(0, HISTORY).map(([id, r]) => {
          const c = challengeOf(id);
          return (
            <li key={id}>
              <b>{weekName(id, pick)}</b>
              <span>{c && setup(c)}</span>
              <strong>{num(r.total)}</strong>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

/** Asks before replacing the open career and puts it into a save slot first. */
function StartDialog({ c, challenge, close }: { c: NewCareerState; challenge: Challenge; close: () => void }) {
  const g = useGame();
  const { pick, day } = useI18n();
  const setup = useSetup();
  const free = g.slots.findIndex((slot) => !slot);
  const [lab, setLab] = useState(c.identity.lab);
  const [slot, setSlot] = useState(free < 0 ? "" : String(free));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const wasBusy = useRef(false);
  const view = g.view!;
  const current = labName(view, 0);
  // The new career starts only after the slot is written: a full disk must not cost the old one.
  useEffect(() => {
    if (!pending) return;
    if (g.isBusy) {
      wasBusy.current = true;
      return;
    }
    if (!wasBusy.current) return;
    wasBusy.current = false;
    setPending(false);
    const saved = g.slots[Number(slot)];
    if (g.hasError || !saved || saved.t !== view.t) setFailed(true);
    else c.startChallenge(challenge, lab);
  }, [pending, g.isBusy, g.hasError, g.slots]);
  const start = () => {
    setFailed(false);
    if (slot === "none") return c.startChallenge(challenge, lab);
    const i = Number(slot);
    setPending(true);
    g.send({ type: "saveSlot", i, name: current.slice(0, NAME_MAX), replace: !!g.slots[i] });
  };
  return (
    <Dialog id="ret-start-title" title={pick(TITLE)} onClose={close}>
      <p>
        <strong>{weekName(challenge.id, pick)}</strong>
        <br />
        {setup(challenge)}
      </p>
      <label>
        {pick("Laboratuvarının adı|Name of your laboratory")}
        <input value={lab} maxLength={NAME_MAX} onChange={(e) => setLab(e.target.value)} />
      </label>
      <label>
        {format(pick("Açık kariyerin ({lab}, {date}) nereye saklansın?|Where should your open career ({lab}, {date}) be kept?"), {
          lab: current,
          date: day(view.t),
        })}
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {free < 0 && (
            <option value="" disabled>
              {pick("Boş yuva yok, birini seç|No free slot, choose one")}
            </option>
          )}
          {g.slots.map((s, i) => (
            <option key={i} value={i}>
              {pick("Kayıt yuvası|Save slot")} {i + 1} ·{" "}
              {s ? pick("üzerine yaz:|overwrite:") + " " + (s.name || day(s.t)) : pick("Boş|Empty")}
            </option>
          ))}
          <option value="none">{pick("Saklama, yerine başla|Do not keep it, replace it")}</option>
        </select>
      </label>
      {slot === "none" && (
        <p className="callout callout-warning">
          {pick("Açık kariyerin otomatik kayıttan silinir.|Your open career leaves the autosave.")}
        </p>
      )}
      {failed && (
        <p className="banner banner-danger" role="alert">
          {pick(
            "Kariyerin saklanamadı, bu yüzden yeni kariyer başlatılmadı. Tarayıcıda yer açıp yeniden dene.|Your career could not be saved, so the new one was not started. Free some browser storage and try again.",
          )}
        </p>
      )}
      <div className="row">
        <button type="button" className="btn btn-primary" disabled={!slot || pending || g.isBusy || g.isBlocked} onClick={start}>
          {slot === "none" ? pick("Haftaya başla|Start the week") : pick("Sakla ve haftaya başla|Save and start the week")}
        </button>
      </div>
    </Dialog>
  );
}

/** This week's offer in the new-career flow. */
export function WeeklyPanel({ c }: { c: NewCareerState }) {
  const log = useChallengeLog();
  const { pick, num } = useI18n();
  const setup = useSetup();
  const [open, setOpen] = useState(false);
  const challenge = currentChallenge();
  const best = log.best[challenge.id];
  const asked = useRouteParam("week") !== null;
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!asked) return;
    button.current?.scrollIntoView({ block: "center" });
    button.current?.focus({ preventScroll: true });
  }, [asked]);
  const days = Math.max(1, Math.ceil((challengeEnds() - Date.now()) / DAY));
  return (
    <section className="ret-box ret-weekly" aria-labelledby="ret-weekly-title">
      <div className="ret-ticket">
        <span className="ret-week" aria-hidden>
          <small>{pick("hafta|week")}</small>
          {Number(challenge.id.slice(6))}
        </span>
        <div>
          <h3 id="ret-weekly-title">{pick(TITLE)}</h3>
          <p>{setup(challenge)}</p>
          <p className="hint">
            {pick(
              "Bu hafta herkes aynı odadan, aynı dünyada başlar. Yaklaşık yarım saat sürer.|This week everyone starts from the same room in the same world. It takes about half an hour.",
            )}{" "}
            {format(pick("Kalan gün: {n}.|Days left: {n}."), { n: num(days) })}
          </p>
          {best && (
            <p>
              {pick("Bu haftaki en iyi puanın:|Your best score this week:")} <strong>{num(best.total)}</strong>
            </p>
          )}
        </div>
      </div>
      <button type="button" ref={button} className="btn" disabled={c.disabled} onClick={() => setOpen(true)}>
        {best ? pick("Yeniden dene|Try again") : pick("Bu haftayı oyna|Play this week")}
      </button>
      <ScoreRules />
      <PastWeeks />
      {open && <StartDialog c={c} challenge={challenge} close={() => setOpen(false)} />}
    </section>
  );
}

/** Home card: progress of a running challenge, or one invitation per week. */
export function WeeklyHome() {
  const { view: v, room } = useView();
  const { pick, num } = useI18n();
  const log = useChallengeLog();
  const open = useOpenChallenge();
  const tutorial = useTutorial();
  const setup = useSetup();
  if (room || tutorial) return null;
  if (open)
    return isFinished(v) ? null : (
      <section className="ret-home" aria-label={pick(TITLE)}>
        <p>
          <b>{pick(TITLE)}</b>
          <span>
            {format(pick("{n} hafta kaldı|Weeks left: {n}"), { n: HORIZON - v.t })} · {pick("şimdiki puan|current score")}{" "}
            <strong>{num(scoreOf(v).total)}</strong>
          </span>
        </p>
        <span className="ret-bar" aria-hidden>
          <i style={{ scale: `${v.t / HORIZON} 1` }} />
        </span>
      </section>
    );
  const challenge = currentChallenge();
  if (!ownPapers(v).length || log.best[challenge.id] || log.hidden === challenge.id) return null;
  return (
    <section className="ret-home" aria-label={pick(TITLE)}>
      <p>
        <b>{pick(TITLE)}</b>
        <span>{setup(challenge)}</span>
      </p>
      <div className="row">
        <button type="button" className="btn" onClick={() => navigate(WEEKLY_ROUTE)}>
          {pick("Göz at|Have a look")}
        </button>
        <button type="button" className="ret-link" onClick={() => updateLog((old) => ({ ...old, hidden: challenge.id }))}>
          {pick("Bu hafta gösterme|Not this week")}
        </button>
      </div>
    </section>
  );
}

function ScoreSheet({ score }: { score: Score }) {
  const { pick, num } = useI18n();
  const rows: [string, number][] = [
    [pick("Makale|Papers"), score.papers],
    [pick("Kanıt|Evidence"), score.evidence],
    [pick("İtibar|Reputation"), score.reputation],
    [pick("Kasa|Cash"), score.cash],
  ];
  return (
    <dl className="ret-sheet">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{num(value)}</dd>
        </div>
      ))}
      <div>
        <dt>{pick("Toplam|Total")}</dt>
        <dd>{num(score.total)}</dd>
      </div>
    </dl>
  );
}

interface Showing {
  challenge: Challenge;
  result: Result;
  before?: number;
}
const SHOWING = "sm1900.weekResult";

/** A result still on screen when the page reloads for a new release comes back. */
function keptResult(): Showing | null {
  const kept = readRecord(SHOWING, "session") as { id?: unknown; result?: unknown; before?: unknown } | null;
  if (typeof kept?.id !== "string") return null;
  const challenge = challengeOf(kept.id);
  const result = parseLog({ best: { [kept.id]: kept.result } }).best[kept.id];
  if (!challenge || !result) return null;
  return { challenge, result, before: typeof kept.before === "number" ? kept.before : undefined };
}

/** Records the result once the horizon is reached and shows it a single time. */
export function WeeklyResult() {
  const g = useGame();
  const i18n = useI18n();
  const { pick, num } = i18n;
  const log = useChallengeLog();
  const open = useOpenChallenge();
  const v = g.view;
  const career = open && v ? careerKey(open.seed, v.identity) : null;
  const [showing, setShowing] = useState(keptResult);
  useEffect(() => {
    if (!open || !v || !career || g.isBusy) return;
    if (!isFinished(v)) {
      // Started again or undone: this career may be scored once more.
      if (log.shown?.career === career) updateLog(({ shown: _, ...rest }) => rest);
      return;
    }
    if (log.shown?.career === career || !isScorable(open.id, v)) return;
    const result: Result = { ...scoreOf(v), lab: labName(v, 0) };
    const before = log.best[open.id]?.total;
    updateLog((old) => recordResult(old, open.id, career, result));
    g.setSpeed(0);
    writeRecord(SHOWING, { id: open.id, result, before }, "session");
    setShowing({ challenge: open, result, before });
  }, [v, career, g.isBusy]);
  const quiet = useQuietMoment(!!showing);
  if (!showing || !quiet) return null;
  const { challenge, result, before } = showing;
  const row = streak(log, currentChallenge().id);
  const close = () => {
    dropRecord(SHOWING, "session");
    setShowing(null);
  };
  return (
    <Dialog id="ret-result-title" title={pick("Haftanın sonucu|Result of the week")} onClose={close}>
      <p>
        {result.bankrupt
          ? pick("Kasa erken boşaldı. Yine de yayınların sayılır.|The money ran out early. Your papers still count.")
          : pick("1903 bitti; puanın kesinleşti.|1903 is over and your score is final.")}{" "}
        {before === undefined
          ? pick("Bu haftaki ilk sonucun.|Your first result this week.")
          : result.total > before
            ? format(pick("Önceki en iyin {n} idi, geçtin.|You beat your earlier best of {n}."), { n: num(before) })
            : format(pick("En iyi sonucun hâlâ {n}.|Your best result is still {n}."), { n: num(before) })}
        {row > 1 && " " + format(pick("Üst üste {n} haftadır oynuyorsun.|You have played {n} weeks in a row."), { n: row })}
      </p>
      <ScoreSheet score={result} />
      <ShareCard
        data={challengeCard(challenge, result, i18n)}
        text={challengeText(challenge, result, i18n, siteAddress())}
      />
      <p className="hint">
        {pick(
          "Sıralama tablosu yok; karşılaştırmak için kartını paylaş.|There is no leaderboard; share your card to compare.",
        )}{" "}
        {!result.bankrupt && pick("Kariyer istersen 1904'ten devam eder.|The career can go on from 1904 if you like.")}
      </p>
    </Dialog>
  );
}
