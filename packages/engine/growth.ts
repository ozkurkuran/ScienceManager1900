import {
  canShare,
  readyFor,
  currentFor,
  prepIndex,
  isPreparation,
  requirement,
} from "./technology";
import { annualCost } from "./management";
import { IDLE_DEVICE, IDLE_STAFF } from "./edition";
import type { Command, Lab, Paper } from "../contracts";
import { disciplines, b } from "../content";
import { affinity } from "./affinity";
import { fieldOf } from "./academy";
import {
  opportunities,
  PAYROLL_FLOOR_WEEKS,
  PAYROLL_GRACE_WEEKS,
  PAYROLL_RUNWAY_WEEKS,
  runwayWeeks,
  yearAt,
} from "./career";
import { resaleValue } from "./resale";
import { profileFor, signingCost } from "./development";
import { fits, deviceCost } from "./edition";
import { pilot } from "../content";

/** Weeks of spending, with the new salary, a lab keeps after a growth hire. */
export const GROWTH_RUNWAY_WEEKS = 156;
// Beyond three purchased units, protect a decade of idle costs in addition
// to the operating reserve. Never project beyond the end of the career.
export function equipmentReserve(l: Lab, year: number) {
  if (!l.technology || !l.management) return 0;
  const fleet = l.devices.length - l.management.starter + 1;
  return fleet < 4
    ? 0
    : fleet * IDLE_DEVICE * 52 * Math.min(10, Math.max(0, (year > 2026 ? 2101 : 2027) - year));
}
/** Fields closer than this to the lab's own are not worth a delegated hire. */
export const GROWTH_MIN_AFFINITY = 0.3;
/** A delegated purchase must open at least this many waiting topics. */
export const GROWTH_MIN_TOPICS = 1;

/** True when a device model can run topic q in either the standard or the alternative method. */
const runs = (model: number, q: number) =>
  [0, 1].some((m) =>
    fits(model, pilot[q].mode, pilot[q].key.slice(0, 3), m, q),
  );
/** True when the lab can start topic q with a working device of its own, or with none. */
const equipped = (l: Lab, q: number) =>
  (pilot[q].mode === 2 && canShare(l, q)) ||
  l.devices.some((z) => !z.broken && runs(z.model, q) && readyFor(l, q, z));
const useful = (l: Lab, model: number, q: number) =>
  requirement(l, q)?.access === "multi" && prepIndex(l, q) < 0
    ? isPreparation(model)
    : runs(model, q) && currentFor(l, q, { model });
/** Models offered by the market's buy actions. */
const offered = (actions: Command[]) =>
  actions.filter((a) => a.type === "buy").map((a) => a.i!);

/** The caller supplies the available alternatives for this growth decision. */
function idleAndSolvent(l: Lab, t: number, actions: Command[]) {
  return (
    !!l.openFields &&
    !l.projects.some((p) => p.status === "active") &&
    !actions.some((a) => a.type === "open") &&
    runwayWeeks(l, t) === Infinity
  );
}
/** Unlocked topics the lab has not started yet. */
const freshTopics = (l: Lab, t: number, papers: Paper[]) => {
  const started = new Set(l.projects.map((p) => p.q));
  return opportunities(t, papers, true, true, l.earlierTopics).filter((q) => !started.has(q));
};

/**
 * When an idle lab's open fields still have topics it cannot start for want of
 * a device, buy the market device that serves the most of them (the cheapest
 * on a tie), keeping the device price plus three years of spending in cash.
 */
export function growthPurchase(
  l: Lab,
  t: number,
  actions: Command[],
  market: Command[],
  papers: Paper[],
  weeklyBurn: number,
): Command | undefined {
  if (!idleAndSolvent(l, t, actions)) return undefined;
  const blocked = freshTopics(l, t, papers).filter(
    (q) => l.openFields!.includes(fieldOf(q, true)) && !equipped(l, q),
  );
  if (!blocked.length) return undefined;
  let best: { c: Command; topics: number; price: number } | undefined;
  for (const c of market) {
    if (c.type !== "buy") continue;
    const price = deviceCost(c.i!, l, yearAt(t));
    if (
      l.cash <
      price + GROWTH_RUNWAY_WEEKS * weeklyBurn + equipmentReserve(l, yearAt(t))
    )
      continue;
    const topics = blocked.filter((q) => useful(l, c.i!, q)).length;
    if (
      topics >= GROWTH_MIN_TOPICS &&
      (!best ||
        topics > best.topics ||
        (topics === best.topics && price < best.price))
    )
      best = { c, topics, price };
  }
  return best?.c;
}

