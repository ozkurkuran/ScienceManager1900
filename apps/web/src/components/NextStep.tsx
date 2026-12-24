import { useEffect, useReducer } from "react";
import { openPanel, quietEvent } from "../features/rescue/events";
import { useView } from "../game/client";
import { nextStep, type NextStep as Step } from "../game/nextStep";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useNames } from "../screens/common";
import { openUnlock } from "./UnlockTopics";

type Todo = Exclude<Step, { kind: "advance" }>;
const LABEL: Record<Todo["kind"], string> = {
  submit: "Makale gönder|Submit a paper",
  resume: "Projeyi sürdür|Resume the project",
  start: "Yeni araştırma başlat|Start new research",
  unlock: "Yeni konu aç|Open new topics",
  trim: "Bütçeyi dengele|Balance the budget",
  rescue: "Alacaklılara cevap ver|Answer the creditors",
};
/** Grafik top bar: compact labels; the full sentence stays in the tooltip. */
const SHORT: Record<Todo["kind"], string> = {
  submit: "Makale gönder|Submit",
  resume: "Sürdür|Resume",
  start: "Yeni araştırma|New research",
  unlock: "Yeni konu aç|Open new topics",
  trim: "Bütçeyi dengele|Balance budget",
  rescue: "Cevap ver|Answer",
};
const HINT: Record<Todo["kind"], string> = {
  submit: "Veri hedefi tuttu; gönderene kadar puan ve ödül gelmez.|The data target is met; no credit or award until you submit.",
  resume: "Proje duraklatıldı; sürdürene kadar veri gelmez.|The project is paused; no data arrives until you resume it.",
  start: "Boşta bir araştırmacı ve başlatılabilir bir konu var.|A researcher is free and a topic can be started.",
  unlock: "Başlatılabilir konu kalmadı; yeni bir uzman veya cihaz yeni konu açar.|No topic is left to start; a new specialist or device opens more.",
  trim: "Gelirin bu ekibi taşımıyor; kasa bir yıl içinde tehlikeye girer.|Your income does not carry this team; cash is at risk within a year.",
  rescue: "Alacaklılar kurtarma anlaşması için cevap bekliyor.|Your creditors await an answer on the rescue agreement.",
};
/** Steps decided in a dialog instead of on a page. */
const DIALOG = { unlock: openUnlock, trim: () => openPanel("budget"), rescue: () => openPanel("rescue") };
const route = (s: Extract<Todo, { q: number }>) =>
  s.kind === "submit"
    ? `/research/${s.q}?tab=publish`
    : s.kind === "resume"
      ? `/research/${s.q}`
      : `/research/new/${s.q}`;

/** Top-bar shortcut shown only when something other than waiting moves the career forward. */
export function NextStep({ className, compact = false }: { className: string; compact?: boolean }) {
  const g = useView();
  const { pick } = useI18n();
  const names = useNames();
  // Declining the smaller team hides that advice at once.
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    window.addEventListener(quietEvent, refresh);
    return () => window.removeEventListener(quietEvent, refresh);
  }, []);
  if (g.room) return null;
  const step = nextStep(g.view, g.acts);
  if (!step || step.kind === "advance") return null;
  const label = pick((compact ? SHORT : LABEL)[step.kind]);
  const hint = pick(HINT[step.kind]);
  const look = className + " next-step-act";
  if (step.kind === "unlock" || step.kind === "trim" || step.kind === "rescue")
    return (
      <button type="button" className={look} data-next-step={step.kind} title={hint} onClick={DIALOG[step.kind]}>
        <span>{label} →</span>
      </button>
    );
  return (
    <Link className={look} to={route(step)} data-next-step={step.kind} title={hint + " · " + names.topic(step.q)}>
      <span>{label} →</span>
    </Link>
  );
}
