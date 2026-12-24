import { deviceName } from "../../../../packages/content/instruments";
import { useEffect, useRef, useState } from "react";
import { burn } from "../../../../packages/engine";
import { demo } from "../../../../packages/content";
import { useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { navigate } from "../router";
import { useView } from "../game/client";
import {
  runway,
  questionsOf,
  type Decision,
  type DecisionOption,
  reviewTime,
} from "../game/selectors";
import { Chip, ConsequenceLine } from "./ui";
import { useNames } from "../screens/common";

const OPTION_KEY: Record<string, MessageKey> = {
  repair: "decision.opt.repair",
  buy: "decision.opt.buy",
  equipment: "decision.opt.equipment",
  resume: "decision.opt.resume",
  revise: "decision.opt.revise",
  research: "decision.opt.research",
  abandon: "decision.opt.abandon",
  finance: "decision.opt.finance",
  counter: "decision.opt.counter",
  release: "decision.opt.release",
  renew: "decision.opt.renew",
  staff: "decision.opt.staff",
};

export function useDecisionText() {
  const { t, pick, day } = useI18n();
  const { view: v } = useView();
  const names = useNames();
  const questions = questionsOf(v);
  return (d: Decision) => {
    const device =
      d.device !== undefined
        ? d.device +
          1 +
          ". " +
          pick(deviceName(v.lab.devices[d.device].model))
        : "";
    const topic =
      d.q !== undefined
        ? pick(questions[d.q].material) + " · " + pick(questions[d.q].property)
        : "";
    if (d.kind === "broken")
      return {
        category: t("decision.cat.device"),
        title: t("decision.broken.title", { device }),
        body: t("decision.broken.body"),
      };
    if (d.kind === "offer")
      return {
        category: t("decision.cat.staff"),
        title: t("decision.offer.title", {
          name: names.person(d.person!),
          lab: names.lab(d.lab!),
        }),
        body: t("decision.offer.body", { date: day(d.due!) }) + (v.renewed ? " " + pick("Karşı teklifi kabul ederse iki yıl boyunca kimse onu ayartamaz; kısa bir izinle de dinlenir.|If a counter-offer settles it, nobody can lure them away for two years, and a short leave restores them.") : ""),
      };
    if (d.kind === "contract")
      return {
        category: t("decision.cat.staff"),
        title: t("decision.contract.title", {
          name: names.person(d.person!),
          date: day(d.due!),
        }),
        body: t("decision.contract.body") + (v.renewed ? " " + pick("Yenilersen bir yıl boyunca rakip teklifi gelmez.|After a renewal no rival calls for a year.") : ""),
      };
    if (d.kind === "revision")
      return {
        category: t("decision.cat.publication"),
        title: t("decision.revision.title", { topic }),
        body: t("decision.revision.body"),
      };
    return {
      category: t("decision.cat.finance"),
      title: t("decision.low.title"),
      body: t("decision.low.body"),
    };
  };
}

export function useOptionLabel() {
  const { t, pick } = useI18n();
  return (o: DecisionOption) => {
    if (o.id.startsWith("grant-"))
      return t("decision.opt.grant", {
        fund: pick(demo.funds[o.command!.i!]),
      });
    return t(OPTION_KEY[o.id]);
  };
}

export function DecisionQueue({
  initial,
  decisions,
  onClose,
  isMobile,
}: {
  initial: number;
  decisions: Decision[];
  onClose: () => void;
  isMobile: boolean;
}) {
  const g = useView();
  const { t, dayShort } = useI18n();
  const [index, setIndex] = useState(initial);
  const [choice, setChoice] = useState(0);
  const text = useDecisionText();
  const label = useOptionLabel();
  const dialog = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    dialog.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  useEffect(() => {
    if (!decisions.length) onClose();
  }, [decisions.length, onClose]);

  const current = Math.min(index, decisions.length - 1);
  const d = decisions[current];
  if (!d) return null;
  const weekly = burn(g.view.lab);
  const before = runway(g.view.lab.cash, weekly);
  const after = (o: DecisionOption) =>
    runway(g.view.lab.cash - o.cost, weekly + o.weeklyDelta);
  const x = text(d);
  const go = (delta: number) => {
    setChoice(0);
    setIndex(
      (i) =>
        (Math.min(i, decisions.length - 1) + delta + decisions.length) %
        decisions.length,
    );
  };
  const confirm = () => {
    const o = d.options[choice];
    if (!o) return;
    if (o.command) g.send(o.command);
    if (o.route) {
      navigate(o.route);
      onClose();
      return;
    }
    if (decisions.length <= 1) onClose();
    else setChoice(0);
  };

  return (
    <div
      className={isMobile ? "decision-screen" : "modal-backdrop"}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialog}
        tabIndex={-1}
        className="decision"
        role="dialog"
        aria-modal="true"
        aria-labelledby="decision-title"
        onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (startX.current === null) return;
          const dx = e.changedTouches[0].clientX - startX.current;
          if (Math.abs(dx) > 60 && decisions.length > 1) go(dx < 0 ? 1 : -1);
          startX.current = null;
        }}
      >
        <div className="decision-top">
          <p>
            {t("decision.counter", { i: current + 1, n: decisions.length })}
          </p>
          <div className="dots" aria-hidden>
            {decisions.map((_, i) => (
              <span key={i} className={i === current ? "on" : ""} />
            ))}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label={t("common.close")}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="decision-card">
          <p className="decision-cat">
            {x.category} · {t("news.arrived", { date: dayShort(d.week) })}
          </p>
          <h2 id="decision-title">{x.title}</h2>
          <p className="decision-body">{x.body}</p>
          <fieldset className="choices">
            <legend className="sr-only">{t("decision.choose")}</legend>
            {d.options.map((o, i) => (
              <label
                key={o.id}
                className={"choice" + (i === choice ? " on" : "")}
              >
                <input
                  type="radio"
                  name="decision"
                  checked={i === choice}
                  onChange={() => setChoice(i)}
                />
                <span className="choice-title">{label(o)}</span>
                <span className="choice-note">
                  {o.route && !o.command ? (
                    t("decision.opensScreen")
                  ) : (
                    <ConsequenceLine
                      cost={o.cost}
                      likelihood={o.likelihood}
                      weekly={o.weeklyDelta || undefined}
                      runwayBefore={
                        o.cost || o.weeklyDelta ? before : undefined
                      }
                      runwayAfter={
                        o.cost || o.weeklyDelta ? after(o) : undefined
                      }
                      weeks={
                        o.id === "revise" && d.q !== undefined
                          ? reviewTime(
                              g.view,
                              g.view.lab.projects.find((p) => p.q === d.q)?.j ??
                                0,
                            )
                          : undefined
                      }
                    />
                  )}
                  {o.id === "abandon" && (
                    <Chip tone="danger">{t("decision.abandonWarn")}</Chip>
                  )}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="decision-actions">
          <button
            type="button"
            className="btn"
            onClick={() => (decisions.length > 1 ? go(1) : onClose())}
          >
            {t("decision.later")}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={g.isBusy}
            onClick={confirm}
          >
            {decisions.length > 1
              ? t("decision.confirmNext")
              : t("decision.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
