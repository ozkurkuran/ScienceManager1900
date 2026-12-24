/** Building blocks of the Grafik project page: faces, sprites, staircase, chart. */
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { isFuturePerson, member, profileFor } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { EVIDENCE_LADDER, spriteStates, type EvidenceLevel } from "../../game/selectors";
import { runwayTone } from "../../game/runwayTone";
import { useI18n } from "../../i18n";
import type { MessageKey } from "../../messages";
import type { Project } from "../../../../../packages/contracts";
import { useNames } from "../../screens/common";
import { Instrument } from "./Collection";
import { Portrait } from "./ResearchBoard";
import { sketchName } from "./sketch";
import { chartLayout, plain, staircaseMove, staircaseStep } from "./projectModel";

export const LEVEL_KEY: Record<EvidenceLevel, MessageKey> = {
  insufficient: "evidence.insufficient",
  inconclusive: "evidence.inconclusive",
  preliminary: "evidence.preliminary",
  strong: "evidence.strong",
  reproducible: "evidence.reproducible",
  verified: "evidence.verified",
  contradicts: "evidence.contradicts",
};

/** `nakit ömrü a → b hf`, coloured by the runway after the action. */
export function RunwayChange({
  before,
  after,
  cost,
}: {
  before: number | null;
  after: number | null;
  cost?: number;
}) {
  const { pick, money } = useI18n();
  const fmt = (n: number | null) => (n === null ? "—" : String(n));
  return (
    <span className={"pj-runway mono pj-tone-" + runwayTone(after)}>
      {cost ? money(cost) + " · " : ""}
      {pick("nakit ömrü|cash runway")} {fmt(before)} → {fmt(after)} {pick("hf|wk")}
    </span>
  );
}

/** Two-letter monogram of a historical scientist (rule 9: no pixel portrait). */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((c) => c === c.toUpperCase())
    .slice(0, 2)
    .join("");

/** Portrait of a staff member, or an archive card for a historical scientist. */
export function Face({ slot, large = false }: { slot: number; large?: boolean }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const id = v.lab.institute ? member(v.lab.institute, slot).id : slot;
  const historical = !!profileFor(id) && !sketchName(id);
  if (historical)
    return (
      <span className={"pj-archive" + (large ? " pj-archive-large" : "")}>
        <span className="pj-archive-initials" aria-hidden>
          {initials(names.person(slot))}
        </span>
        <span className="pj-archive-stamp">{pick(isFuturePerson(id) ? "Kurgu|Fiction" : "Tarihsel profil|Historical profile")}</span>
      </span>
    );
  return (
    <span className={"pj-face" + (large ? " pj-face-large" : "")}>
      <Portrait id={slot} />
    </span>
  );
}

/** Device sprite (48×48) at an integer scale. */
export function DeviceSprite({ d, scale }: { d: number; scale: 1 | 2 }) {
  const { view: v } = useView();
  const z = v.lab.devices[d];
  if (!z) return null;
  return (
    <span className={"pj-sprite pj-sprite-" + scale}>
      <Instrument model={z.model} state={spriteStates(v)[d]} maxScale={scale} inline />
    </span>
  );
}

function Pawn() {
  return (
    <svg className="pj-pawn" width="22" height="30" viewBox="0 0 22 30" aria-hidden>
      <circle cx="11" cy="7" r="6" />
      <path d="M4 28 L8 14 H14 L18 28 Z" />
    </svg>
  );
}

/**
 * Six-step evidence staircase with a pawn on the current step. "Contradicts"
 * puts the pawn beside the stairs; a drop since the previous reading is named.
 */
