import { ResumeAdvice } from "./ResearchAdvice";
// Operations careers: research pausing, proposal shelving, device wear and
// staff contracts. Everything reads the player's projection only and words
// uncertain outcomes qualitatively (no percentages).
import {
  burn, careerGoal,
  condition,
  counterCost,
  settledWeeks,
  fatigue,
  isTired,
  member,
  motivation,
  offerRisk,
  renewalCost,
  OPS,
} from "../../../../packages/engine";
import { useState } from "react";
import { b } from "../../../../packages/content";
import type { Command } from "../../../../packages/contracts";
import { useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { useView } from "../game/client";
import { runway } from "../game/selectors";
import { useNames } from "../screens/common";
import { Chip, ConsequenceLine } from "./ui";

/** True when the current career runs the operations rules. */
export const useOperations = () => useView().view.operations === 1;

function SendButton({
  c,
  className = "btn btn-sm",
  children,
}: {
  c: Command;
  className?: string;
  children: React.ReactNode;
}) {
  const g = useView();
  return (
    <button
      type="button"
      className={className}
      disabled={g.isBusy || g.view.over || g.isReady}
      onClick={() => g.send(c)}
    >
      {children}
    </button>
  );
}

const MOTIVATION: Record<"high" | "mid" | "low", [MessageKey, "success" | "neutral" | "warning"]> = {
  high: ["ops.mot.high", "success"],
  mid: ["ops.mot.mid", "neutral"],
  low: ["ops.mot.low", "warning"],
};
const RISK: Record<ReturnType<typeof offerRisk>, MessageKey> = {
  low: "ops.risk.low",
  medium: "ops.risk.medium",
  high: "ops.risk.high",
};

/** Motivation, fatigue, contract and offers of one researcher, with actions. */
export function StaffState({ i }: { i: number }) {
  const { view: v, acts } = useView();
  const { t, money, pick } = useI18n();
  const names = useNames();
  const s = v.lab.institute;
  if (v.operations !== 1 || !s) return null;
  const p = member(s, i);
  const m = motivation(p);
  const [key, tone] = MOTIVATION[m >= 60 ? "high" : m >= 40 ? "mid" : "low"];
  const find = (type: string) => acts.find((c) => c.type === type && c.i === i);
  const renew = find("renew"),
    counter = find("counter"),
    release = find("release");
  return (
    <div className="ops-staff">
      <p className="chips">
        <Chip tone={tone}>
          {t("ops.motivation")}: {t(key)}
        </Chip>
        {isTired(p) && <Chip tone="warning">{t("ops.tired")}</Chip>}
        {i > 0 && p.contract !== undefined && (
          <Chip tone={p.contract - v.t <= OPS.renewalWindow ? "warning" : "neutral"}>
            {t("ops.contractLeft", { n: p.contract - v.t })}
          </Chip>
        )}
        {p.offer && (
          <Chip tone="danger">
            {t("ops.offerChip", { lab: names.lab(p.offer.lab) })}
          </Chip>
        )}
        {i > 0 && !p.offer && (settledWeeks(v.lab, i, v.t)
          ? <Chip tone="success">{pick("Söz verdi, rakip teklifi gelmez|Has given their word, no rival offers")} · {t("common.weeks", { n: settledWeeks(v.lab, i, v.t) })}</Chip>
          : <span className="hint">{t(RISK[offerRisk(p)])}</span>)}
      </p>
      {v.lab.management && <p className="hint">
        {pick("Kariyer hedefi|Career goal")} · {pick(careerGoal(p))} · {pick("Bağlılık|Loyalty")} {p.loyalty??0}/20
      </p>}
      {(renew || counter || release) && (
        <div className="actions-inline">
          {renew && (
            <SendButton c={renew}>
              {t("decision.opt.renew")} · {money(renewalCost(i))}
            </SendButton>
          )}
          {counter && (
            <SendButton c={counter}>
              {t("decision.opt.counter")} · {money(counterCost(i))}
            </SendButton>
          )}
          {release && <SendButton c={release}>{t("decision.opt.release")}</SendButton>}
        </div>
      )}
      <span className="sr-only">
        {t("ops.motivation")} {m}, {fatigue(p)}
      </span>
    </div>
  );
}

/** Condition and last service of a device (operations careers only). */
export function DeviceCondition({ d }: { d: number }) {
  const { view: v } = useView();
  const { t } = useI18n();
  const z = v.lab.devices[d];
  if (v.operations !== 1 || !z) return null;
  const c = condition(z);
  const [key, tone]: [MessageKey, "success" | "warning" | "danger"] =
    c >= 80 ? ["ops.cond.good", "success"] : c >= 50 ? ["ops.cond.worn", "warning"] : ["ops.cond.poor", "danger"];
  return (
    <p className="chips ops-device" title={t("ops.wearHint")}>
      <Chip tone={tone}>
        {t("ops.condition")}: {t(key)} <span className="mono">{c}/100</span>
      </Chip>
      <span className="hint">
        {z.serviced === undefined
          ? t("ops.neverServiced")
          : t("ops.serviced", { n: v.t - z.serviced })}
      </span>
    </p>
  );
}

/** Pause button for an active project, with its weekly saving. */
export function PauseAction({ q }: { q: number }) {
  const { view: v, acts } = useView();
  const { t } = useI18n();
  const c = acts.find((k) => k.type === "pause" && k.q === q);
  if (!c) return null;
  const weekly = burn(v.lab);
  return (
    <SendButton c={c} className="action">
      <span className="action-title">{t("ops.pause")}</span>
      <ConsequenceLine
        runwayBefore={runway(v.lab.cash, weekly)}
        runwayAfter={runway(v.lab.cash, weekly - b.run)}
      />
      <span className="consequence">{t("ops.pauseHint")}</span>
    </SendButton>
  );
}

/** Resume or abandon a paused project. */
export function PausedActions({ q }: { q: number }) {
  const { view: v, acts } = useView();
  const { t } = useI18n();
  const resume = acts.find((k) => k.type === "resume" && k.q === q);
  const project = v.lab.projects.find((p) => p.q === q);
  const weekly = burn(v.lab);
  return (
    <>
      <p className="callout">{t("ops.pausedNote")}</p>
      {!resume && project && <ResumeAdvice project={project} />}
      <div className="actions">
        {resume && (
          <SendButton c={resume} className="action action-primary">
            <span className="action-title">{t("ops.resume")}</span>
            <ConsequenceLine
              weekly={b.run}
              runwayBefore={runway(v.lab.cash, weekly)}
              runwayAfter={runway(v.lab.cash, weekly + b.run)}
            />
          </SendButton>
        )}
      </div>
    </>
  );
}

/** Postpone or decline a proposal. */
export function ShelveActions({ q }: { q: number }) {
  const { acts } = useView();
  const { t } = useI18n();
  const postpone = acts.find((k) => k.type === "postpone" && k.q === q);
  const decline = acts.find((k) => k.type === "decline" && k.q === q);
  if (!postpone && !decline) return null;
  return (
    <div className="actions-inline" title={t("ops.shelveHint")}>
      {postpone && <SendButton c={postpone}>{t("ops.postpone")}</SendButton>}
      {decline && <SendButton c={decline}>{t("ops.decline")}</SendButton>}
    </div>
  );
}

/** Move a running project to another free device or method. */
export function RetoolPicker({ q }: { q: number }) {
  const g = useView();
  const { pick } = useI18n();
  const names = useNames();
  const options = g.acts.filter((k) => k.type === "retool" && k.q === q);
  const [choice, setChoice] = useState(0);
  if (!options.length) return null;
  const c = options[Math.min(choice, options.length - 1)];
  return (
    <div className="field retool">
      <label className="field">
        {pick("Cihaz veya yöntem değiştir|Change device or method")}
        <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
          {options.map((k, i) => (
            <option key={k.d + "/" + k.m} value={i}>
              {names.device(k.d!)} · {names.method(q, k.m!)}
            </option>
          ))}
        </select>
      </label>
      <span className="hint">
        {pick(
          "Toplanan ölçümler kalır; yeni cihazın ölçümleri ayrı grup sayılır. Sıradaki ölçüme doğru ilerleme sıfırlanır.|Readings so far are kept; the new device's readings form a separate group. Progress toward the next reading is lost.",
        )}
      </span>
      <SendButton c={c} className="btn">
        {pick("Değiştir|Change")}
      </SendButton>
    </div>
  );
}

/** Make another team member the lead author (operations careers). */
export function LeadButtons({ q }: { q: number }) {
  const { acts } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const leads = acts.filter((k) => k.type === "lead" && k.q === q);
  if (!leads.length) return null;
  return (
    <div className="field">
      <p className="label">{pick("Yazar sırası|Author order")}</p>
      <div className="actions-inline">
        {leads.map((c) => (
          <SendButton key={c.i} c={c}>
            {pick("Baş yazar: {name}|Lead author: {name}").replace("{name}", names.person(c.i!))}
          </SendButton>
        ))}
      </div>
      <span className="hint">
        {pick(
          "Makale gönderilirken yazarlar ekip sırasıyla yazılır; ilk sıradaki baş yazardır.|Authors are listed in team order when the paper is submitted; the first is the lead author.",
        )}
      </span>
    </div>
  );
}
