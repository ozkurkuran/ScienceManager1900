import {bestSetups} from "./technology";
import { supportingTopics } from "../content/routes";
import {
  b,
  pilot,
  originalCount,
  expansionStart,
  futureStart,
  laterStart,
  eraInfo,
  fields,
  disciplines,
  inherited,
  timeline,
} from "../content";
import type { Lab, Paper, Command } from "../contracts";
import { deviceGroup } from "./resale";
import { staffAvailable } from "./floor";
import { isCredit } from "./features/shared";
import { member, fieldOf, nextMeeting } from "./academy";
import { fieldBonus, nearbyBonus } from "./development";
import { responseToPlayer, projectValue } from "./management";
import { topicSetup } from "./society";
import { policy, eligible } from "./economy";
import { evidence, random } from "./math";
import { incomeFactor, standingSupport, economy, size, historicalTight } from "./edition";
import { opinionFactor } from "./society";
const economyBase = economy.baseSupport;

import { disciplineIndex, kinship, kinshipSpeed, relatedExperience } from "./affinity";
import { topicFieldIndex } from "./topicIndex";
import { effectiveExpandCap, institutionalScale } from "./institution";
import { researchScale } from "./strategy";
import type { ShareRow } from "./sciencePlan";

/** Delegation plan as the decision sees it (B2, B8). */
export type PlanContext = {
  rows: ShareRow[];
  limit: number;
  hold: boolean;
  /** Fields with a topic that a free researcher could start now. */
  startable: number[];
};

const weekMs = 604800000;
const start = Date.UTC(1900, 0, 1);
const yearCache = new Map<number, number>();
/** Called many times a week for every lab, so each week's year is kept. */
export const yearAt = (t: number) => {
  const known = yearCache.get(t);
  if (known !== undefined) return known;
  const year = new Date(start + t * weekMs).getUTCFullYear();
  yearCache.set(t, year);
  return year;
};
export const yearEnd = (year: number) =>
  Math.ceil((Date.UTC(year + 1, 0, 1) - start) / weekMs) - 1;
/** End of the documented history, where a career finishes or goes on into the future. */
export const lastWeek = yearEnd(2026);
/** End of a career that went on. Everything after 2026 is fiction. */
export const futureWeek = yearEnd(2100);
type Horizon = { campaign?: boolean; future?: boolean };
/** Longest command log of a career: 200 years played week by week, with room for every other decision. */
export const CAREER_LOG_LIMIT = 50000;
/** Last week of this career, set by the player's choice in 2026. */
export const endWeek = (w: Horizon): number =>
  w.future ? futureWeek : w.campaign ? lastWeek : b.end;
export const endYear = (w: Horizon): number => (w.future ? 2100 : 2026);
export const discipline = (q: number) => pilot[q].key.slice(0, 3);
const era = (q: number) => eraInfo[q - originalCount];
// Edition 2 dates topics and their prerequisites from the reports (see tools/timeline.py).
// Expansion topics sit past the timeline and carry their own year and parent.
const ownYear = (q: number) => (pilot[q] as { year?: number }).year;
export const unlockYear = (q: number, dated = false) =>
  dated
    ? (timeline.years[q] ?? ownYear(q) ?? 1900)
    : (era(q)?.year ?? ownYear(q) ?? 1900);
export const parentOf = (q: number, dated = false) =>
  dated ? (timeline.requires[q] ?? pilot[q].requires) : pilot[q].requires;
/** True for labs of an Edition 2 career, whose topics follow the report timeline. */
export const isDated = (l?: Lab) => l?.standing !== undefined;
// Equipment matching uses the same chronology for every lab and week.
// Sort the full timeline once, then filter it without changing its order.
const chronological = pilot.map((_, q) => q).sort(
  (x, y) => unlockYear(x, true) - unlockYear(y, true) || x - y,
);
const foundingChronology = chronological.filter((q) =>
  fields.includes(discipline(q)),
);
/** Topics whose hypothesis at least one of these papers supports. */
export function confirmedTopics(papers: Paper[]): Set<number> {
  const known = new Set<number>();
  for (const p of papers) if (p.p >= b.pre) known.add(p.q);
  return known;
}
/** Topics by the year they open, for questions that only concern recent ones. */
const openedIn = new Map<number, number[]>();
for (const q of pilot.keys()) {
  const year = unlockYear(q, true);
  openedIn.set(year, [...(openedIn.get(year) ?? []), q]);
}
/** Topics that opened this year or last year, in catalogue order. */
export const recentTopics = (year: number): number[] =>
  [...(openedIn.get(year - 1) ?? []), ...(openedIn.get(year) ?? [])].sort((x, y) => x - y);
