import type { Command, Lab, Paper } from "../contracts";
import { b, disciplines, fields, futureStart, laterStart, pilot, registry } from "../content";
import { annualCost } from "./management";
import { IDLE_STAFF } from "./edition";
import { realized } from "./sciencePlan";
import { profileFor } from "./development";
import { affinity, kinship, relatedExperience } from "./affinity";
import { parentOf, unlockYear, yearAt, discipline } from "./career";
import { candidates, historicalProfiles, signingCost, vacantPost } from "./development";
import { deviceCost, fits, marketInventory } from "./edition";
import { canShare, currentFor, requirement } from "./technology";
import { topicSetup } from "./society";

/**
 * Scientific career map (PLANNING.md B0–B1, B3). Pure functions over content
 * and a lab's visible state: they never consult future draws, hidden truths or
 * unpublished rival work, so the map can be shown at any time without changing
 * the world.
 */

/** The five reporting periods of the career plan. */
export const CAREER_PERIODS = [
  [1900, 1929],
  [1930, 1960],
  [1961, 1990],
  [1991, 2010],
  [2011, 2026],
] as const;
/** Last year a plan made in `year` may look at: a career in history never sees the fiction after 2026. */
const horizonOf = (year: number) => (year > 2026 ? 2100 : 2026);
export const periodIndex = (year: number) =>
  CAREER_PERIODS.findIndex(([from, to]) => year >= from && year <= to);

/**
 * B1 Subspecialty topic clusters: modeled over existing 22 disciplines and
 * topic keywords without creating extra discipline IDs or linear tech trees.
 */
export type SubspecialtyCluster = {
  id: string;
  name: string;
  fields: string[];
  keywords: string[];
};

export const SUBSPECIALTIES: readonly SubspecialtyCluster[] = [
  {
    id: "semiconductors",
    name: "Yarı iletkenler|Semiconductors",
    fields: ["PHY", "EEE", "MSE"],
    keywords: ["transistor", "semiconductor", "silicon", "diode", "yarı iletken", "silisyum", "çip"],
  },
  {
    id: "quantum",
    name: "Kuantum teknolojileri|Quantum technologies",
    fields: ["PHY", "NAN", "CSE"],
    keywords: ["quantum", "kuantum", "qubit", "kübit", "superconduct", "süperiletken", "laser", "lazer"],
  },
  {
    id: "advanced-materials",
    name: "İleri malzemeler|Advanced materials",
    fields: ["MSE", "NAN", "CHE"],
    keywords: ["polymer", "polimer", "graphene", "grafen", "alloy", "alaşım", "crystal", "kristal", "nano"],
  },
  {
    id: "energy-storage",
    name: "Yenilenebilir enerji ve depolama|Renewable energy and storage",
    fields: ["ENE", "CHE", "PHY"],
    keywords: ["battery", "pil", "batarya", "solar", "güneş", "nuclear", "nükleer", "fuel", "yakıt", "fission"],
  },
  {
    id: "genetics-biotech",
    name: "Genetik ve biyoteknoloji|Genetics and biotechnology",
    fields: ["BIO", "MED", "AGR"],
    keywords: ["dna", "rna", "gene", "gen", "crispr", "protein", "pcr", "sequence", "dizile"],
  },
  {
    id: "comp-neuro",
    name: "Hesaplamalı sinirbilim|Computational neuroscience",
    fields: ["NEU", "AIM", "PSY"],
    keywords: ["neuron", "nöron", "synap", "sinaps", "brain", "beyin", "cortex", "korteks", "neural"],
  },
  {
    id: "drug-design",
    name: "İlaç tasarımı|Drug design",
    fields: ["PHA", "CHE", "MED"],
    keywords: ["drug", "ilaç", "antibiotic", "antibiyotik", "receptor", "reseptör", "vaccine", "aşı"],
  },
  {
    id: "clinical-implants",
    name: "Klinik ölçüm ve implantlar|Clinical measurement and implants",
    fields: ["BME", "MED", "INS"],
    keywords: ["implant", "prosthe", "protez", "mri", "imaging", "görüntü", "pacemaker", "kalp", "ekg"],
  },
  {
    id: "robotics-computing",
    name: "Robotik ve hesaplamalı bilimler|Robotics and computational sciences",
    fields: ["MAT", "CSE", "AIM", "MEC"],
    keywords: ["robot", "algorithm", "algoritma", "network", "ağ", "learning", "öğrenme", "statist", "istatistik"],
  },
];

