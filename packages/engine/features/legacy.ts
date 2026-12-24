import type { World } from "../../contracts";
import { b } from "../../content";

/** What a finished career may hand to the next one; exactly one of them. */
export const keepsakes = ["notebook", "letter", "fund", "student"] as const;
export type Keepsake = (typeof keepsakes)[number];

/** Small inheritance a finished career passes to the next one. Part of the save header. */
export type Legacy = {
  kind: Keepsake;
  /** Name of the earlier institute; presentation only. */
  lab: string;
  /** Year the earlier career reached; presentation only. */
  year: number;
};

/** Size of each inheritance: at most about 5 % more output in the first years. */
export const LEGACY = {
  /** Founder's skill points. */
  notebook: 3,
  /** Reputation points. */
  letter: 3,
  /** Share of the standard opening budget. */
  fund: 0.08,
  /** Skill points of the candidate for the first open post; the money helps to hire them. */
  student: 4,
} as const;
/** The cheapest post: the former student applies for it, or for the next one still open. */
export const STUDENT_POST = 1;
const MAX_SKILL = 20;
const LAB_MAX = 40;

export const legacyFund = Math.round((b.cash * LEGACY.fund) / 100) * 100;
export const studentFee = b.salary[STUDENT_POST - 1] * b.hireWeeks;

/** Strict check of stored or saved data; throws on anything malformed. */
export function readLegacy(x: unknown): Legacy {
  const o = (x ?? {}) as Record<string, unknown>;
  const { kind, lab, year } = o;
  if (
    Object.keys(o).length !== 3 ||
    !keepsakes.includes(kind as Keepsake) ||
    typeof lab !== "string" ||
    lab !== lab.trim() ||
    !lab.length ||
    lab.length > LAB_MAX ||
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f\u007f]/.test(lab) ||
    !Number.isInteger(year) ||
    (year as number) < 1900 ||
    (year as number) > 2100
  )
    throw Error("Legacy");
  return { kind: kind as Keepsake, lab, year: year as number };
}

/** Applies an inheritance to a world that has not started yet; throws if it is invalid. */
export function setLegacy(w: World, value: unknown): void {
  if (!w.campaign || w.human !== 1 || w.t || w.log.length || w.legacy) throw Error("Legacy");
  const legacy = readLegacy(value);
  const l = w.labs[0];
  const gainSkill = (id: number, points: number) => {
    const person = l.institute.people[id];
    person.skill = Math.min(MAX_SKILL, person.skill + points);
  };
  const addCash = (amount: number) => {
    l.cash += amount;
    l.ledger[0] = [l.ledger[0][0], l.ledger[0][1], l.cash];
  };
  if (legacy.kind === "notebook") gainSkill(0, LEGACY.notebook);
  else if (legacy.kind === "letter") l.rep += LEGACY.letter;
  else if (legacy.kind === "fund") addCash(legacyFund);
  else {
    // Some scenarios open with the first posts already taken.
    let post = STUDENT_POST;
    while (l.staff.includes(post) && post < b.salary.length) post++;
    gainSkill(post, LEGACY.student);
    addCash(studentFee);
  }
  w.legacy = legacy;
}