/**
 * When a delegated lab has finished every topic its fields offer, hire the
 * researcher who opens the closest field that still has fresh topics the lab
 * can run with its devices or with one on the market, as long
 * as the lab can pay the signing fee and three more years of spending
 * and its cash has not fallen over the past year (no hire-and-release churn).
 * Returns undefined when the lab is busy, short of cash or has no such hire.
 */
export function growthHire(
  l: Lab,
  t: number,
  actions: Command[],
  papers: Paper[],
  weeklyBurn: number,
  market: Command[] = [],
): Command | undefined {
  if (!idleAndSolvent(l, t, actions)) return undefined;
  const models = offered(market);
  const fresh = new Map<number, number>();
  const prices = new Map<number, number>();
  for (const q of freshTopics(l, t, papers)) {
    // Topics count when the lab's devices, or one it could buy, can run them.
    const f = fieldOf(q, true);
    if (l.openFields!.includes(f)) continue;
    const price = equipped(l, q)
      ? 0
      : Math.min(
          ...models
            .filter((model) => useful(l, model, q))
            .map((model) => deviceCost(model, l, yearAt(t))),
        );
    if (!Number.isFinite(price)) continue;
    prices.set(f, Math.min(prices.get(f) ?? Infinity, price));
    fresh.set(f, (fresh.get(f) ?? 0) + 1);
  }
  const own = l.openFields!.map((f) => disciplines[f]);
  let best:
    { c: Command; score: number; topics: number; cost: number } | undefined;
  for (const c of actions) {
    if (c.type !== "recruit") continue;
    const cost = signingCost(c.i!, c.d!);
    const salary = b.salary[c.i! - 1];
    const yearly = annualCost(cost, salary, IDLE_STAFF, 26);
    const reserve =
      cost + GROWTH_RUNWAY_WEEKS * (weeklyBurn + salary) + 26 * IDLE_STAFF;
    if (l.cash < reserve) continue;
    for (const code of profileFor(c.d!)?.fields ?? []) {
      const f = disciplines.indexOf(code);
      const topics = fresh.get(f) ?? 0;
      if (!topics || l.cash < reserve + prices.get(f)!) continue;
      const fit = Math.max(...own.map((o) => affinity(o, code)));
      if (fit < GROWTH_MIN_AFFINITY) continue;
      const score = (fit * Math.sqrt(topics)) / yearly;
      const better =
        !best ||
        score > best.score ||
        (score === best.score &&
          (topics > best.topics ||
            (topics === best.topics && cost < best.cost)));
      if (better) best = { c, score, topics, cost };
    }
  }
  return best?.c;
}

/**
 * When a delegated lab's cash is running down (the payroll rule's test), sell
 * the device that no fresh topic in its open fields needs, the dearest first.
 * Devices still needed, or the lab's last working one, are kept.
 */
export function growthSale(
  l: Lab,
  t: number,
  sells: Command[],
  papers: Paper[],
  weeklyBurn: number,
): Command | undefined {
  if (!l.openFields) return undefined;
  const pressed =
    (t >= PAYROLL_GRACE_WEEKS && runwayWeeks(l, t) < PAYROLL_RUNWAY_WEEKS) ||
    l.cash < PAYROLL_FLOOR_WEEKS * weeklyBurn;
  if (!pressed) return undefined;
  const wanted = freshTopics(l, t, papers).filter((q) =>
    l.openFields!.includes(fieldOf(q, true)),
  );
  const working = l.devices.filter((z) => !z.broken).length;
  let best: { c: Command; price: number } | undefined;
  for (const c of sells) {
    if (c.type !== "sell") continue;
    const z = l.devices[c.d!];
    if (!z.broken && working <= 1) continue;
    if (
      wanted.some((q) => {
        if (!l.technology)
          return (
            runs(z.model, q) &&
            pilot[q].mode !== 2 &&
            !l.devices.some(
              (other, d) => d !== c.d && !other.broken && runs(other.model, q),
            )
          );
        if (pilot[q].mode === 2 && canShare(l, q)) return false;
        if (
          requirement(l, q)?.access === "multi" &&
          isPreparation(z.model) &&
          !l.devices.some(
            (other, d) =>
              d !== c.d && !other.broken && isPreparation(other.model),
          )
        )
          return true;
        return (
          runs(z.model, q) &&
          currentFor(l, q, z) &&
          !l.devices.some(
            (other, d) =>
              d !== c.d &&
              !other.broken &&
              runs(other.model, q) &&
              currentFor(l, q, other),
          )
        );
      })
    )
      continue;
    const price = resaleValue(l, c.d!, t, papers);
    if (!best || price > best.price) best = { c, price };
  }
  return best?.c;
}