/** Topic counts per subspecialty cluster; the fictional topics count only in a career that went on. */
export function subspecialtyCounts(fieldCode?: string, future = false) {
  return SUBSPECIALTIES.filter((s) => !fieldCode || s.fields.includes(fieldCode)).map(
    (s) => {
      const matching = pilot.filter((t, q) => {
        if (q >= futureStart && !future) return false;
        const code = t.key.slice(0, 3);
        if (!s.fields.includes(code)) return false;
        const text = (t.property ?? "").toLowerCase();
        return s.keywords.some((kw) => text.includes(kw));
      }).length;
      return { ...s, topics: matching };
    },
  );
}

let byFieldCache: Map<string, number[]> | undefined;
function getByField() {
  if (!byFieldCache) {
    byFieldCache = new Map<string, number[]>();
    pilot.forEach((_, q) => {
      const code = discipline(q);
      const list = byFieldCache!.get(code) ?? [];
      list.push(q);
      byFieldCache!.set(code, list);
    });
    for (const list of byFieldCache.values())
      list.sort((x, y) => unlockYear(x, true) - unlockYear(y, true) || x - y);
  }
  return byFieldCache;
}

/** Topic indexes of a field in historical order (Edition 2 chronology). */
export const fieldTopics = (code: string) => getByField().get(code) ?? [];

/** Direct affinity links of the registry, both directions. */
export function directLinks(code: string) {
  return (registry.links as [string, string, number][])
    .flatMap(([a, b, w]) => (a === code ? [[b, w]] : b === code ? [[a, w]] : []))
    .map(([other, w]) => ({ code: other as string, weight: w as number }))
    .sort((x, y) => y.weight - x.weight || (x.code < y.code ? -1 : 1));
}

export type TopicAccess = {
  /** "none" needs no own instrument; "device" needs a purchasable model. */
  kind: "none" | "device" | "never";
  /** First calendar year (≥ the topic year) in which the topic can be run. */
  year?: number;
  /** Cheapest fitting model on the market in that year. */
  model?: number;
  access?: "theory" | "shared" | "single" | "multi";
};

const accessCache = new Map<string, TopicAccess>();
/**
 * Earliest year a fresh dated lab could run topic q with its own instrument or
 * without one. `owned` models (already in the lab) count from `from`.
 */
export function topicAccess(
  l: Lab,
  q: number,
  from = 1900,
  owned: number[] = [],
): TopicAccess {
  const start = Math.max(from, unlockYear(q, true));
  const horizon = horizonOf(from);
  const key = l.technology ? [q, start, horizon, owned.join(",")].join("/") : "";
  const hit = key && accessCache.get(key);
  if (hit) return hit;
  const mode = pilot[q].mode;
  const field = discipline(q);
  const access = requirement(l, q)?.access;
  const fitsModel = (model: number) =>
    (fits(model, mode, field, 0, q) || fits(model, mode, field, 1, q)) &&
    currentFor(l, q, { model });
  let out: TopicAccess = { kind: "never", access };
  if (start > horizon) out = { kind: "never", access };
  else if (mode === 2 && canShare({ ...l, projects: [] }, q))
    out = { kind: "none", year: start, access };
  else if (owned.some(fitsModel))
    out = { kind: "device", year: start, model: owned.find(fitsModel), access };
  else
    for (let year = start; year <= horizon; year++) {
      const models = marketInventory(l, year, true).filter(fitsModel);
      if (!models.length) continue;
      const model = models.reduce((a, c) =>
        deviceCost(c, l, year) < deviceCost(a, l, year) ? c : a,
      );
      out = { kind: "device", year, model, access };
      break;
    }
  if (key) accessCache.set(key, out);
  return out;
}

/** Historical researchers whose profile covers a field, in order of availability. */
export function fieldSpecialists(code: string) {
  return historicalProfiles
    .filter((p) => p.fields.includes(code))
    .sort((a, b) => a.start - b.start || a.id - b.id);
}

export type FieldProfile = {
  code: string;
  topics: number;
  byPeriod: number[];
  firstYear?: number;
  lastYear?: number;
  firstSpecialist?: { year: number; id: number; name: string };
  specialistsByPeriod: number[];
  /** Longest stretch between consecutive topic years, including the 2026 tail. */
  longestGap: { from: number; to: number; years: number };
  /** Topics whose access never opens before 2026 end. */
  unreachable: number[];
  /** First topic a lab with the field open could actually start, and when. */
  firstRunnable?: { q: number; year: number; access: TopicAccess };
  /** Deepest chain of explicit prerequisites. */
  chainDepth: number;
  /** Topics whose prerequisite lies in another field. */
  crossPrerequisites: number;
  neighbours: { code: string; weight: number }[];
  founding: boolean;
};

