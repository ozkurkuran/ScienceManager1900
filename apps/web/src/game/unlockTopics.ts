import { b, disciplines, fields } from "../../../../packages/content";
import {
  burn,
  deviceCost,
  fieldOf,
  idleSurcharge,
  legalActions,
  opportunities,
  profileFor,
  signingCost,
  unshelved,
  yearAt,
  type View,
} from "../../../../packages/engine";
import type { Command } from "../../../../packages/contracts";
import { deviceAdvice, SAFE_RUNWAY } from "./advice";
import { openTopics, startableTopic } from "./nextTopics";
import { freeStaff } from "./selectors";

/** One purchase or hire that lets an institute without startable topics work again. */
export type Unlock = {
  command: Command;
  /** Topics the institute could start right after it, with today's staff and devices. */
  topics: number;
  cost: number;
  /** Added weekly salary; idle and field surcharges are covered by the runway check. */
  weekly: number;
  /** Discipline codes a scientist adds; empty for a device. */
  opens: string[];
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
    const after = burn(v.lab) + weekly + idleSurcharge(v.lab, "staff") + b.run;
    if (v.lab.cash - cost < SAFE_RUNWAY * after) return [];
    const key = [...added].sort((x, y) => x - y).join("/");
    if (!cache.has(key)) cache.set(key, startableWith(v, added, cost));
    const topics = cache.get(key)!;
    return topics ? [{ command, topics, cost, weekly, opens: added.map((f) => disciplines[f]) }] : [];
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
  return topics ? [{ command: advice.buy, topics, cost, weekly: 0, opens: [] }] : [];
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
