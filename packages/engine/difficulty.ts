// Career difficulty (new careers only). Normal is the absence of the flag, so
// saves from before difficulty existed replay unchanged.
import type { World } from "../contracts";

export type Difficulty = 0 | 1 | 2; // easy, normal, hard
export const DIFFICULTY: Record<Difficulty, { cash: number; grant: number; failure: number }> = {
  0: { cash: 1.5, grant: 1.15, failure: 0.75 },
  1: { cash: 1, grant: 1, failure: 1 },
  2: { cash: 0.75, grant: 0.85, failure: 1.25 },
};
/** Grant acceptance is capped so no application is ever certain. */
export const MAX_ACCEPTANCE = 0.95;

export const difficultyOf = (w: Pick<World, "difficulty">): Difficulty =>
  w.difficulty ?? 1;

/** Factor for the player's institute only; rivals always play normal. */
export const difficultyFactor = (
  w: Pick<World, "difficulty">,
  lab: number,
  key: "grant" | "failure",
) => (lab === 0 ? DIFFICULTY[difficultyOf(w)][key] : 1);

/** Grant acceptance under the career's difficulty; normal keeps the raw value. */
export function scaledAcceptance(
  w: Pick<World, "difficulty">,
  lab: number,
  acceptance: number,
) {
  const f = difficultyFactor(w, lab, "grant");
  return f === 1 ? acceptance : Math.min(MAX_ACCEPTANCE, acceptance * f);
}

/** Applies a non-normal difficulty to a freshly created career. */
export function setDifficulty(w: World, d: Difficulty) {
  if (d === 1) return;
  if (!w.campaign || w.t !== 0 || w.log.length) throw Error("Difficulty");
  const l = w.labs[0];
  const cash = Math.round(l.cash * DIFFICULTY[d].cash);
  l.cash = cash;
  l.ledger[0] = [l.ledger[0][0], l.ledger[0][1], cash];
  w.difficulty = d;
}