/** Static profile of a field up to 2026 from content and the market catalogue (B0). */
export function fieldProfile(l: Lab, code: string): FieldProfile {
  const list = fieldTopics(code).filter((q) => q < futureStart);
  const years = list.map((q) => unlockYear(q, true));
  const byPeriod = CAREER_PERIODS.map(
    ([a, b]) => years.filter((y) => y >= a && y <= b).length,
  );
  const people = fieldSpecialists(code);
  const specialistsByPeriod = CAREER_PERIODS.map(
    ([a, b]) => people.filter((p) => p.start <= b && p.end >= a).length,
  );
  let gap = {
    from: 1900,
    to: years[0] ?? 2026,
    years: (years[0] ?? 2026) - 1900,
  };
  const points = [...years, 2026];
  for (let i = 1; i < points.length; i++)
    if (points[i] - points[i - 1] > gap.years)
      gap = {
        from: points[i - 1],
        to: points[i],
        years: points[i] - points[i - 1],
      };
  const unreachable: number[] = [];
  let firstRunnable: FieldProfile["firstRunnable"];
  for (const q of list) {
    const a = topicAccess(l, q);
    if (a.kind === "never") unreachable.push(q);
    else if (!firstRunnable || a.year! < firstRunnable.year)
      firstRunnable = { q, year: a.year!, access: a };
  }
  const depth = new Map<number, number>();
  const chain = (q: number): number => {
    if (depth.has(q)) return depth.get(q)!;
    depth.set(q, 0);
    const parent = parentOf(q, true);
    const d = parent < 0 ? 0 : 1 + chain(parent);
    depth.set(q, d);
    return d;
  };
  const first = people.find((p) => p.start <= 2026);
  return {
    code,
    topics: list.length,
    byPeriod,
    firstYear: years[0],
    lastYear: years.at(-1),
    firstSpecialist: first && {
      year: Math.max(1900, first.start),
      id: first.id,
      name: first.name,
    },
    specialistsByPeriod,
    longestGap: gap,
    unreachable,
    firstRunnable,
    chainDepth: Math.max(0, ...list.map(chain)),
    crossPrerequisites: list.filter((q) => {
      const parent = parentOf(q, true);
      return parent >= 0 && discipline(parent) !== code;
    }).length,
    neighbours: directLinks(code),
    founding: fields.includes(code),
  };
}

/** Fields the lab can already work in: open specialties, or its founding field. */
export function baseFields(l: Lab) {
  const open = (l.openFields ?? []).map((i) => disciplines[i]);
  return open.length ? open : [fields[0]];
}

export type RouteBlocker =
  | { kind: "noSpecialist"; next?: number }
  | { kind: "noTopic"; next?: number }
  | { kind: "noDevice"; next?: number }
  | { kind: "noPost" }
  | { kind: "cash"; need: number };

export type RouteStep = {
  code: string;
  open: boolean;
  /** Cheapest specialist the lab could appoint now, if any. */
  specialist?: { id: number; name: string; cost: number };
  /** Earliest specialist year when none is available now. */
  specialistYear?: number;
  firstTopic?: {
    q: number;
    year: number;
    access: TopicAccess;
    deviceCost: number;
    setup: number;
  };
  blockers: RouteBlocker[];
  /** Topics in the field that are already dated (≤ this year). */
  topicsNow: number;
  /** Topics dated in the next 25 years. */
  topicsAhead: number;
};

export type CareerRoute = {
  target: string;
  from: string;
  /** Intermediate fields, in order; empty for a direct route. */
  via: string[];
  /** Product of the link affinities along the route. */
  strength: number;
  steps: RouteStep[];
  /** Experience the lab would carry into the target today (0–5). */
  carried: number;
  /** Fit of the lab's recent work to the target (0–1). */
  kinship: number;
  investment: number;
  /** Earliest year of the first measurement in the target, if no blocker hides it. */
  firstYear?: number;
};