export function Staircase({
  level,
  previous,
  vertical = false,
  children,
}: {
  level: EvidenceLevel;
  previous: EvidenceLevel | null;
  vertical?: boolean;
  children?: ReactNode;
}) {
  const { t, pick } = useI18n();
  const step = staircaseStep(level);
  const move = staircaseMove(previous, level);
  const label =
    pick("Kanıt düzeyi|Evidence level") +
    ": " +
    t(LEVEL_KEY[level]) +
    ". " +
    pick(
      "Yeni veriyle yükselebilir ya da düşebilir.|New data can raise or lower it.",
    );
  const note = pick("İlerleme değildir · yeni veriyle inebilir|Not progress · new data can lower it");
  const steps = EVIDENCE_LADDER.map((key, i) => ({ key, i, on: i === step }));
  return (
    <section
      className={"pj-stairs" + (vertical ? " pj-stairs-vertical" : "")}
      data-tour="evidence"
      aria-labelledby="pj-stairs-title"
    >
      <header>
        <span id="pj-stairs-title" className="pj-eyebrow">
          {pick("Kanıt düzeyi|Evidence level")}
        </span>
        <span className="pj-stairs-note">{note}</span>
      </header>
      <div className="pj-steps" role="img" aria-label={label}>
        {(vertical ? [...steps].reverse() : steps).map(({ key, i, on }) => (
          <div key={key} className="pj-step" data-on={on || undefined}>
            {on && !vertical && <Pawn />}
            {!vertical && <span className="pj-block" style={{ height: 18 + 14 * i }} />}
            <span className="pj-step-label">
              {t(LEVEL_KEY[key])}
              {on && vertical && " · " + pick("şu an|now")}
            </span>
          </div>
        ))}
      </div>
      {step === null && (
        <p className="pj-stairs-off" role="status">
          <Pawn />
          <span>
            <strong>{t("evidence.contradicts")}</strong> ·{" "}
            {pick(
              "Piyon basamakların dışında: veriler H0’a daha yakın. Yeni ölçümler tabloyu değiştirebilir.|The pawn is off the stairs: the data sit closer to H0. New readings can change this.",
            )}
          </span>
        </p>
      )}
      {move === "down" && previous && (
        <p className="pj-stairs-move" role="status">
          ↓ {pick("Son ölçümle indi|Dropped with the last reading")} · {t(LEVEL_KEY[previous])} →{" "}
          {t(LEVEL_KEY[level])}
        </p>
      )}
      {children}
    </section>
  );
}

/** Measures an element so the chart is drawn at its real pixel size. */
function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 600, h: 200 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      setBox({ w: Math.max(200, el.clientWidth), h: Math.max(90, el.clientHeight) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, ...box };
}

/** Graph-paper chart: error bars, dashed H1/H0, shared readings in orange. */
export function GraphPaper({ p }: { p: Project }) {
  const { t, pick, dayShort, num } = useI18n();
  const { ref, w, h } = useBox<HTMLDivElement>();
  const { points, h1, h0 } = chartLayout(p.data, w, h);
  const last = p.data.at(-1);
  const label = last
    ? pick("Ölçüm grafiği|Readings chart") +
      ": " +
      t("research.readings", { n: p.data.length }) +
      ", " +
      pick("son değer|last value") +
      " " +
      num(last.y, 2) +
      " ± " +
      num(last.s, 2) +
      ". " +
      pick("H1 ve H0 referans çizgileri.|H1 and H0 reference lines.")
    : t("research.noData");
  const labelEvery = Math.max(1, Math.ceil(points.length / 8));
  const shown = p.data.slice(-24);
  return (
    <div className="pj-chart" ref={ref}>
      <svg width={w} height={h} role="img" aria-label={label}>
        <defs>
          <pattern id="pj-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" className="pj-grid-line" />
          </pattern>
        </defs>
        <rect width={w} height={h} fill="url(#pj-grid)" />
        {points.length > 0 && (
          <g className="pj-ref">
            <path d={`M30 ${h1}H${w - 10}`} className="pj-h1" />
            <path d={`M30 ${h0}H${w - 10}`} className="pj-h0" />
            <text x="6" y={h1 + 4} className="pj-h1-text">
              H1
            </text>
            <text x="6" y={h0 + 4} className="pj-h0-text">
              H0
            </text>
          </g>
        )}
        {points.map((pt, i) => (
          <g key={i} className={pt.shared ? "pj-pt pj-pt-shared" : "pj-pt"}>
            <title>
              {dayShort(pt.t)} · {num(shown[i].y, 2)} ± {num(shown[i].s, 2)}
            </title>
            <path
              d={`M${pt.x} ${pt.top}V${pt.bottom}M${pt.x - 8} ${pt.top}h16M${pt.x - 8} ${pt.bottom}h16`}
            />
            <circle cx={pt.x} cy={pt.y} r="5" />
            {(i % labelEvery === 0 || i === points.length - 1) && (
              <text
                x={pt.x > w - 70 ? pt.x - 10 : pt.x + 10}
                y={pt.y - 8}
                textAnchor={pt.x > w - 70 ? "end" : "start"}
                className="pj-pt-date"
              >
                {dayShort(pt.t)}
              </text>
            )}
          </g>
        ))}
      </svg>
      {points.length === 0 && (
        <div className="pj-chart-empty">
          <strong>{t("research.noData")}</strong>
          <span>
            {pick(
              "İlk ölçüm haftalar ilerledikçe gelir. Ölçüm almak için haftayı bitir.|The first reading arrives as weeks pass. End the week to collect readings.",
            )}
          </span>
        </div>
      )}
    </div>
  );
}

/** A device or method name as Grafik shows it (no circumflex letters). */
export function usePlainNames() {
  const names = useNames();
  return {
    ...names,
    device: (d: number) => plain(names.device(d)),
    model: (m: number) => plain(names.model(m)),
    method: (q: number, m: number) => plain(names.method(q, m)),
    topic: (q: number) => plain(names.topic(q)),
    field: (q: number) => plain(names.field(q)),
  };
}
