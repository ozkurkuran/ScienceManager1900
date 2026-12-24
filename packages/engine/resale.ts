import type { Lab, Paper } from "../contracts";
import { pilot } from "../content";
import { opportunities, yearAt } from "./career";
import { deviceCost, fits, marketInventory } from "./edition";
import { condition } from "./operations";

/** Share of today's new price a device in perfect condition fetches. */
export const RESALE_BEST = 0.8;
/** Share a fully worn but working device still fetches. */
export const RESALE_WORN = 0.2;
/** Share a broken device fetches, sold for parts. */
export const RESALE_BROKEN = 0.15;
/** Open topics that make a model fully in demand. */
export const RESALE_DEMAND_TOPICS = 8;
/** A model the market no longer sells fetches this share of the price. */
export const RESALE_DISCONTINUED = 0.8;

/** Open topics anywhere that a device model can run: the market's need for it. */
export function resaleDemand(model: number, t: number, papers: Paper[], earlier = false) {
  return opportunities(t, papers, true, true, earlier).filter((q) =>
    [0, 1].some((m) =>
      fits(model, pilot[q].mode, pilot[q].key.slice(0, 3), m, q),
    ),
  ).length;
}

/** Demand multiplier: 0.6 with no open topic, rising to 1.2 at full demand. */
export const demandFactor = (topics: number) =>
  0.6 + 0.6 * Math.min(1, topics / RESALE_DEMAND_TOPICS);

/** Condition multiplier: 0.8 new, 0.2 fully worn, 0.15 broken. */
export function conditionFactor(z: Lab["devices"][number]) {
  if (z.broken) return RESALE_BROKEN;
  return RESALE_WORN + ((RESALE_BEST - RESALE_WORN) * condition(z)) / 100;
}

/**
 * Second-hand price of device d: today's new price, scaled by its condition,
 * by how many open topics it can serve, and down if the model is no longer sold.
 */
export function resaleValue(l: Lab, d: number, t: number, papers: Paper[]) {
  const z = l.devices[d];
  const year = yearAt(t);
  const current = marketInventory(l, year, true).includes(z.model);
  const price =
    deviceCost(z.model, l, year) *
    conditionFactor(z) *
    demandFactor(resaleDemand(z.model, t, papers, l.earlierTopics)) *
    (current ? 1 : RESALE_DISCONTINUED);
  return Math.max(0, Math.round(price / 100) * 100);
}

/** Measurements keep their original group even if a sale shifts the device. */
export function deviceGroup(l: Lab, d: number) {
  const z = l.devices[d];
  return [l.id, z.serial ?? d + (l.soldDevices ?? 0), z.epoch].join("/");
}

export function canSell(l: Lab, d: number) {
  if (!l.devices[d]) return false;
  const unfinished = l.projects.some(
    (p) => p.status !== "published" && p.d === d,
  );
  const drafted = Object.values(l.drafts ?? {}).some((x) => x.d === d);
  return !unfinished && !drafted;
}

/** Removes device d and renumbers projects, drafts and the breakdown log. */
export function removeDevice(
  l: Lab,
  d: number,
  breakdowns?: Record<number, number>,
) {
  if (!canSell(l, d)) throw Error("Device in use or missing");
  if (l.management && d < l.management.starter) l.management.starter--;
  const sold = l.soldDevices ?? 0;
  l.devices.forEach((z, i) => { z.serial ??= i + sold; });
  l.soldDevices = sold + 1;
  l.devices.splice(d, 1);
  for (const draft of Object.values(l.drafts ?? {})) if (draft.d > d) draft.d--;
  for (const p of l.projects) {
    if (p.d === d) p.d = -1;
    else if (p.d > d) p.d--;
  }
  if (l.groups) {
    l.groups.queue = l.groups.queue
      .filter((r) => r.deviceIndex !== d)
      .map((r) => (r.deviceIndex > d ? { ...r, deviceIndex: r.deviceIndex - 1 } : r));
    for (const g of l.groups.list) {
      g.lockedDevices = g.lockedDevices
        .filter((idx) => idx !== d)
        .map((idx) => (idx > d ? idx - 1 : idx));
    }
  }
  if (!breakdowns) return;
  const moved: Record<number, number> = {};
  for (const [k, v] of Object.entries(breakdowns)) {
    const i = Number(k);
    if (i < d) moved[i] = v;
    else if (i > d) moved[i - 1] = v;
  }
  for (const k of Object.keys(breakdowns)) delete breakdowns[Number(k)];
  Object.assign(breakdowns, moved);
}
