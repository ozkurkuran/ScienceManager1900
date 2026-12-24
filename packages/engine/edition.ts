import { generations, techFields } from "../content/technology";
import { facilityFields, researchFacility } from "../content/routes";
import { equipment, equipmentIds, specifications, supports } from "../content/equipment";
import { instruments, deviceCost as baseCost, deviceSigma as baseSigma } from "../content/instruments";
// Edition 2 economy: money follows recent scientific quality instead of a lifetime cap.
import { disciplines, b, catalog, edition, history, pilot } from "../content";
import type { Lab, Paper, World } from "../contracts";
import { evidence } from "./math";
import { countFields, topicFieldIndex } from "./topicIndex";
import type { Reading } from "../contracts";

export const economy = edition.economy;
export const isEdition = (w: Pick<World, "edition">) => w.edition === 2;

// Same scale as the academy's journal score, plus the priority credit.
export function paperScore(p: Paper) {
  return (
    1 +
    p.j +
    Number(p.p >= b.pre) +
    Number(p.groups >= 2) +
    2 * Number(p.verification) +
    2 * Number(!!p.priority)
  );
}

// A career may expand beyond its founding departments: count every field the
// institute has worked in, never fewer than it was founded with.
export function fieldsInUse(l: Lab, proposed?: number) {
  let used = proposed === undefined ? 0 : 1 << topicFieldIndex[proposed];
  for (const p of l.projects) used |= 1 << topicFieldIndex[p.q];
  return Math.max(l.fields ?? 5, countFields(used));
}

// Smaller institutes carry a smaller fixed cost.
export const overhead = (l: Lab, proposed?: number) =>
  l.fields === undefined
    ? b.weekly
    : Math.round(
        b.weekly *
          (economy.overheadBase + economy.overheadPerField * fieldsInUse(l, proposed)),
      );

export const IDLE_DEVICE = 165;
export const IDLE_STAFF = 75;

// Express equipment prices in game currency, with bounded cost growth.
// Sector investment rotates every four years, reducing procurement costs.
export function marketCycle(year: number, field?: string) {
  const elapsed = Math.max(0, year - 1900);
  const inflation = Math.min(20, Math.floor(elapsed / 5));
  const crisis = historicalTight(year) ? 8 : 0;
  const index = field ? disciplines.indexOf(field) : -1;
  const investment = elapsed >= 4 && index >= 0 && index % 4 === Math.floor(elapsed / 4) % 4 ? 10 : 0;
  return { inflation, crisis, investment, factor: (100 + inflation + crisis - investment) / 100 };
}

/** Grants and publication income follow 60% of structural inflation, excluding shocks. */
export const incomeFactor = (l: Lab | undefined, year: number) =>
  l?.management ? 1 + marketCycle(year).inflation * 0.006 : 1;

export function carryingCosts(l: Lab) {
  if (!l.management) return { equipment: 0, staff: 0 };
  const active = l.projects.filter(p => p.status === "active");
  let devices = 0, staff = 0;
  for (let d = l.management.starter; d < l.devices.length; d++)
    if (!active.some(p => p.d === d)) devices++;
  for (const i of l.staff) if (i && !active.some(p => p.team.includes(i))) staff++;
  return { equipment: devices * IDLE_DEVICE, staff: staff * IDLE_STAFF };
}

export function idleSurcharge(l: Lab, kind: "device" | "staff") {
  if(!l.management) return 0;
  const base = kind === "device" ? IDLE_DEVICE : IDLE_STAFF;
  const { inflation, crisis } = marketCycle(l.management.year);
  const idle = carryingCosts(l);
  const cost = overhead(l) + idle.equipment + idle.staff;
  return Math.round((cost + base) * (100 + inflation + crisis) / 100) - operatingCost(l);
}

export function operatingCost(l: Lab, proposed?: number) {
  const { equipment, staff } = carryingCosts(l);
  const cost = overhead(l, proposed) + equipment + staff;
  if (!l.management) return cost;
  const { inflation, crisis } = marketCycle(l.management.year);
  return Math.round(cost * (100 + inflation + crisis) / 100);
}

