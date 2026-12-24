import { growthRequirements, legalActions, profileFor, signingCost, type View } from "../../../../../packages/engine";
import { b, disciplines } from "../../../../../packages/content";
import type { Command } from "../../../../../packages/contracts";
import { lasts, planFor, type Plan } from "../../game/advice";
import { openTopics } from "../../game/nextTopics";
import { freeStaff } from "../../game/selectors";

/** One lasting enlargement that the savings carry. */
export type Growth = { command: Command; cost: number; plan: Plan } & (
  | { kind: "person"; topics: number }
  | { kind: "floor" }
);
/** Years the savings must cover before the advice is to grow. */
export const GROWTH_YEARS = 6;
/** Yearly costs that must stay in the cash box: far above the point where a smaller team is advised. */
const GROWTH_SAVINGS = 2;
const carries = (plan: Plan) => lasts(plan, GROWTH_YEARS) && plan.cash >= GROWTH_SAVINGS * plan.cost;
/** Topics that must wait for a newcomer: fewer would soon leave the team idle. */
const WAITING_TOPICS = 5;

/** Topics one more researcher could start today with the devices that are free. */
function topicsFor(v: View, slot: number): number {
  const lab = { ...v.lab, staff: [...v.lab.staff, slot] };
  const acts = legalActions({ ...v, lab }, false);
  return new Set(acts.filter((c) => c.type === "open").map((c) => c.q)).size;
}

/** The cheapest newcomer when everyone is at work and topics are waiting. */
function person(v: View, acts: Command[]): Growth[] {
  if (freeStaff(v).length || openTopics(v).length < WAITING_TOPICS) return [];
  const own = new Set(v.lab.openFields);
  const options = acts.flatMap((command) => {
    if (command.type !== "recruit" && command.type !== "hire") return [];
    const slot = command.i!;
    const cost = command.type === "hire" ? b.salary[slot - 1] * b.hireWeeks : signingCost(slot, command.d!);
    // Work waits in the fields at hand; a new field would only spread the team.
    if (command.type === "recruit" && !profileFor(command.d!)!.fields.some((f) => own.has(disciplines.indexOf(f)))) return [];
    const plan = planFor(v, cost, { hire: [slot] });
    return carries(plan) ? [{ command, cost, plan, slot }] : [];
  });
  const best = options.sort((x, y) => y.plan.balance - x.plan.balance || x.cost - y.cost)[0];
  if (!best) return [];
  const topics = topicsFor(v, best.slot);
  const { command, cost, plan } = best;
  return topics >= WAITING_TOPICS ? [{ kind: "person", command, cost, plan, topics }] : [];
}

/** The next campus floor, once its price and upkeep are covered. */
function floor(v: View, acts: Command[]): Growth[] {
  const command = acts.find((c) => c.type === "expand");
  const cost = growthRequirements(v.lab)?.cost;
  // Floors follow the team: rooms alone bring no papers.
  if (!command || cost === undefined || v.lab.staff.length < 2 + v.lab.institute.level) return [];
  const plan = planFor(v, cost, { floors: 1 });
  return carries(plan) ? [{ kind: "floor", command, cost, plan }] : [];
}

const known = new WeakMap<Command[], { view: View; options: Growth[] }>();
/** Ways to grow that the budget carries; empty while a rescue runs or before a year of books. */
export function growthOptions(v: View, acts: Command[]): Growth[] {
  const hit = known.get(acts);
  if (hit?.view === v) return hit.options;
  const rescue = v.lab.features?.rescue;
  const steady = !!v.campaign && !v.over && !rescue?.open && !rescue?.chapter && planFor(v, 0).known;
  const options = steady ? [...person(v, acts), ...floor(v, acts)] : [];
  known.set(acts, { view: v, options });
  return options;
}