/** `earlier` leaves out the topics added after v1.67, for commands logged before them. */
export function opportunities(t: number, papers: Paper[], dated = false, expanded = true, earlier = false) {
  const order = expanded ? chronological : foundingChronology;
  const year = yearAt(t);
  const known = confirmedTopics(papers);
  const out: number[] = [];
  for (let i = 0; i < order.length; i++) {
    const q = dated ? order[i] : i;
    if (!dated && q >= expansionStart) break;
    if (earlier && q >= laterStart) continue;
    const yearGate = unlockYear(q, dated);
    if (yearGate > year) break;
    const parent = parentOf(q, dated);
    // A delayed alternative keeps a failed hypothesis from blocking a field forever.
    if (parent === -1 || known.has(parent) || year >= yearGate + 2) out.push(q);
  }
  return out.reverse();
}
/**
 * Score cost of a topic whose prerequisite is unpublished: it runs at
 * three-quarter speed. 0.6 keeps such starts near their pre-1.32 share (~15%).
 */
export const MISSING_FOUNDATION_PENALTY = 0.6;
/** After 2026 a question of the day counts for more than one left over from history. */
const FUTURE_APPEAL = 0.4;
const foundationMissing = (q: number, dated: boolean, known: Set<number>) => {
  const parent = parentOf(q, dated);
  return parent >= 0 && !known.has(parent);
};
const EXPERTISE_CAP = 10;
export function expertise(l: Lab, field: string) {
  const index = disciplineIndex(field);
  let count = 0;
  for (const p of l.projects)
    if (p.status === "published" && topicFieldIndex[p.q] === index && ++count === EXPERTISE_CAP) break;
  return count;
}
export function researchRate(l: Lab, q: number, visible: Paper[]) {
  const parent = parentOf(q, isDated(l));
  const foundation =
    parent < 0 || visible.some((r) => r.q === parent && r.p >= b.pre);
  const code = discipline(q);
  // Single-field careers carry experience over from nearby fields and pay
  // for scattering across distant ones.
  const related = l.openFields ? relatedExperience(l, code) : 0;
  const experience = Math.min(10, expertise(l, code) + related);
  const fit = l.openFields ? kinship(l, code) : 0;
  const links = supportingTopics(q);
  const support = links?.length ? Math.min(2, links.filter(i =>
    visible.some(r => r.q === i && r.p >= b.pre)).length) * 5 : 0;
  const transfer = (era(q)?.transfer ?? inherited[code] ?? 0) + support;
  return {
    foundation,
    experience,
    transfer,
    partner: era(q)?.partner,
    related,
    kinship: fit,
    percent: ((foundation ? 100 : 75) + experience * 3 + transfer) *
      (l.openFields ? kinshipSpeed(fit) : 1),
  };
}
export function unexpected(seed: string, t: number, a: number, q: number) {
  const chance = era(q)?.chance ?? 40;
  const u = random(seed, "career/opportunity", t, a, q);
  return u < chance / 5000 ? 2 : u > 0.992 ? 0 : 1;
}
// Edition 2 takes tight years from economic crises and total wars, not a fixed cycle.
export const tightFunding = (t: number, dated = false) =>
  dated ? historicalTight(yearAt(t)) : (yearAt(t) - 1900) % 12 >= 9;
export function acceptance(l: Lab, i: number, t = 0) {
  return (
    Math.min(1, eligible(l, i) + (l.history?.grant??0)/100) -
    ((tightFunding(t, isDated(l)) || l.history?.embargo || l.history?.crisis) && !(i === 0 && l.grants[0] === 0)
      ? policy.tightPenalty
      : 0)
  );
}
export function annualSupport(l: Lab, t = 0) {
  if (l.standing !== undefined)
    return Math.round(
      (economyBase * size(l) +
        Math.max(0, 1905 - yearAt(t)) * policy.launchSupport +
        standingSupport(l)) *
        opinionFactor(true, yearAt(t)) * incomeFactor(l, yearAt(t)),
    );
  return (
    policy.baseSupport +
    Math.max(0, 1905 - yearAt(t)) * policy.launchSupport +
    policy.reputationSupport * Math.min(l.rep, b.repCap)
  );
}
/** Weeks of cash, at last year's net flow, below which idle staff are released. */
export const PAYROLL_RUNWAY_WEEKS = 104;
/** The founding years run at a loss by design, so the rule waits this long. */
export const PAYROLL_GRACE_WEEKS = 104;
/** Weeks of spending under which idle staff go even in the founding years. */
export const PAYROLL_FLOOR_WEEKS = 26;
/** Weeks the cash lasts at the net flow of the past year; Infinity when not falling. Signing fees are one-off and left out. */
export function runwayWeeks(l: Lab, t: number) {
  // The ledger is chronological. Only the trailing 52 weeks affect the decision.
  let flow = 0;
  for (let i = l.ledger.length - 1; i >= 0; i--) {
    const [week, kind, amount] = l.ledger[i];
    if (week <= t - 52) break;
    if (kind !== "hire" && !isCredit(kind)) flow += amount;
  }
  const net = flow / 52;
  return net >= 0 ? Infinity : l.cash / -net;
}
/** Prefer direct expertise, then transferable experience and skill. Stable ties
 * keep roster order. */
