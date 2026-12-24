import type { Lab } from "../../contracts";
import { yearAt } from "../career";
import { effectiveYear } from "../technology";

/** Until this year research runs at the founding pace; the team also takes chores from here on. */
export const PACE_YEAR = 1920;
/** Extra speed from the methods of the age: electronics, computing, shared data. */
const METHODS: readonly (readonly [year: number, extra: number])[] = [
  [PACE_YEAR, 0],
  [1945, 0.7],
  [1960, 0.9],
  [1990, 1.1],
  [2026, 1.3],
];
/** Rival labs adopt the new methods more slowly than a well-run lab can. */
const RIVAL_SHARE = 0.75;
/** Own papers that count towards an experienced team, and the speed they add in full. */
const EXPERIENCE_PAPERS = 60;
const EXPERIENCE_EXTRA = 0.25;
/** An instrument (or its last modernisation) at most this old counts as current. */
const CURRENT_YEARS = 25;
export const CURRENT_EXTRA = 0.2;

/** Extra speed of the age at week `t`, 0 until 1920; a straight line between the years above. */
export function methodsExtra(t: number): number {
  const year = yearAt(t);
  const next = METHODS.findIndex(([y]) => y > year);
  if (next === 0) return 0;
  if (next < 0) return METHODS[METHODS.length - 1][1];
  const [from, low] = METHODS[next - 1];
  const [to, high] = METHODS[next];
  return low + ((high - low) * (year - from)) / (to - from);
}

export type PaceParts = { methods: number; experience: number; instrument: number; factor: number };

/**
 * Speed of a project beyond the founding pace. Every lab gains from the methods of
 * its age; the player's lab also from its own record and from current instruments.
 */
export function paceParts(l: Lab, t: number, d = -1): PaceParts {
  const methods = methodsExtra(t) * (l.id === 0 ? 1 : RIVAL_SHARE);
  if (!methods || l.id !== 0) return { methods, experience: 0, instrument: 0, factor: 1 + methods };
  const papers = l.projects.filter((p) => p.status === "published").length;
  const experience = EXPERIENCE_EXTRA * Math.min(1, papers / EXPERIENCE_PAPERS);
  const z = l.devices[d];
  const instrument = z && yearAt(t) - effectiveYear(z) <= CURRENT_YEARS ? CURRENT_EXTRA : 0;
  return { methods, experience, instrument, factor: 1 + methods + experience + instrument };
}
export const paceFactor = (l: Lab, t: number, d?: number) => paceParts(l, t, d).factor;
