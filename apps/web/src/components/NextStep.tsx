import { FastForward } from "lucide-react";
import { useView } from "../game/client";
import { nextStep, type NextStep as Step } from "../game/nextStep";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useNames } from "../screens/common";

const LABEL: Record<string, string> = {
  submit: "Makale gönder|Submit a paper",
  resume: "Projeyi sürdür|Resume the project",
  start: "Yeni araştırma başlat|Start new research",
  ready: "Hazır olana kadar ilerle|Advance until ready",
  reading: "Sonraki ölçüme ilerle|Advance to next reading",
  review: "Hakem kararına ilerle|Advance to review decision",
  event: "Sonraki olaya ilerle|Advance to next event",
};
/** Grafik top bar: compact labels; the full sentence stays in the tooltip. */
const SHORT: Record<string, string> = {
  submit: "Makale gönder|Submit",
  resume: "Sürdür|Resume",
  start: "Yeni araştırma|New research",
  ready: "Hazır olana|Until ready",
  reading: "Sonraki ölçüm|Next reading",
  review: "Hakem kararı|Review decision",
  event: "Sonraki olay|Next event",
};
const HINT: Record<string, string> = {
  submit: "Veri hedefi tuttu; gönderene kadar puan ve ödül gelmez.|The data target is met; no credit or award until you submit.",
  resume: "Proje duraklatıldı; sürdürene kadar veri gelmez.|The project is paused; no data arrives until you resume it.",
  start: "Boşta bir araştırmacı ve başlatılabilir bir konu var.|A researcher is free and a topic can be started.",
  ready: "Zaman ilerler; gönderime hazır olunca, önemli bir olayda ya da en geç 52 hafta sonra durur.|Time runs until the paper is ready, an important event, or 52 weeks.",
  reading: "Zaman ilerler; yeni sonuç gelince, önemli bir olayda ya da en geç 52 hafta sonra durur.|Time runs until the next result, an important event, or 52 weeks.",
  review: "Zaman ilerler; hakem kararı gelince ya da en geç 52 hafta sonra durur.|Time runs until the review decision or 52 weeks.",
  event: "Zaman ilerler; önemli bir olayda ya da en geç 52 hafta sonra durur.|Time runs until an important event or 52 weeks.",
};
const key = (s: Step) => (s.kind === "advance" ? s.goal : s.kind);
const route = (s: Step) =>
  s.kind === "submit"
    ? `/research/${s.q}?tab=publish`
    : s.kind === "resume"
      ? `/research/${s.q}`
      : s.kind === "start"
        ? `/research/new/${s.q}`
        : null;

/** Top-bar shortcut to whatever moves the career forward now (Metin and Grafik). */
export function NextStep({ className, compact = false }: { className: string; compact?: boolean }) {
  const g = useView();
  const { pick } = useI18n();
  const names = useNames();
  const step = nextStep(g.view, g.acts);
  if (!step || g.room) return null;
  const k = key(step);
  const topic = step.kind !== "advance" || step.goal !== "event" ? step.q : undefined;
  const title = pick(HINT[k]) + (topic === undefined ? "" : " · " + names.topic(topic));
  const to = route(step);
  const label = pick((compact ? SHORT : LABEL)[k]);
  if (to)
    return (
      <Link className={className + " next-step-act"} to={to} data-next-step={k} title={title}>
        <span>{label} →</span>
      </Link>
    );
  return (
    <button
      type="button"
      className={className}
      data-next-step={k}
      title={title}
      aria-label={pick(LABEL[k])}
      disabled={g.isBusy || g.view.over}
      onClick={() => {
        g.setSpeed(0);
        if (step.kind === "advance") g.send({ type: "skip", goal: step.goal, q: step.q });
      }}
    >
      {compact && <FastForward size={15} aria-hidden />}
      <span>{label}</span>
    </button>
  );
}
