import {throughput} from "./technology";
import { wingRate } from "./wings";
import { deviceKind } from "./edition";
import { lessonFactor } from "./management";
import { vigor } from "./operations";
import { councilRate } from "./council";
import { policy } from "./economy";
import { teamFactor } from "./academy";
import { b, pilot } from "../content";
import type { Lab, Project, World, Timeline, Paper } from "../contracts";
import { evidence } from "./math";
import { researchRate, yearAt } from "./career";
import { literatureLag } from "./society";
import { floorRate } from "./floor";
import { renewed } from "./features/shared";
import { paceFactor } from "./features/paceRate";

// Direct, comparative, screening and precision protocols.
export const workRate = (m: number) => [1, 0.9, 1.18, 0.92][m];
export function instrumentRate(l: Lab, d?: number, q?: number) {
  const base = !!l.management && d !== undefined && d >= 0 &&
    deviceKind(l.devices[d].model) === 2 ? 1.2 : 1;
  return q === undefined ? base : base * wingRate(l, q, d ?? -1) * (d!==undefined&&d>=0?throughput(l.devices[d]):1);
}
export const scatter = (m: number) => [1, 1, 1.14, 0.84][m];

export function reviewCriteria(
  science: boolean | undefined,
  p: Pick<Project, "q" | "data" | "revised">,
  journal: number,
) {
  const target = (science ? pilot[p.q].review : 2) + journal;
  const missing = Math.max(0, target - p.data.length);
  const weak = journal === 2 && !evidence(p.data).strong;
  return {
    target,
    missing,
    weak,
    requiresRevision: !p.revised && (missing > 0 || weak),
  };
}

export function staffPower(team: number[]) {
  return team.reduce(
    (s, i) => s + (i ? 0.55 + b.salary[i - 1] / 3000 : b.founder),
    0,
  );
}

export function teamOutput(w: Pick<World, "operations" | "science">, l: Lab, q: number, team: number[]) {
  return teamFactor(l, team, q, w.science) *
    (w.operations === 1 ? vigor(l, team) : 1);
}

// Forecast at current staffing and next week's known modifiers. Do not
// sample the hidden workload or predict random events.
export function planRate(
  w: Pick<World, "operations" | "science" | "campaign" | "t"> & { renewed?: boolean },
  l: Lab,
  p: Pick<Project, "team" | "q" | "blind" | "lessons"> & { d?: number },
  papers: Paper[],
) {
  const rate = w.campaign ? researchRate(l, p.q, papers).percent / 100 : 1;
  return (w.renewed ? paceFactor(l, w.t + 1, p.d) : 1) * rate * floorRate(l, p) * instrumentRate(l, p.d, p.q) * lessonFactor(p) * teamOutput(w, l, p.q, p.team) * (p.blind ? 0.8 : 1) *
    councilRate(l, p, w.t + 1) / (w.campaign ? policy.effortFactor : 1);
}

// Planning uses median work per reading, never a world's hidden thresholds.
export function plannedWeeks(
  science: boolean | undefined,
  q: number,
  m: number,
  team: number[],
  rate: number,
  remaining: number,
  credit = 0,
) {
  if (remaining <= 0) return 0;
  const work =
    b.lambda *
    (science ? pilot[q].effort : b.work[q]) *
    Math.log(2) ** (1 / b.shape);
  const weekly = Math.max(
    1,
    Math.round(1000 * staffPower(team) ** 0.8 * workRate(m) * rate),
  );
  return Math.max(1, Math.ceil((remaining * work - credit) / weekly));
}

export function timeline(w: World, l: Lab): Timeline {
  w.timeline ??= {};
  return (w.timeline[l.id] ??= { estimates: {}, breakdowns: {} });
}
export function rememberPlan(w: World, l: Lab, p: Project) {
  if (l.id >= w.human) return;
  const lag = literatureLag(w.edition === 2, yearAt(w.t));
  const papers = w.papers.filter((r) => r.a === l.id || r.openAccess || r.t + lag <= w.t);
  timeline(w, l).estimates[p.q] = Math.max(0,(p.accessWeek??0)-w.t) + plannedWeeks(
    w.science,
    p.q,
    p.m,
    p.team,
    planRate({ ...w, renewed: renewed(w) }, l, p, papers),
    reviewCriteria(w.science, p, 0).target,
  );
}