// Papers are appended in time order, so only the recent tail is scanned.
// Funders judge output against capacity: five departments is the reference.
// A founding credit fades over the first assessment window.
export function standing(id: number, papers: Paper[], t: number, fields = 5) {
  let s = 0;
  const own = new Set<number>();
  const launch = economy.launchStanding * Math.max(0, 1 - t / economy.window);
  for (let n = papers.length - 1; n >= 0; n--) {
    const p = papers[n];
    if (t - p.t > economy.window) break;
    if (p.a === id) {
      s += paperScore(p);
      own.add(topicFieldIndex[p.q]);
    }
    for (const ref of p.refs)
      if (ref.startsWith(id + "/") && p.a !== id) s += economy.citationWeight;
  }
  return Math.min(
    economy.standingCap,
    Math.round(
      Math.max(
        launch,
        s * (5 / Math.max(fields, own.size)) ** economy.capacityExponent,
      ),
    ),
  );
}

export const standingSupport = (l: Lab) =>
  economy.supportPerPoint * (l.standing ?? 0);
// Budgets follow institute size; the competitive grant also follows recent output.
export const size = (l: Lab) =>
  1 - economy.sizeWeight * (1 - overhead(l) / b.weekly);
// Edition 2 history (tools/context.py): ECO sets how generous public money is in a
// year, FUN widens competitive funding as agencies are founded.
const at = (series: number[], year: number) =>
  series[Math.min(series.length - 1, Math.max(0, year - history.first))];
export const publicFunding = (year: number) =>
  Math.min(1.25, Math.max(0.8, at(history.eco, year)));
export const fundingBodies = (year: number) =>
  0.85 + (0.15 * at(history.agencies, year)) / history.agencyTotal;
export const historicalTight = (year: number) => at(history.tight, year) === 1;
export const tightCause = (year: number) =>
  history.cause[year - history.first] ?? "";
import { researchScale } from "./strategy";
export const grantAmount = (l: Lab, i: number, year = 1900) =>
  l.standing === undefined
    ? Math.round(b.grant[i] * researchScale(l).grantFactor)
    : Math.round(
        b.grant[i] * researchScale(l).grantFactor *
          size(l) *
          publicFunding(year) * incomeFactor(l, year) *
          (i
            ? fundingBodies(year) *
              (economy.grantFloor +
                (economy.grantSlope * l.standing) / economy.standingCap)
            : 1),
      );
export const standingGrant = (l: Lab) =>
  Math.min(economy.grantCap, economy.grantPerPoint * (l.standing ?? 0));

// Strong results pay more, null results still pay something, weak ones least.
export function quality(data: Reading[]) {
  const e = evidence(data);
  return e.strong ? 3 : e.p >= b.pre ? 2 : e.p >= 0.1 ? 1 : 0;
}
export const royaltyFactor = (data: Reading[]) =>
  economy.royaltyQuality[quality(data)];

// Edition 2 sells devices from their period on (EQU), prices fall as suppliers
// multiply (COM) and demanding instruments break more often (EQU upkeep).
const dated = (l?: Lab) => l?.standing !== undefined;
export const suppliersIn = (year: number) => at(history.suppliers.count, year);
export const supplyPrice = (year: number) =>
  1.15 - (0.3 * at(history.suppliers.count, year)) / history.suppliers.total;
export const deviceCost = (model: number, l?: Lab, year?: number) =>
  dated(l) && year !== undefined
    ? Math.round((baseCost(model) * supplyPrice(year) * (l?.management ? marketCycle(year, deviceField(model)).factor : 1)) / 100) * 100
    : baseCost(model);
export const deviceSigma = (l: Lab, model: number) =>
  dated(l) && model === 0 ? edition.devices.startSigma : baseSigma(model);
const MEDIAN_UPKEEP = 58;
export const breakRate = (l: Lab, model: number, week?:number) =>
  (week !== undefined && week <= (l.safeUntil ?? -1) ? 0.5 : 1) *
  (dated(l) || equipment[model]
    ? b.breakRate *
      Math.min(
        1.5,
        Math.max(0.5, (specifications.get(model)?.upkeep ?? history.devices.upkeep[model] ?? MEDIAN_UPKEEP) / MEDIAN_UPKEEP),
      )
    : b.breakRate);
