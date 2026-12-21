import {
  canShare, currentFor, requirement, prepIndex, isPreparation, idleSurcharge,
  DEVICELESS_SIGMA,
  deviceCost,
  deviceSigma,
  fits,
  topicField,
  yearAt,
} from "../../../../packages/engine";
/**
 * Guide recommendations over the player-knowledge projection (`View`).
 * Pure functions so the coaching rules can be tested without the UI.
 */
import { burn, evidence, type View } from "../../../../packages/engine";
import { b } from "../../../../packages/content";
import type { Command } from "../../../../packages/contracts";
import { placement } from "./comparison";
import { freeStaff, ownPapers, questionsOf, setupCost } from "./selectors";

/** Cash that should remain after a purchase or hire, in weeks of costs. */
export const SAFE_RUNWAY = 26;
/** Below this many weeks of cash the guide points to open grant calls first. */
export const FUNDING_RUNWAY = 40;
/** Readings beyond the journal minimum before an unclear result is sent anyway. */
export const EXTRA_READINGS = 4;

/** Discipline of a question: its catalogue prefix, or its material. */
export const fieldOf = (v: View, q: number) => {
  const topic = questionsOf(v)[q] as { key?: string; material: string };
  return topic.key ? topic.key.slice(0, 3) : topic.material;
};

const weeksLeft = (cash: number, weekly: number) =>
  weekly > 0 ? cash / weekly : Infinity;

/**
 * Open actions, best first: disciplines with the least own work lead, then
 * a discipline other than the last paper's, then the lowest setup cost.
 */
export function rankOffers(v: View, acts: Command[]): Command[] {
  const l = v.lab;
  const work = new Map<string, number>();
  for (const q of [
    ...ownPapers(v).map((p) => p.q),
    ...l.projects.filter((p) => p.status !== "published").map((p) => p.q),
  ])
    work.set(fieldOf(v, q), (work.get(fieldOf(v, q)) ?? 0) + 1);
  const papers = ownPapers(v);
  const last = papers.length ? fieldOf(v, papers[papers.length - 1].q) : null;
  const score = (c: Command) => [
    work.get(fieldOf(v, c.q!)) ?? 0,
    fieldOf(v, c.q!) === last ? 1 : 0,
    setupCost(v, c.q!),
  ];
  const seen = new Set<number>();
  return acts
    .filter((c) => c.type === "open" && !l.drafts?.[c.q!] && (c.m ?? 0) === 0)
    .sort((a, c) => {
      const x = score(a),
        y = score(c);
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
    })
    .filter((c) => !seen.has(c.q!) && !!seen.add(c.q!));
}

/** A measurement need: a topic mode and, for field instruments, its field. */
type Need = { mode: number; field: string; q: number };

/** Needs the lab should equip for, most urgent first. */
function neededKinds(v: View, acts: Command[]): Need[] {
  const l = v.lab;
  const qs = questionsOf(v);
  const need = (q: number): Need => ({
    q,
    mode: qs[q].mode,
    field: topicField(v.science, q),
  });
  const started = new Set(l.projects.map((p) => p.q));
  const openable = new Set(
    acts.filter((c) => c.type === "open").map((c) => c.q),
  );
  // Some analysis topics require a local test bench.
  const out = v.available
    .filter((q) => (qs[q].mode !== 2 || !canShare(l,q)) && !started.has(q) && !openable.has(q))
    .map(need);
  const papers = ownPapers(v);
  const last = papers[papers.length - 1];
  if (last && last.p < b.pre) out.push(need(last.q));
  const keys = new Set<string>();
  return out.filter((n) => {
    const key = String(n.q);
    return !keys.has(key) && !!keys.add(key);
  });
}

/**
 * A device purchase worth suggesting: it serves a need the lab cannot meet or
 * meets poorly, it is more precise than what the lab owns for that need (or
 * than analysis without an instrument), and it leaves at least SAFE_RUNWAY
 * weeks of cash.
 */
export function deviceAdvice(
  v: View,
  acts: Command[],
): { buy: Command; reason: "missing" | "precision" } | null {
  const l = v.lab;
  const weekly = burn(l);
  for (const { mode, field, q } of neededKinds(v, acts)) {
    const desk=requirement(l,q)?.access==="multi"&&prepIndex(l,q)<0;
    const serves = (model: number) => desk?isPreparation(model):fits(model, mode, field, 0, q);
    const owned = l.devices
      .filter((z) => serves(z.model) && (desk||currentFor(l,q,z)))
      .map((z) => deviceSigma(l, z.model));
    const best = Math.min(...owned, mode === 2 && canShare(l,q) ? DEVICELESS_SIGMA : Infinity);
    const buy = acts
      .filter(
        (c) =>
          c.type === "buy" &&
          serves(c.i!) && (desk||currentFor(l,q,{model:c.i!})) &&
          (placement(v, c.i!)?.sigma ?? Infinity) < best &&
          weeksLeft(l.cash - deviceCost(c.i!, l, yearAt(v.t)), weekly + idleSurcharge(l, "device")) >=
            SAFE_RUNWAY,
      )
      .sort(
        (a, c) =>
          deviceCost(a.i!, l, yearAt(v.t)) - deviceCost(c.i!, l, yearAt(v.t)),
      )[0];
    if (buy) return { buy, reason: owned.length ? "precision" : "missing" };
  }
  return null;
}

/**
 * A hire worth suggesting: nobody is free for the waiting questions, or the
 * team is small for the institute's record. The new salary must still leave
 * SAFE_RUNWAY weeks of cash.
 */
export function hireAdvice(v: View, acts: Command[]): Command | null {
  const l = v.lab;
  const waiting = v.available.some((q) => !l.projects.some((p) => p.q === q));
  const busy = freeStaff(v).length === 0;
  const small = l.staff.length < 2 + Math.floor(ownPapers(v).length / 3);
  if (!waiting || !(busy || small)) return null;
  return (
    acts
      .filter(
        (c) =>
          c.type === "hire" &&
          weeksLeft(
            l.cash - b.salary[c.i! - 1] * b.hireWeeks,
            burn(l) + b.salary[c.i! - 1] + idleSurcharge(l, "staff"),
          ) >= SAFE_RUNWAY,
      )
      .sort((a, c) => b.salary[a.i! - 1] - b.salary[c.i! - 1])[0] ?? null
  );
}

/**
 * Whether to recommend submitting: the journal minimum is met and the data
 * are no longer unclear, or more readings have stopped helping.
 */
export function submitReady(
  data: Parameters<typeof evidence>[0],
  target: number,
): "ready" | "unclear" | "wait" {
  if (data.length < target) return "wait";
  const p = evidence(data).p;
  if (p >= b.pre || p < 0.1) return "ready";
  return data.length >= target + EXTRA_READINGS ? "ready" : "unclear";
}
