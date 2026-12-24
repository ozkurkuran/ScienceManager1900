import type { Command, Lab, World } from "../../contracts";
import { member } from "../academy";
import { yearAt } from "../career";
import { burn, type View } from "../index";
import { condition, OPS } from "../operations";
import { maintenanceStats } from "../sciencePlan";
import { PACE_YEAR } from "./paceRate";
import type { Feature, FeatureHooks } from "./types";

export * from "./paceRate";

/** Small jobs the player can hand to the team; the index is the bit in `PaceState.on`. */
export const CHORES = ["service", "contracts", "offers", "grants"] as const;
export type Chore = (typeof CHORES)[number];
export const ALL_CHORES = (1 << CHORES.length) - 1;
export const choreBit = (chore: Chore) => 1 << CHORES.indexOf(chore);

/** Yearly spending limits the player can choose (raw units, 100 = 1 currency unit). */
export const PACE_CAPS = [15000, 30000, 60000, 120000] as const;
export const DEFAULT_PACE_CAP = PACE_CAPS[2];
/** The team never spends the last weeks of expenses; such a job stays with the player. */
export const PACE_RESERVE_WEEKS = 12;
/** An instrument at or below this condition is calibrated before it fails. */
export const CALIBRATE_AT = 45;
const RECENT_JOBS = 12;

/** Finished jobs and money per chore, in the order of CHORES. */
export type PaceTally = { year: number; jobs: number[]; spent: number; earned: number };
/** `ref` is a device model, a scientist id or a fund, by chore. */
export type PaceJob = { t: number; chore: number; type: string; ref: number; amount: number };
export type PaceState = {
  on: number;
  cap: number;
  now: PaceTally;
  last?: PaceTally;
  recent: PaceJob[];
};

const tally = (year: number): PaceTally => ({ year, jobs: CHORES.map(() => 0), spent: 0, earned: 0 });

/** From 1920 the institute is old enough for a team that runs small jobs on its own. */
export const paceReady = (t: number) => yearAt(t) >= PACE_YEAR;

export const jobsDone = (x: PaceTally) => x.jobs.reduce((sum, n) => sum + n, 0);

type Candidate = { chore: Chore; ref: number; command: Command };

/** Jobs waiting now, most urgent first. Only names them: the engine decides what is legal. */
function* waiting(l: Lab, t: number, on: number): Generator<Candidate> {
  const has = (chore: Chore) => !!(on & choreBit(chore));
  if (has("service"))
    for (const [d, z] of l.devices.entries())
      if (z.broken || condition(z) <= CALIBRATE_AT)
        yield { chore: "service", ref: z.model, command: { type: z.broken ? "repair" : "calibrate", d } };
  for (const i of l.staff.filter(Boolean)) {
    const p = member(l.institute, i);
    if (has("offers") && p.offer) yield { chore: "offers", ref: p.id, command: { type: "counter", i } };
    if (has("contracts") && contractDue(l, i, t))
      yield { chore: "contracts", ref: p.id, command: { type: "renew", i } };
  }
  if (has("grants"))
    for (const [i, due] of l.grants.entries())
      if (due <= t) yield { chore: "grants", ref: i, command: { type: "grant", i } };
}
const contractDue = (l: Lab, i: number, t: number) => {
  const { contract } = member(l.institute, i);
  return contract !== undefined && contract - t <= OPS.renewalWindow;
};

/** Removes this week's alarms for work the team has already finished, so they do not stop time. */
function clearAlarms(l: Lab, t: number, on: number) {
  const open: Record<string, boolean> = {
    broken: !(on & choreBit("service")) || l.devices.some((z) => z.broken),
    offer: !(on & choreBit("offers")) || l.staff.some((i) => i && member(l.institute, i).offer),
    contract: !(on & choreBit("contracts")) || l.staff.some((i) => i && contractDue(l, i, t)),
  };
  // Reports are in order of their week: only the tail belongs to this one.
  let from = l.inbox.length;
  while (from > 0 && l.inbox[from - 1].t === t) from--;
  const week = l.inbox.slice(from);
  const kept = week.filter((n) => n.source !== l.id || (open[n.kind] ?? true));
  if (kept.length < week.length) l.inbox = [...l.inbox.slice(0, from), ...kept];
}

function record(s: PaceState, job: PaceJob): PaceState {
  const { now } = s;
  return {
    ...s,
    now: {
      ...now,
      jobs: now.jobs.map((n, k) => (k === job.chore ? n + 1 : n)),
      spent: now.spent + Math.max(0, -job.amount),
      earned: now.earned + Math.max(0, job.amount),
    },
    recent: [job, ...s.recent].slice(0, RECENT_JOBS),
  };
}

function runChores(l: Lab, t: number, start: PaceState, hooks: FeatureHooks): PaceState {
  let s = start;
  for (const { chore, ref, command } of waiting(l, t, s.on)) {
    const budget = Math.min(s.cap - s.now.spent, l.cash - PACE_RESERVE_WEEKS * burn(l));
    const amount = hooks.run(command, Math.max(0, budget));
    if (amount === undefined) continue;
    s = record(s, { t, chore: CHORES.indexOf(chore), type: command.type, ref, amount });
    if (command.type === "repair") {
      const stats = maintenanceStats(l);
      stats.manualInterventions--;
      stats.autoRepairs++;
    }
  }
  return s;
}

/** Late-career research pace and chores handed to the team. */
export const pace: Feature = {
  // m = chores as a bit mask, n = yearly spending limit.
  valid(v: View, c: Command) {
    const s = v.lab.features?.pace;
    return (
      Object.keys(c).length === 3 &&
      Number.isInteger(c.m) &&
      c.m! >= 0 &&
      c.m! <= ALL_CHORES &&
      PACE_CAPS.some((cap) => cap === c.n) &&
      paceReady(v.t) &&
      (s?.on !== c.m || s?.cap !== c.n)
    );
  },
  act(w: World, l: Lab, c: Command) {
    const old = l.features?.pace;
    l.features = {
      ...l.features,
      pace: { now: tally(yearAt(w.t)), recent: [], ...old, on: c.m!, cap: c.n! },
    };
  },
  week(w: World, l: Lab, hooks: FeatureHooks) {
    let s = l.features?.pace;
    if (!s) return;
    const year = yearAt(w.t);
    if (s.now.year !== year) {
      if (jobsDone(s.now)) hooks.news("teamYear", 60);
      s = { ...s, last: s.now, now: tally(year) };
    }
    if (s.on) {
      s = runChores(l, w.t, s, hooks);
      clearAlarms(l, w.t, s.on);
    }
    l.features = { ...l.features, pace: s };
  },
};