function staffFit(l: Lab, q: number, slot: number) {
  const person = member(l.institute, slot);
  const field = fieldOf(q, true);
  const direct = fieldBonus(person, field);
  return 100 * direct + 10 * nearbyBonus(person, field) + person.skill;
}
export function projectLead(l: Lab, q: number) {
  const free = l.staff.filter((i) => staffAvailable(l, i));
  if (l.management)
    free.sort((a, b) => staffFit(l, q, b) - staffFit(l, q, a));
  return free[0];
}

export function careerDecision(
  l: Lab,
  t: number,
  actions: Command[],
  papers: Paper[],
  draw: number,
  focus = 0,
  strategy = 1,
  protocols = false,
  payroll?: { runway: number; burn: number },
  adminOnly = false,
  plan?: PlanContext,
): Command {
  const wait = { type: "week" };
  const find = (type: string) => actions.find((a) => a.type === type);
  const retain = (type: "counter" | "renew") => actions.find(c => {
    if (c.type !== type) return false;
    const who = member(l.institute, c.i!);
    const working = l.projects.some(p => p.status === "active" &&
      p.team.includes(c.i!) && !l.devices[p.d]?.broken);
    if (type === "renew") {
      if (who.offer) return false;
      // Under K2 institutional continuity, renew solvent institute staff even between projects.
      if (
        !working &&
        l.institution &&
        l.cash > policy.policies[strategy].reserve &&
        (!payroll || payroll.runway >= PAYROLL_RUNWAY_WEEKS)
      ) {
        return true;
      }
      return working;
    }
    if (!working) return false;
    // Require real work between retention bonuses, not merely elapsed time.
    return who.weeks > 0 && (who.counterAtWorkWeek === undefined ||
      who.weeks - who.counterAtWorkWeek >= 26);
  });
  const active = l.projects.filter(p => p.status === "active");
  const maxActive = Math.max(institutionalScale(l).maxActiveProjects, plan?.limit ?? 2);
  const urgent = find("grant") ?? retain("counter") ?? retain("renew") ??
    find("repair") ?? find("revise") ??
    (!adminOnly && active.length < maxActive ? find("resume") : undefined);
  if (urgent) return urgent;
  // Payroll careers: once the founding years are over, when last year's trend
  // empties the cash within the runway (or at any time when cash is nearly
  // gone), release the costliest researcher who is not on a running project.
  if (
    !adminOnly && payroll &&
    ((t >= PAYROLL_GRACE_WEEKS && payroll.runway < PAYROLL_RUNWAY_WEEKS) ||
      l.cash < PAYROLL_FLOOR_WEEKS * payroll.burn)
  ) {
    const idle = actions.filter((a) => a.type === "dismiss");
    if (idle.length)
      return idle.reduce((a, c) => (b.salary[c.i! - 1] > b.salary[a.i! - 1] ? c : a));
  }
  const rules = policy.policies[strategy];
  const expandCap = effectiveExpandCap(l, strategy);
  if (
    !adminOnly &&
    !l.institution &&
    l.cash > rules.reserve &&
    l.institute.level < expandCap &&
    find("expand")
  )
    return find("expand")!;
  if (!adminOnly && l.cash > rules.reserve) {
    // During the presentation challenge, send an author with data in the
    // announced field. Wait until the last planning round before the meeting.
    if (l.id === 0 && yearAt(t) >= 1991 && yearAt(t) <= 2000) {
      const meeting = nextMeeting(t);
      if (meeting.due - t <= 4 && !l.institute.events.some(e =>
          e.outcome === "presented" && yearAt(e.due) >= 1991)) {
        const speaker = actions.find(c => c.type === "conference" &&
          active.some(p => p.data.length && p.team.includes(c.i!) &&
            fieldOf(p.q,true) === meeting.field));
        if (speaker) return speaker;
      }
    }
    if (t % 104 === 12 && find("conference")) return find("conference")!;
    if (t % 104 === 24) {
      const letters = actions.filter((c) => c.type === "write");
      if (letters.length) return letters[Math.floor(draw * letters.length)];
    }
    if (t % 104 === 36 && find("train")) return find("train")!;
  }
  for (const p of active) {
    const n = p.data.length;
    if (!n) continue;
    const e = evidence(p.data);
    const goal = pilot[p.q].review;
    if (
      n >= goal &&
      (e.strong || e.p < 0.1 || n >= goal + 2 || l.cash < 20000)
    ) {
      const j = e.strong && n >= goal + 2 ? 2 : n > goal ? 1 : 0;
      const submit = actions.find(c => c.type === "submit" && c.q === p.q && c.i === j);
      if (submit) return submit;
      continue;
    }
    if (
      !adminOnly && n >= 2 &&
      p.d >= 0 &&
      e.groups === 1 &&
      l.cash > 32000 &&
      p.data[0].g === deviceGroup(l, p.d)
    )
      return actions.find((c) => c.type === "calibrate" && c.d === p.d) ?? wait;
  }
  if (adminOnly) return wait;
  const rank = (q: number) => {
    const i = plan ? plan.rows.findIndex((r) => r.field === fieldOf(q, true)) : -1;
    return i < 0 ? (plan ? plan.rows.length : 0) : i;
  };
  const assign = () => {
    const fit = (c: Command) =>
      staffFit(l, c.q!, c.i!);
    const eligibleAssigns = actions.filter((c) => {
      if (c.type !== "assign") return false;
      if (!plan?.rows.length) return true;
      const row = plan.rows.find((r) => r.field === fieldOf(c.q!, true));
      if (!row) return false;
      if (plan.hold && row.gap < 0) return false;
      return true;
    });
    return eligibleAssigns.sort((a, b) => rank(a.q!) - rank(b.q!) || fit(b) - fit(a))[0] ?? wait;
  };
  if (plan && plan.rows.length) {
    const move = rebalance(l, actions, plan, staffFit);
    if (move) return move;
  }
  if (active.length >= maxActive ||
      l.cash < rules.start ||
      (active.length && payroll && l.cash < PAYROLL_FLOOR_WEEKS * (payroll.burn + b.run)))
    return assign();
  // Do not repeat settled work outside the chosen speciality on a tight budget.
  const settled = new Set(
    papers.filter((r) => r.verification).map((r) => r.q),
  );
  const setups = actions.filter(
    (a) =>
      a.type === "open" &&
      (a.m ?? 0) < 2 &&
      (!settled.has(a.q!) ||
        disciplines[focus - 1] === discipline(a.q!) ||
        (!!plan && rank(a.q!) < plan.rows.length) ||
        l.cash > rules.reserve),
  );
  let options=l.technology?bestSetups(l,setups):setups;
  if (plan && plan.rows.length) {
    let chosen: Command[] = [];
    for (const row of plan.rows) {
      chosen = options.filter((c) => fieldOf(c.q!, true) === row.field);
      if (chosen.length) break;
      // If the lagging field already has an active project with team room, assign there
      // instead of opening a project in an ahead-of-target field!
      if (row.gap > 0) {
        const joinLagging = actions
          .filter((c) => c.type === "assign" && fieldOf(c.q!, true) === row.field)
          .sort((a, b) => staffFit(l, b.q!, b.i!) - staffFit(l, a.q!, a.i!))[0];
        if (joinLagging) return joinLagging;
      }
      if (plan.hold && row.gap > 0) break;
    }
    options = chosen;
  }
  if (!options.length) return assign();
  const seen = new Set(papers.map((p) => p.q));
  const known = confirmedTopics(papers);
  const year = yearAt(t);
  const response = responseToPlayer(l,papers,t);
  const values = l.management && !l.id
    ? options.map(c=>projectValue(c.q!,topicSetup(true,c.q!,isDated(l),year, l))) : [];
  const best = Math.max(0,...values);
  // Counting a lab's papers once per field, not once per candidate topic.
  const counted = new Map<string, number>();
  const experienceIn = (field: string) => {
    const n = counted.get(field) ?? expertise(l, field);
    counted.set(field, n);
    return n;
  };
  const weights = options.map((c,index) => {
    const q = c.q!,
      field = discipline(q);
    const preference =
      plan?.rows.length
        ? 0
        : focus === 0
          ? q % 4 === l.id
            ? 0.12
            : 0
          : disciplines[focus - 1] === field
            ? 0.65
            : 0;
    const race = seen.has(q) ? -0.18 : (era(q)?.competition ?? 50) / 500;
    // Rivals rotate interests every four years. Only circulated evidence drives replication.
    const lead =
      protocols &&
      (l.id === 2 || l.id === 0) &&
      known.has(q);
    const rivalry = !protocols
      ? 0
      : !l.id
        ? lead && !settled.has(q)
          ? 0.15
          : 0
        : (fields[(Math.floor((year - 1900) / 4) + l.id) % fields.length] ===
          field
            ? 0.13
            : 0) +
          (l.id === 2 && lead && !settled.has(q) ? 0.24 : 0) +
          (l.id === 3 && !seen.has(q) ? 0.08 : 0);
    const recent = Math.max(
      0,
      0.3 - (year - unlockYear(q, isDated(l))) * 0.025,
    );
    const groundless = foundationMissing(q, isDated(l), known) ? MISSING_FOUNDATION_PENALTY : 0;
    return Math.exp(
      (preference + response(q) + (best ? 0.3 * values[index] / best : 0) +
        0.8 * rivalry +
        race +
        recent +
        (q >= futureStart ? FUTURE_APPEAL : 0) -
        groundless +
        pilot[q].interest * 0.3 +
        experienceIn(field) * 0.009) /
        b.temperature,
    );
  });
  let r = draw * weights.reduce((s, x) => s + x, 0);
  return options.find((_, i) => (r -= weights[i]) < 0) ?? wait;
}
/** Researcher-weeks a share must lag before staff are moved (B2). */
export const REBALANCE_GAP = 2;
/**
 * Moves research effort toward the field furthest behind its share without
 * cancelling running experiments.
 */
