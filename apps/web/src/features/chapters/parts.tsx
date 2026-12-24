import type { CSSProperties } from "react";
import { format, useI18n } from "../../i18n";
import { useView } from "../../game/client";
import { labName } from "../../game/identity";
import { goalText, ratio, rivalOf, timeLeft, type ChapterStanding } from "./model";

/** "3 yıl" or "20 hafta". */
export function useTimeLeft() {
  const { pick } = useI18n();
  return (weeks: number) => {
    const left = timeLeft(weeks);
    return "years" in left
      ? format(pick("{n} yıl kaldı|{n} years left"), { n: left.years })
      : format(pick("{n} hafta kaldı|{n} weeks left"), { n: left.weeks });
  };
}

/** Task sentence of an offered goal, with its number. */
export function useTask() {
  const { pick } = useI18n();
  return (goal: number, target: number) => format(pick(goalText(goal).task), { n: target });
}

/** Ruler with the target as a notch; the fill goes on towards the next mark once it is passed. */
export function GoalMeter({ s }: { s: ChapterStanding }) {
  const { pick } = useI18n();
  const p = s.progress;
  if (!p) return null;
  const full = Math.max(s.aim, p.target);
  return (
    <div
      className="ch-meter"
      role="meter"
      aria-valuemin={0}
      aria-valuemax={full}
      aria-valuenow={Math.min(p.count, full)}
      aria-label={pick("Hedefte ilerleme|Progress towards the goal")}
      data-met={s.reached}
      style={{ "--fill": ratio(p.count, full), "--mark": ratio(p.target, full) } as CSSProperties}
    >
      <span className="ch-meter-fill" />
      {full > p.target && <span className="ch-meter-mark" />}
    </div>
  );
}

/** "Sen 4 – 3 Vesper" with what is being compared. */
export function Duel({ s }: { s: ChapterStanding }) {
  const { pick } = useI18n();
  if (!s.progress) return null;
  const [you, them] = s.progress.duel;
  const rival = rivalOf(s.now.rival, s.now.start);
  const sameGoal = !["school", "modern"].includes(s.progress.goal);
  return (
    <p className="ch-duel">
      <span>{pick("Sen|You")}</span>
      <b data-lead={you > them}>{you}</b>
      <span aria-hidden>–</span>
      <b data-lead={them > you}>{them}</b>
      <span>{rival.group}</span>
      <small>{sameGoal ? pick("aynı hedefte|on the same goal") : pick("makale sayısında|in papers")}</small>
    </p>
  );
}

/** Which real-world institute hosts the fictional rival group. */
export function RivalHost({ a }: { a: number }) {
  const { view } = useView();
  const { group } = rivalOf(a, view.t);
  const host = labName(view, a);
  return host === group ? null : <small className="ch-host">{host}</small>;
}
