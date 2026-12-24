import type { Lab, Scientist } from "../../contracts";
import { member } from "../academy";
import { discipline } from "../career";
import { burn } from "../index";
import { encourage, fatigue } from "../operations";

/** Effects of a decision or of its consequence. */
export type StoryStakes = {
  /** Money in weeks of upkeep, see `storyCash`. */
  cash?: number;
  rep?: number;
  /** Motivation and fatigue of the whole team. */
  team?: number;
  toil?: number;
  /** Motivation, fatigue, loyalty, fame and skill of the person in the story. */
  mood?: number;
  tired?: number;
  loyal?: number;
  fame?: number;
  skill?: number;
};
/** What must hold for an event, or for one branch of a consequence. */
export type StoryNeed = {
  staff?: number;
  papers?: number;
  rep?: number;
  devices?: number;
  /** Cash in weeks of upkeep. */
  cash?: number;
  /** A published paper in one of these fields. */
  field?: string[];
  /** Story id and choice number of an earlier decision: "radium/0". */
  chose?: string;
  /** The person in the story is still on the staff, or has left. */
  who?: "here" | "gone";
};
export type StoryBranch = {
  if?: StoryNeed;
  /** Chance of this branch; the next one is tried otherwise. */
  odds?: number;
  now?: StoryStakes;
  /** The consequence is a new scene with its own decision. */
  to?: string;
};
export type StoryChoice = {
  now: StoryStakes;
  /** The consequence comes after this many years… */
  after?: [number, number];
  /** …or in the first weeks of this year. */
  year?: number;
  then?: StoryBranch[];
};
export type StoryMedium = "letter" | "telegram" | "clipping" | "memo" | "email";
export type StoryScene = {
  id: string;
  medium: StoryMedium;
  /** First and last year of arrival; follow-up scenes have none. */
  from?: number;
  to?: number;
  need?: StoryNeed;
  /** A member of staff other than the founder takes part. */
  cast?: { trait?: number; skill?: number; fame?: number };
  choices: StoryChoice[];
  /** The choice that stands if nobody answers. It never costs money. */
  lapse: number;
};

/** Short forms for the event tables. */
export const choice = (now: StoryStakes, after?: [number, number] | number, ...then: StoryBranch[]): StoryChoice =>
  typeof after === "number" ? { now, year: after, then } : { now, after, then };

const UNIT_FLOOR = 3000;
const UNIT_CEILING = 12000;
/** Patrons and fees pay a little more than a mishap costs. */
const INCOME = 1.4;
/** A consequence never takes the reserve below this many weeks of upkeep. */
const SPARED_WEEKS = 20;

/** Amount of money behind `units`: it grows with the institute, within limits. */
export function storyCash(l: Lab, units = 0): number {
  const unit = Math.min(UNIT_CEILING, Math.max(UNIT_FLOOR, burn(l)));
  return Math.round((units * unit * (units > 0 ? INCOME : 1)) / 100) * 100;
}
/** A consequence the player did not agree to: it cannot sink the institute. */
export function storyLoss(l: Lab, units = 0): number {
  const amount = storyCash(l, units);
  return amount < 0 ? Math.min(0, Math.max(amount, SPARED_WEEKS * burn(l) - l.cash)) : amount;
}

export const storyStaff = (l: Lab, person?: number): Scientist | undefined => {
  if (person === undefined) return undefined;
  const slot = l.staff.find((i) => member(l.institute, i).id === person);
  return slot === undefined ? undefined : member(l.institute, slot);
};

/** Ids of the fictional assistants: far above the staff, far below the historical profiles. */
const ASSISTANTS = 7000;
const ASSISTANT_NAMES = 28;
/**
 * New colleagues are real scientists, who must not appear in invented scenes.
 * Where no fictional colleague is on the staff, an assistant without a post plays the part.
 */
export const storyAssistant = (chance: number): number => ASSISTANTS + Math.floor(chance * ASSISTANT_NAMES);
const isAssistant = (person?: number) =>
  person !== undefined && person >= ASSISTANTS && person < ASSISTANTS + ASSISTANT_NAMES;
/** The person in the story still works here. */
export const storyPresent = (l: Lab, person?: number): boolean => isAssistant(person) || !!storyStaff(l, person);

/** What an assistant goes through is felt by the whole team. */
export function storyStakes(stakes: StoryStakes, person?: number): StoryStakes {
  if (!isAssistant(person)) return stakes;
  const { cash, rep, team = 0, toil = 0, mood = 0, tired = 0 } = stakes;
  const shared = { team: team + Math.round(mood / 2), toil: toil + Math.round(tired / 2) };
  return {
    ...(cash && { cash }),
    ...(rep && { rep }),
    ...(shared.team && { team: shared.team }),
    ...(shared.toil && { toil: shared.toil }),
  };
}

/** `chose` lists the decisions so far as "id/choice". */
export function storyNeed(l: Lab, need: StoryNeed | undefined, chose: (key: string) => boolean, person?: number): boolean {
  if (!need) return true;
  const published = l.projects.filter((p) => p.status === "published");
  return (
    l.staff.length >= (need.staff ?? 0) &&
    published.length >= (need.papers ?? 0) &&
    l.rep >= (need.rep ?? 0) &&
    l.devices.length >= (need.devices ?? 0) &&
    l.cash >= (need.cash ?? 0) * burn(l) &&
    (!need.field || published.some((p) => need.field!.includes(discipline(p.q)))) &&
    (!need.chose || chose(need.chose)) &&
    (!need.who || storyPresent(l, person) === (need.who === "here"))
  );
}

/** Staff who can play the part: never the founder, who is the player, nor a historical person. */
export const storyCast = (l: Lab, cast: NonNullable<StoryScene["cast"]>): number[] =>
  l.staff.filter((slot) => {
    if (!slot) return false;
    const p = member(l.institute, slot);
    return (
      !l.institute.historical?.[p.id] &&
      (cast.trait === undefined || p.trait === cast.trait) && p.skill >= (cast.skill ?? 0) && p.fame >= (cast.fame ?? 0)
    );
  });

const REP_FLOOR = 4;
const tire = (p: Scientist, n: number) => {
  p.fatigue = Math.min(100, Math.max(0, fatigue(p) + n));
};
/** Everything but the money, which goes through the ledger. */
export function storyEffects(l: Lab, scene: StoryStakes, person?: number): void {
  const stakes = storyStakes(scene, person);
  const { rep = 0, team = 0, toil = 0 } = stakes;
  if (rep) l.rep = rep > 0 ? l.rep + rep : Math.min(l.rep, Math.max(REP_FLOOR, l.rep + rep));
  for (const slot of l.staff) {
    const p = member(l.institute, slot);
    if (team) encourage(p, team);
    if (toil) tire(p, toil);
  }
  const p = storyStaff(l, person);
  if (!p) return;
  if (stakes.mood) encourage(p, stakes.mood);
  if (stakes.tired) tire(p, stakes.tired);
  if (stakes.loyal) p.loyalty = Math.min(20, Math.max(0, (p.loyalty ?? 0) + stakes.loyal));
  if (stakes.fame) p.fame = Math.max(0, p.fame + stakes.fame);
  if (stakes.skill) p.skill = Math.min(20, p.skill + stakes.skill);
}