function rebalance(
  l: Lab,
  actions: Command[],
  plan: PlanContext,
  fit: (l: Lab, q: number, slot: number) => number,
): Command | undefined {
  const behind = plan.rows[0];
  if (!behind || behind.gap < REBALANCE_GAP) return undefined;
  const join = actions
    .filter((c) => c.type === "assign" && fieldOf(c.q!, true) === behind.field)
    .sort((a, b) => fit(l, b.q!, b.i!) - fit(l, a.q!, a.i!))[0];
  if (join) return join;
  const running = l.projects.filter((p) => p.status === "active");
  const room =
    running.some(
      (p) =>
        fieldOf(p.q, true) === behind.field &&
        p.team.length < researchScale(l).teamLimit,
    ) ||
    (plan.startable.includes(behind.field) && running.length < plan.limit);
  if (!room || l.staff.some((i) => staffAvailable(l, i))) return undefined;
  const gapOf = (q: number) =>
    plan.rows.find((r) => r.field === fieldOf(q, true))?.gap ?? -Infinity;
  const donors = l.projects
    .filter(
      (p) =>
        p.status === "active" &&
        p.team.length > 1 &&
        gapOf(p.q) < -REBALANCE_GAP,
    )
    .sort((a, b) => gapOf(a.q) - gapOf(b.q) || a.q - b.q);
  for (const p of donors) {
    const slot = [...p.team].sort((a, b) => fit(l, p.q, a) - fit(l, p.q, b))[0];
    const c = actions.find(
      (x) => x.type === "remove" && x.q === p.q && x.i === slot,
    );
    if (c) return c;
  }
  return undefined;
}
export function careerStats(l: Lab, papers: Paper[]) {
  const own = papers.filter((r) => r.a === l.id);
  const first = new Map<number, number>();
  for (const r of papers)
    if (r.p >= b.pre && !first.has(r.q)) first.set(r.q, r.t);
  return fields.map((field) => {
    const rows = own.filter((r) => discipline(r.q) === field);
    return {
      field,
      experience: expertise(l, field),
      published: rows.length,
      priority: rows.filter((r) => r.p >= b.pre && first.get(r.q) === r.t)
        .length,
      replicated: rows.filter((r) => r.verification).length,
      supported: rows.filter((r) => r.p >= b.strong && r.groups >= 2).length,
      negative: rows.filter((r) => r.p < 0.1).length,
      citations: papers.reduce(
        (s, p) =>
          s +
          p.refs.filter(
            (ref) =>
              ref.startsWith(l.id + "/") &&
              discipline(+ref.split("/")[1]) === field,
          ).length,
        0,
      ),
    };
  });
}
