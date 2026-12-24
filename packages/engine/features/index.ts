import type { Command, Lab, World } from "../../contracts";
import type { View } from "../index";
import type { Feature, FeatureHooks } from "./types";
import { renewed } from "./shared";
import { rescue, type RescueState } from "./rescue";
import { pace, type PaceState } from "./pace";
import { stories, type StoriesState } from "./stories";
import { chapters, type ChaptersState } from "./chapters";
import { bonds, type BondsState } from "./bonds";

export * from "./types";
export * from "./shared";
export * from "./rescue";
export * from "./pace";
export * from "./stories";
export * from "./chapters";
export * from "./bonds";
export * from "./legacy";

/** State the features keep on the player's lab. Rebuilt by replay, never saved. */
export type FeatureStates = {
  rescue?: RescueState;
  pace?: PaceState;
  stories?: StoriesState;
  chapters?: ChaptersState;
  bonds?: BondsState;
};

let table: Record<string, Feature> | undefined;
/**
 * Command type → feature, in weekly order. Built on first use: the modules
 * import each other through the engine, so they may not be ready at load time.
 */
const features = (): Record<string, Feature> =>
  (table ??= { rescue, pace, story: stories, chapter: chapters, bond: bonds });
const FEATURE_COMMANDS = ["rescue", "pace", "story", "chapter", "bond"];

export const isFeatureCommand = (type: string): boolean => FEATURE_COMMANDS.includes(type);

export const featureValid = (v: View, c: Command): boolean =>
  !!v.renewed && v.lab.id === 0 && features()[c.type].valid(v, c);

export function featureAction(w: World, l: Lab, c: Command, hooks: FeatureHooks): void {
  features()[c.type].act(w, l, c, hooks);
}

export function featureWeek(w: World, hooks: FeatureHooks): void {
  if (!renewed(w)) return;
  for (const feature of Object.values(features())) {
    if (w.labs[0].dead) return;
    feature.week(w, w.labs[0], hooks);
  }
}