function stepFor(l: Lab, t: number, code: string, owned: number[]): RouteStep {
  const year = yearAt(t);
  const open =
    (l.openFields ?? []).some((i) => disciplines[i] === code) ||
    (!l.openFields && fields.includes(code));
  const blockers: RouteBlocker[] = [];
  let specialist: RouteStep["specialist"];
  let specialistYear: number | undefined;
  if (!open) {
    const slot = vacantPost(l);
    const pool = candidates(l, year).filter((p) => p.fields.includes(code));
    if (slot === undefined) blockers.push({ kind: "noPost" });
    if (pool.length) {
      const pick = pool.reduce((a, c) =>
        (slot === undefined
          ? c.skill < a.skill
          : signingCost(slot, c.id) < signingCost(slot, a.id))
          ? c
          : a,
      );
      specialist = {
        id: pick.id,
        name: pick.name,
        cost: slot === undefined ? 0 : signingCost(slot, pick.id),
      };
    } else {
      specialistYear = fieldSpecialists(code).find(
        (p) => p.start > year && p.start <= horizonOf(year),
      )?.start;
      blockers.push({ kind: "noSpecialist", next: specialistYear });
    }
  }
  const list = fieldTopics(code);
  const topicsNow = list.filter((q) => unlockYear(q, true) <= year).length;
  const topicsAhead = list.filter((q) => {
    const y = unlockYear(q, true);
    return y > year && y <= Math.min(horizonOf(year), year + 25);
  }).length;
  let firstTopic: RouteStep["firstTopic"];
  for (const q of list) {
    if (l.projects.some((p) => p.q === q)) continue;
    const from = Math.max(year, specialistYear ?? year);
    const a = topicAccess(l, q, from, owned);
    if (a.kind === "never") continue;
    if (!firstTopic || a.year! < firstTopic.year) {
      const ownsIt = a.model !== undefined && owned.includes(a.model);
      firstTopic = {
        q,
        year: a.year!,
        access: a,
        deviceCost:
          a.kind === "device" && !ownsIt ? deviceCost(a.model!, l, a.year!) : 0,
        setup: topicSetup(true, q, true, a.year!, l),
      };
    }
  }
  if (!firstTopic) blockers.push({ kind: "noTopic" });
  else {
    if (unlockYear(firstTopic.q, true) > year)
      blockers.push({ kind: "noTopic", next: unlockYear(firstTopic.q, true) });
    if (
      firstTopic.access.kind === "device" &&
      firstTopic.year > Math.max(year, unlockYear(firstTopic.q, true))
    )
      blockers.push({ kind: "noDevice", next: firstTopic.year });
  }
  return {
    code,
    open,
    specialist,
    specialistYear,
    firstTopic,
    blockers,
    topicsNow,
    topicsAhead,
  };
}

/**
 * Ways from the lab's current fields to `target` (B1): the direct step and
 * one-intermediate routes over registry links. Affinity never forbids a
 * route; it only ranks it. Investment adds signing fees, missing instruments
 * and the first setup of each step.
 */
export function careerRoutes(
  l: Lab,
  t: number,
  _papers: Paper[],
  target: string,
  max = 4,
): CareerRoute[] {
  if (!disciplines.includes(target)) throw Error("Unknown field " + target);
  const base = baseFields(l);
  const owned = l.devices.filter((z) => !z.broken).map((z) => z.model);
  const from = base.reduce((a, c) =>
    affinity(c, target) > affinity(a, target) ? c : a,
  );
  const steps = new Map<string, RouteStep>();
  const step = (code: string) => {
    if (!steps.has(code)) steps.set(code, stepFor(l, t, code, owned));
    return steps.get(code)!;
  };
  const build = (via: string[], strength: number, origin: string): CareerRoute => {
    const path = [...via, target].map(step);
    const last = path.at(-1)!;
    const reserve = path.reduce(
      (s, p) =>
        s +
        (p.open ? 0 : p.specialist?.cost ?? 0) +
        (p.firstTopic ? p.firstTopic.deviceCost + p.firstTopic.setup : 0),
      0,
    );
    const hidden = path.some((p) =>
      p.blockers.some((x) => x.kind === "noSpecialist" && x.next === undefined),
    );
    const firstYear =
      hidden || !last.firstTopic
        ? undefined
        : Math.max(
            last.firstTopic.year,
            ...path.map((p) => p.specialistYear ?? 0),
          );
    return {
      target,
      from: origin,
      via,
      strength,
      steps: path,
      carried: relatedExperience(l, target),
      kinship: l.openFields ? kinship(l, target) : 1,
      investment: reserve,
      firstYear,
    };
  };
  const out: CareerRoute[] = [];
  if (!base.includes(target)) out.push(build([], affinity(from, target), from));
  else out.push(build([], 1, target));
  const intermediates: { via: string; origin: string; strength: number }[] = [];
  for (const origin of base)
    for (const { code, weight } of directLinks(origin)) {
      if (code === target || base.includes(code)) continue;
      const second = directLinks(code).find((x) => x.code === target)?.weight;
      if (second === undefined) continue;
      intermediates.push({ via: code, origin, strength: weight * second });
    }
  intermediates
    .sort((a, b) => b.strength - a.strength || (a.via < b.via ? -1 : 1))
    .filter((x, i, all) => all.findIndex((y) => y.via === x.via) === i)
    .slice(0, max - 1)
    .forEach((x) => out.push(build([x.via], x.strength, x.origin)));
  return out;
}

