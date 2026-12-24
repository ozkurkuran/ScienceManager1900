import type { Command, Lab, World } from "../../contracts";
import type { View } from "../index";

/** Ledger entry and news helpers handed to a feature by the weekly engine. */
export interface FeatureHooks {
  /** Adds `amount` (raw units, 100 = 1 currency unit) to the cash and the ledger. */
  book(kind: string, amount: number): void;
  /** Reports to the player; a weight of 90 or more pauses fast-forwarding. */
  news(kind: string, weight?: number, q?: number): void;
  /** What the player can see now. Builds the whole view: call it sparingly. */
  view(): View;
  /**
   * Carries out a command as the player would, without logging it, when it is
   * legal for a lab holding `budget` cash. Returns the change in cash, or
   * undefined if it was refused.
   */
  run(c: Command, budget?: number): number | undefined;
}

/**
 * One self-contained part of the solo career. All of them run only while
 * `renewed(w)` holds, so careers logged before v1.64 replay unchanged.
 */
export interface Feature {
  valid(v: View, c: Command): boolean;
  act(w: World, l: Lab, c: Command, hooks: FeatureHooks): void;
  /** Runs once a week for the player's living lab, after everything else. */
  week(w: World, l: Lab, hooks: FeatureHooks): void;
}
