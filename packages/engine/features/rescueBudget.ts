import { b } from "../../content";
import type { Lab } from "../../contracts";
import { annualSupport } from "../career";
import { fieldsInUse } from "../edition";
import { maintenance } from "../academy";
import { active, burn } from "../index";
import { outreachBonus } from "../programs";

const YEAR = 52;
/** Income that comes back year after year; prizes, races and sales do not. */
const RECURRING = new Set(["grant", "visit", "paidWork"]);
/** Publication income swings with the topics at hand: a prudent budget counts half of it. */
const PUBLISHING = new Set(["royalty", "priority"]);
const PUBLISHING_SHARE = 0.5;
/** Bills outside the weekly costs that a working laboratory keeps paying. */
const ROUTINE = new Set([
  "repair", "calibrate", "setup", "shared", "renew", "counter", "salvage", "historic", "rescueShare", "rescueInstalment",
]);
/** What a plan adds to today's institute. */
export type Growth = {
  /** Slots of the researchers who would join. */
  hire?: number[];
  /** Slots of the researchers who would leave. */
  drop?: number[];
  /** Disciplines the institute would start working in. */
  fields?: number;
  /** Extra devices. */
  devices?: number;
  /** Campus floors added. */
  floors?: number;
};

export type Outlook = {
  /** Expected yearly income: average of the last two years, with next year's support. */
  income: number;
  /** Yearly costs with everyone at work, plus the usual repairs, setups and bonuses. */
  cost: number;
  balance: number;
  /** Whether the books cover enough time to judge by; false in the founding year. */
  known: boolean;
};

function trailing(l: Lab, t: number) {
  const span = Math.min(2 * YEAR, Math.max(YEAR, t));
  let income = 0,
    bills = 0,
    entries = 0;
  // The ledger is chronological: only its recent end matters.
  for (let i = l.ledger.length - 1; i >= 0; i--) {
    const [week, kind, amount] = l.ledger[i];
    if (week <= t - span) break;
    entries++;
    if (RECURRING.has(kind)) income += Math.max(0, amount);
    else if (PUBLISHING.has(kind)) income += amount * PUBLISHING_SHARE;
    else if (ROUTINE.has(kind)) bills -= amount;
  }
  return { income: (income * YEAR) / span, bills: (bills * YEAR) / span, known: t >= YEAR && entries > 0 };
}

/** A project runs most weeks of the year for each researcher. */
const WORKLOAD = 0.85;
const IDLE_EXTRA_DEVICE = 165;

function weeklyCost(l: Lab, plan: Growth) {
  const staff = [...l.staff.filter((i) => !plan.drop?.includes(i)), ...(plan.hire ?? [])];
  const salaries = staff.slice(1).reduce((sum, i) => sum + (b.salary[i - 1] ?? 0), 0);
  // Fixed costs, equipment and groups follow the engine's own formula.
  const fixed =
    burn({ ...l, staff: [0], fields: fieldsInUse(l) + (plan.fields ?? 0) }) -
    l.projects.filter(active).length * b.run;
  const { level } = l.institute;
  const floors = plan.floors ? (maintenance[level + plan.floors] ?? 0) - (maintenance[level] ?? 0) : 0;
  return fixed + floors + salaries + staff.length * WORKLOAD * b.run + (plan.devices ?? 0) * IDLE_EXTRA_DEVICE;
}

/**
 * The year ahead if nothing changes but `plan`. Papers a newcomer may bring
 * are deliberately not counted.
 */
export function outlook(l: Lab, t: number, plan: Growth = {}): Outlook {
  const past = trailing(l, t);
  const income = Math.round(past.income + annualSupport(l, t + YEAR) + outreachBonus(l));
  const cost = Math.round(YEAR * weeklyCost(l, plan) + past.bills);
  return { income, cost, balance: income - cost, known: past.known };
}