/** Field graph for the map: nodes with their state, edges from the registry. */
export function careerGraph(l: Lab, papers: Paper[]) {
  const open = new Set(baseFields(l));
  const own = papers.filter((p) => p.a === l.id);
  const published = new Map<string, number>();
  for (const p of own)
    published.set(discipline(p.q), (published.get(discipline(p.q)) ?? 0) + 1);
  return {
    nodes: disciplines.map((code) => ({
      code,
      founding: fields.includes(code),
      open: open.has(code),
      papers: published.get(code) ?? 0,
    })),
    edges: (registry.links as [string, string, number][]).map(([a, b, w]) => ({
      a,
      b,
      w,
    })),
  };
}

/** Weeks between two automatic expansions of one institute (B3). */
export const EXPANSION_SPACING = 520;
/** A new field must offer this many runnable topics within ten years. */
export const EXPANSION_MIN_TOPICS = 3;
const MIN_FIT = 0.3;

export type ExpansionCandidate = {
  field: number;
  score: number;
  fit: number;
  topics: number;
  rivals: number;
  preferred: boolean;
  command?: Command;
  cost?: number;
  blocker?: "noSpecialist" | "fewTopics" | "distant" | "unaffordable";
};

/**
 * Ranks the fields an institute could open next (B3). Uses only what the lab
 * can see: its own recent research-weeks, published rival work of the last
 * decade, dated topics and the market. The best affordable candidate carries
 * the recruit command; the others explain why they wait.
 */
export function expansionReview(
  l: Lab,
  t: number,
  recruits: Command[],
  papers: Paper[],
  prefer: number[] = [],
  affordable: (c: Command) => boolean = () => true,
): ExpansionCandidate[] {
  const year = yearAt(t);
  const open = new Set(l.openFields ?? []);
  const recent = realized(l, t, 260);
  const total = recent.reduce((a, x) => a + x, 0);
  const base = baseFields(l);
  const owned = l.devices.filter((z) => !z.broken).map((z) => z.model);
  const started = new Set(l.projects.map((p) => p.q));
  const rivals = disciplines.map(() => 0);
  for (const p of papers)
    if (p.a !== l.id && p.t > t - 520)
      rivals[disciplines.indexOf(discipline(p.q))]++;
  const out: ExpansionCandidate[] = [];
  disciplines.forEach((code, f) => {
    if (open.has(f)) return;
    const fit = total
      ? recent.reduce((s, n, g) => s + (n / total) * affinity(code, disciplines[g]), 0)
      : Math.max(...base.map((o) => affinity(o, code)));
    const preferred = prefer.includes(f);
    const topics = fieldTopics(code).filter((q) => {
      if (started.has(q) || (l.earlierTopics && q >= laterStart)) return false;
      const y = unlockYear(q, true);
      if (y > year + 10 || y < year - 20) return false;
      const a = topicAccess(l, q, year, owned);
      return a.kind !== "never" && a.year! <= year + 10;
    }).length;
    const options = recruits.filter(
      (c) => c.type === "recruit" && profileFor(c.d!)?.fields.includes(code),
    );
    let command: Command | undefined, cost: number | undefined;
    for (const c of options) {
      const price = annualCost(
        signingCost(c.i!, c.d!),
        b.salary[c.i! - 1],
        IDLE_STAFF,
        26,
      );
      if (cost === undefined || price < cost) {
        cost = price;
        command = c;
      }
    }
    const score =
      (((fit + (preferred ? 0.5 : 0)) * Math.sqrt(topics)) /
        (1 + 0.1 * rivals[f]) /
        Math.max(1, cost ?? 1e5)) *
      1e5;
    const blocker =
      fit < MIN_FIT && !preferred
        ? "distant"
        : topics < EXPANSION_MIN_TOPICS
          ? "fewTopics"
          : !command
            ? "noSpecialist"
            : !affordable(command)
              ? "unaffordable"
              : undefined;
    out.push({
      field: f,
      score,
      fit,
      topics,
      rivals: rivals[f],
      preferred,
      command: blocker ? undefined : command,
      cost,
      blocker,
    });
  });
  return out.sort(
    (a, b) => Number(!!a.blocker) - Number(!!b.blocker) || b.score - a.score || a.field - b.field,
  );
}
