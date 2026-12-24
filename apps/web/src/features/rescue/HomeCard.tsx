import {
  RESCUE,
  RESCUE_LOAN,
  RESCUE_PARTNER,
  heading,
  rescuePayment,
  type RescueChapter,
  type View,
} from "../../../../../packages/engine";
import { Card } from "../../components/ui";
import { planFor, trimAdvice } from "../../game/advice";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useTutorial } from "../../router";
import { useNames } from "../../screens/common";
import { decline, declined, openPanel, teamKept, useNotes } from "./events";
import { growthOptions } from "./growth";
import "./rescue.css";

/** Names of the three agreements, in the order of the command index. */
export const PATHS = ["", "Banka borcu|Bank loan", "Ortaklık|Partnership", "Küçülme|Downsizing"];

/** One compact card: an answer is due, an agreement is running, or cash is about to run out. */
export function HomeCard() {
  const { view: v, acts, room } = useView();
  const guided = useTutorial();
  useNotes();
  if (room || v.over || !v.renewed || guided) return null;
  const s = v.lab.features?.rescue;
  if (s?.open) return <Waiting due={s.open.due} />;
  if (s?.chapter) return <Chapter v={v} chapter={s.chapter} />;
  const urgent = heading(v.lab, v.t);
  if (urgent || trimAdvice(v, acts) !== null) return teamKept(v) ? null : <Warning v={v} urgent={urgent} />;
  return !declined("grow", v) && growthOptions(v, acts).length ? <Room v={v} /> : null;
}

/** Savings carry a larger institute: an offer, not a task. */
function Room({ v }: { v: View }) {
  const { pick } = useI18n();
  return (
    <Card className="rescue-card is-growth" title={pick("Büyüyecek gücün var|You can afford to grow")}>
      <p>
        {pick(
          "Kasandaki para, büyüdükten sonra bile en az iki yıllık giderini karşılıyor.|Even after growing, your cash would cover at least two years of costs.",
        )}
      </p>
      <div className="rescue-foot">
        <button type="button" className="btn btn-primary" onClick={() => openPanel("grow")}>
          {pick("Seçenekleri gör|See the options")}
        </button>
        <button type="button" className="btn" onClick={() => decline("grow", v)}>
          {pick("Bir yıl sonra hatırlat|Remind me in a year")}
        </button>
      </div>
    </Card>
  );
}

function Waiting({ due }: { due: number }) {
  const { pick, day } = useI18n();
  return (
    <Card className="rescue-card is-urgent" title={pick("Alacaklılar cevap bekliyor|Your creditors await an answer")}>
      <p>
        {format(
          pick(
            "Son gün {date}. Cevap vermezsen küçülme planı uygulanır.|Answer by {date}, or the downsizing plan is carried out.",
          ),
          { date: day(due) },
        )}
      </p>
      <button type="button" className="btn btn-primary" onClick={() => openPanel("rescue")}>
        {pick("Anlaşmaları gör|See the agreements")}
      </button>
    </Card>
  );
}

function Warning({ v, urgent }: { v: View; urgent: boolean }) {
  const { pick, money } = useI18n();
  const { balance } = planFor(v, 0);
  return (
    <Card
      className={"rescue-card" + (urgent ? " is-urgent" : "")}
      title={urgent ? pick("Kasa hızla boşalıyor|Cash is running out") : pick("Ekip bütçeye ağır geliyor|The team outweighs the budget")}
    >
      <p>
        {format(
          pick(
            urgent
              ? "Yılda yaklaşık {gap} açık veriyorsun. Bu gidişle altı ay içinde ödemeler aksar.|You lose about {gap} a year. At this pace payments fail within six months."
              : "Yılda yaklaşık {gap} açık veriyorsun. Kasa bunu bir yıldan uzun kaldırmaz.|You lose about {gap} a year. Cash cannot carry that for much more than a year.",
          ),
          { gap: money(-balance) },
        )}
      </p>
      <button type="button" className="btn" onClick={() => openPanel("budget")}>
        {pick("Bütçe masasını aç|Open the budget desk")}
      </button>
    </Card>
  );
}

function Chapter({ v, chapter: c }: { v: View; chapter: RescueChapter }) {
  const { pick, money, day } = useI18n();
  const names = useNames();
  const spent = c.path === RESCUE_LOAN ? c.paid : v.t - c.from;
  const whole = c.path === RESCUE_LOAN ? c.paid + c.left! : c.until - c.from;
  return (
    <Card className="rescue-card" title={pick("Ayağa kalkma dönemi|Getting back on your feet")}>
      <p>
        <strong>{pick(PATHS[c.path])}</strong>
        {c.partner !== undefined && " · " + names.lab(c.partner)} ·{" "}
        {format(pick("bitiş {date}|ends {date}"), { date: day(c.until) })}
      </p>
      <progress value={spent} max={whole} aria-label={pick("Anlaşmanın ilerlemesi|Progress of the agreement")} />
      {!!c.left && <LoanLines v={v} c={c} />}
      {c.path === RESCUE_PARTNER && (
        <p>{format(pick("Ortağa ödenen: {paid}|Paid to the partner: {paid}"), { paid: money(c.paid) })}</p>
      )}
      {c.imposed && (
        <small>
          {pick("Cevap gelmeyince planı alacaklılar uyguladı.|No answer came, so the creditors carried out the plan.")}
        </small>
      )}
    </Card>
  );
}

function LoanLines({ v, c }: { v: View; c: RescueChapter }) {
  const { pick, money, day } = useI18n();
  const { papers, paperWeeks, every, grace } = RESCUE.loan;
  const done = v.papers.filter((p) => p.a === v.lab.id && p.t > c.from).length;
  const next = Array.from({ length: every + grace }, (_, k) => v.t + 1 + k).find((t) => rescuePayment(v.lab, t) > 0);
  return (
    <>
      <p>
        {format(pick("Kalan borç {left}|Still owed {left}"), { left: money(c.left!) })}
        {next !== undefined &&
          " · " +
            format(pick("sonraki taksit {date}, {sum}|next instalment {date}, {sum}"), {
              date: day(next),
              sum: money(rescuePayment(v.lab, next)),
            })}
      </p>
      {c.path === RESCUE_LOAN && c.goal === undefined && (
        <p>
          {format(
            pick("Bankanın şartı: {done}/{papers} makale, son gün {date}|The bank’s condition: {done}/{papers} papers by {date}"),
            { done, papers, date: day(c.from + paperWeeks) },
          )}
        </p>
      )}
    </>
  );
}
