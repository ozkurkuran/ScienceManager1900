import { b, disciplines, fields } from "../../../../packages/content";
import {
  deviceCost,
  fieldOf,
  legalActions,
  opportunities,
  profileFor,
  signingCost,
  unshelved,
  yearAt,
  type View,
} from "../../../../packages/engine";
import type { Command } from "../../../../packages/contracts";
import { SHORTFALL_YEARS, SWAP_YEARS, deviceAdvice, lasts, leastNeeded, planFor, type Plan } from "./advice";
import { openTopics, startableTopic } from "./nextTopics";
import { freeStaff } from "./selectors";

/** One purchase or hire that lets an institute without startable topics work again. */
export type Unlock = {
  command: Command;
  /** Topics the institute could start right after it, with today's staff and devices. */
  topics: number;
  cost: number;
  /** Added weekly salary; the plan holds the full yearly cost. */
  weekly: number;
  /** Discipline codes a scientist adds; empty for a device. */
  opens: string[];
  /** The year after the step: costs, balance and what is left. */
  plan: Plan;
  /** Slot of the researcher who makes room, when the budget carries no larger team. */
  replaces?: number;
};

const MAX_SCIENTISTS = 3;

/** Nothing is running or waiting, and no topic can start with the current institute. */
export const outOfTopics = (v: View, acts: Command[]) =>
  !!v.campaign &&
  !v.over &&
  freeStaff(v).length > 0 &&
  v.lab.projects.every((p) => p.status === "published") &&
  startableTopic(v, acts) === undefined;

/** Topics that `added` disciplines would make startable, judged by the engine's own rules. */
function startableWith(v: View, added: number[], cost: number): number {
  const departments = [...new Set([...(v.departments ?? []), ...added])];
  const open = unshelved(
    v.lab,
    v.t,
    opportunities(v.t, v.papers, v.edition === 2, departments.some((d) => d >= fields.length)),
  ).filter((q) => added.includes(fieldOf(q, true)));
  const lab = { ...v.lab, cash: v.lab.cash - cost, openFields: departments };
  const acts = legalActions({ ...v, lab, departments, available: open }, false);
  return new Set(acts.filter((c) => c.type === "open").map((c) => c.q)).size;
}

function scientists(v: View, acts: Command[]): Unlock[] {
  const larger = candidates(v, acts);
  if (larger.length) return larger;
  // The budget does not carry another salary: a specialist may take over a post.
  const leaving = leastNeeded(v, acts)?.i;
  if (leaving === undefined) return [];
  const lab = { ...v.lab, staff: v.lab.staff.filter((i) => i !== leaving) };
  const posts = legalActions({ ...v, lab }, false).filter((c) => c.i === leaving);
  return candidates(v, posts, leaving);
}

/** Specialists who would open topics: those the budget carries, or with `over` those it does not. */
function candidates(v: View, acts: Command[], replaces?: number, over = false): Unlock[] {
  const own = new Set(v.lab.openFields);
  const cache = new Map<string, number>();
  const options = acts.flatMap((command): Unlock[] => {
    if (command.type !== "recruit") return [];
    const added = profileFor(command.d!)!
      .fields.map((code) => disciplines.indexOf(code))
      .filter((f) => !own.has(f));
    if (!added.length) return [];
    const cost = signingCost(command.i!, command.d!);
    const weekly = b.salary[command.i! - 1];
    const plan = planFor(v, cost, {
      hire: [command.i!],
      fields: added.length,
      ...(replaces === undefined ? {} : { drop: [replaces] }),
    });
    if (lasts(plan, replaces === undefined ? SHORTFALL_YEARS : SWAP_YEARS) === over) return [];
    const key = [...added].sort((x, y) => x - y).join("/");
    if (!cache.has(key)) cache.set(key, startableWith(v, added, cost));
    const topics = cache.get(key)!;
    if (!topics) return [];
    const opens = added.map((f) => disciplines[f]);
    return [{ command, topics, cost, weekly, opens, plan, ...(replaces === undefined ? {} : { replaces }) }];
  });
  // Fewest new disciplines per topic first: spreading over many fields slows research.
  const ranked = options.sort(
    (x, y) =>
      y.topics / y.opens.length - x.topics / x.opens.length ||
      y.topics - x.topics ||
      x.cost - y.cost,
  );
  const seen = new Set<string>();
  return ranked
    .filter((o) => {
      const main = o.opens[0];
      return !seen.has(main) && !!seen.add(main);
    })
    .slice(0, MAX_SCIENTISTS);
}

function device(v: View, acts: Command[]): Unlock[] {
  if (!openTopics(v).length) return [];
  const advice = deviceAdvice(v, acts);
  if (advice?.reason !== "missing") return [];
  const model = advice.buy.i!;
  const cost = deviceCost(model, v.lab, yearAt(v.t));
  const lab = {
    ...v.lab,
    cash: v.lab.cash - cost,
    devices: [...v.lab.devices, { model, x: -1, y: -1, epoch: 0, broken: false }],
  };
  const topics = new Set(
    legalActions({ ...v, lab }, false).filter((c) => c.type === "open").map((c) => c.q),
  ).size;
  return topics ? [{ command: advice.buy, topics, cost, weekly: 0, opens: [], plan: planFor(v, cost, { devices: 1 }) }] : [];
}

// The top bar, the guide and the dialog ask about the same view in one render.
const known = new WeakMap<Command[], { view: View; options: Unlock[] }>();

/** Ways out when the institute has run out of topics; empty while it still has work. */
export function unlockOptions(v: View, acts: Command[]): Unlock[] {
  const hit = known.get(acts);
  if (hit?.view === v) return hit.options;
  const options =
    v.lab.openFields && outOfTopics(v, acts) ? [...device(v, acts), ...scientists(v, acts)] : [];
  known.set(acts, { view: v, options });
  return options;
}

/** Out of topics, and every step that would open some is beyond the budget. */
export const blockedByBudget = (v: View, acts: Command[]) =>
  !unlockOptions(v, acts).length && tooExpensive(v, acts) !== undefined;

const refused = new WeakMap<Command[], { view: View; option?: Unlock }>();
/** The lightest hire the budget does not carry: it explains why none is suggested. */
export function tooExpensive(v: View, acts: Command[]): Unlock | undefined {
  const hit = refused.get(acts);
  if (hit?.view === v) return hit.option;
  const option =
    v.lab.openFields && outOfTopics(v, acts)
      ? candidates(v, acts, undefined, true).sort((x, y) => y.plan.balance - x.plan.balance)[0]
      : undefined;
  refused.set(acts, { view: v, option });
  return option;
}