/** Kind of a device model: 0 optical, 1 electrical, 2 field instrument. */
export const deviceKind = (model: number) => specifications.get(model)?.kind ?? instruments[model]?.mode ?? catalog.kind[model];
/** General physics devices past the first two, and chemistry devices, run both methods. */
export const versatile = (model: number) =>
  !equipment[model] && !instruments[model] && catalog.kind[model] !== 2 && model >= 2;
/**
 * Whether a device can run method m on a topic of the given mode and field.
 * Mode 2 topics run without a device or on a field instrument of their field.
 */
export function fits(model: number, mode: number, field: string, m: number, q?: number) {
  const route = q === undefined ? undefined : researchFacility(q);
  if (route) {
    if (m === 1 || mode !== route.mode || field !== pilot[q!].key.slice(0,3)) return false;
    return generations.get(model)?.base === route.model || model === route.model || (route.models.includes(model) &&
      !!equipment[model]?.areas.includes(field));
  }
  if (techFields(model)) return false;
  if (equipment[model]) return m !== 1 && supports(model, mode, field, q === undefined ? undefined : pilot[q]?.key);
  const kind = deviceKind(model),
    own = deviceField(model);
  if (mode === 2) return kind === 2 && own === field && m !== 1;
  if (kind === 2 || (field && own && own !== field)) return false;
  return m !== 1 ? kind === mode : versatile(model) && kind !== mode;
}
/** Answers of fits() for science topics, two methods per topic: 0 not asked yet, 1 no, 2 yes. */
const fitTable = new Map<number, Uint8Array>();
/** Whether a device can run method m (0 or 1) on a science topic. The catalogue never changes, so each answer is kept. */
export function fitsTopic(model: number, q: number, m: 0 | 1): boolean {
  let row = fitTable.get(model);
  if (!row) fitTable.set(model, row = new Uint8Array(pilot.length * 2));
  const at = q * 2 + m;
  if (!row[at]) row[at] = fits(model, pilot[q].mode, pilot[q].key.slice(0, 3), m, q) ? 2 : 1;
  return row[at] === 2;
}
export const deviceField = (i: number) => equipment[i]?.areas[0] ?? instruments[i]?.field ?? catalog.field[i];
export const deviceAreas = (model:number) =>
  (model===850||generations.get(model)?.base===850?disciplines:techFields(model)) ?? equipment[model]?.areas ?? [deviceField(model)];
export const deviceYear = (i: number) =>
  equipment[i]?.year ?? history.devices.since[i] ?? instruments[i]?.since ?? 1900;

// All dated labs share the same catalogue during a calendar year.
const yearlyInventory = new Map<number, readonly number[]>();
const specialistModels = Object.keys(instruments).map(Number);

// Short scenarios have no historical unlocks. Fictional topics only use
// optical and electrical measurements, so omit analysis-only instruments.
export function marketInventory(l: Lab, year: number, science: boolean) {
  const cacheable = dated(l) && science;
  const key=l.technology?year:-year;
  const cached = cacheable && yearlyInventory.get(key);
  if (cached) return cached;
  const models = deviceModels(l, year);
  if (!dated(l) && science) models.push(8, 12, 16);
  for (const i of specialistModels) {
    if ((!l.technology && generations.has(i)) || (!dated(l) && facilityFields(i)) || models.includes(i) || (!science && deviceKind(i) === 2)) continue;
    if (!dated(l) || deviceYear(i) <= year) models.push(i);
  }
  for (const i of equipmentIds) {
    if (dated(l) && deviceYear(i) > year) continue;
    if (!science && deviceKind(i) === 2) continue;
    models.push(i);
  }
  if (cacheable) yearlyInventory.set(key, Object.freeze(models));
  return models;
}

/** Base catalogue, before adding specialist instruments. */
export function deviceModels(l: Lab, year: number) {
  return dated(l)
    ? catalog.cost.flatMap((_, i) =>
        history.devices.since[i] <= year ? [i] : [],
      )
    : b.cost.map((_, i) => i);
}
