import type { Command, Lab, World } from "../../contracts";
import type { View } from "../index";
import { endWeek, yearAt, yearEnd } from "../career";
import { member } from "../academy";
import { random } from "../math";
import type { Feature, FeatureHooks } from "./types";
import { era1 } from "./storiesEra1";
import { era2 } from "./storiesEra2";
import { era3 } from "./storiesEra3";
import { era4 } from "./storiesEra4";
import { era5 } from "./storiesEra5";
import {
  storyAssistant,
  storyCash,
  storyCast,
  storyEffects,
  storyLoss,
  storyNeed,
  storyPresent,
  storyStakes,
  type StoryChoice,
  type StoryScene,
} from "./storiesRules";

export * from "./storiesRules";

/** One decision and what came of it, in the order the scenes arrived. */
export type StoryEntry = {
  /** Week of the decision. */
  at: number;
  id: string;
  /** Choice number, or -1 if the person left before it was made. */
  i: number;
  /** Nobody answered in time. */
  lapsed?: true;
  person?: number;
  cash: number;
  /** Index of the decision this scene followed from. */
  up?: number;
  /** The consequence that arrived: week, branch and money. */
  back?: { at: number; branch: number; cash: number };
  /** A consequence is still to come. */
  open?: true;
};
export type StoryPending = { id: string; at: number; due: number; person?: number; up?: number };
/** Era and person events whose consequences return years later. */
export type StoriesState = {
  log: StoryEntry[];
  /** Consequences on their way: week and index in the log. */
  later: { at: number; entry: number }[];
  pending?: StoryPending;
  /** Earliest week of the next new story. */
  next: number;
};

export const storyScenes: readonly StoryScene[] = [...era1, ...era2, ...era3, ...era4, ...era5];
const byId = new Map(storyScenes.map((s) => [s.id, s]));
export const storyScene = (id: string): StoryScene => {
  const scene = byId.get(id);
  if (!scene) throw Error("Unknown story " + id);
  return scene;
};

export const STORY = {
  /** Weeks to answer. */
  answer: 6,
  /** Without a first paper the first story waits until this week. */
  first: 14,
  /** Weeks between new stories, up to and after 1914. */
  early: [25, 40],
  late: [45, 75],
  /** Next look when no event fits. */
  retry: 6,
} as const;

/** What each choice of a scene means for this institute now. */
export const storyOptions = (l: Lab, { id, person }: Pick<StoryPending, "id" | "person">) =>
  storyScene(id).choices.map((choice) => {
    const cash = storyCash(l, choice.now.cash);
    return { choice, now: storyStakes(choice.now, person), cash, affordable: cash >= 0 || l.cash + cash >= 0 };
  });

const chosen = (s: StoriesState) => (key: string) => s.log.some((e) => e.id + "/" + e.i === key);

/** New events that fit the year, the institute and its people. */
export function storyCandidates(l: Lab, year: number, seen: StoryEntry[] = []): StoryScene[] {
  const chose = (key: string) => seen.some((e) => e.id + "/" + e.i === key);
  return storyScenes.filter(
    (s) =>
      s.from !== undefined &&
      s.from <= year &&
      year <= s.to! &&
      !seen.some((e) => e.id === s.id) &&
      storyNeed(l, s.need, chose),
  );
}

const between = (w: World, [low, high]: readonly [number, number], ...key: (string | number)[]) =>
  low + Math.floor(random(w.seed, "story", ...key) * (high - low + 1));

/** Events whose years run out soon are likelier, so fewer are missed. */
function draw(w: World, options: StoryScene[], year: number) {
  const weights = options.map((s) => 1 + 6 / (1 + s.to! - year) + (s.need || s.cast ? 0.5 : 0));
  let r = random(w.seed, "story", "pick", w.t) * weights.reduce((a, b) => a + b, 0);
  return options.find((_, i) => (r -= weights[i]) < 0) ?? options[options.length - 1];
}

function arrive(w: World, s: StoriesState, pending: Omit<StoryPending, "at" | "due">, hooks: FeatureHooks) {
  s.pending = { ...pending, at: w.t, due: w.t + STORY.answer };
  hooks.news("story", 94);
}

function decide(w: World, l: Lab, s: StoriesState, i: number, lapsed: boolean, hooks: FeatureHooks) {
  const { id, person, up } = s.pending!;
  const { choice, cash } = storyOptions(l, s.pending!)[i];
  delete s.pending;
  if (cash) hooks.book("storyCash", cash);
  storyEffects(l, choice.now, person);
  const entry: StoryEntry = { at: w.t, id, i, cash };
  if (lapsed) entry.lapsed = true;
  if (person !== undefined) entry.person = person;
  if (up !== undefined) entry.up = up;
  const at = dueWeek(w, choice, id);
  if (at !== undefined) {
    entry.open = true;
    s.later.push({ at, entry: s.log.length });
  }
  s.log.push(entry);
}

function dueWeek(w: World, choice: StoryChoice, id: string) {
  if (!choice.then?.length) return undefined;
  if (choice.year !== undefined) return yearEnd(choice.year - 1) + 2;
  const [low, high] = choice.after!;
  const at = w.t + between(w, [low * 52, high * 52], "after", id, w.t);
  const end = endWeek(w);
  if (at <= end) return at;
  // The career is about to end: a last consequence still arrives if there is time.
  return w.t + 26 < end ? between(w, [w.t + 20, end - 2], "late", id, w.t) : undefined;
}

/** Returns false while a follow-up scene has to wait for another decision. */
function consequence(w: World, l: Lab, s: StoriesState, index: number, hooks: FeatureHooks): boolean {
  const entry = s.log[index];
  const branches = storyScene(entry.id).choices[entry.i].then!;
  const branch = branches.findIndex(
    (b, n) =>
      storyNeed(l, b.if, chosen(s), entry.person) &&
      (b.odds === undefined || random(w.seed, "story", "branch", entry.id, entry.at, n) < b.odds),
  );
  const { to, now = {} } = branches[branch] ?? {};
  if (to && s.pending) return false;
  delete entry.open;
  if (branch < 0) return true;
  if (to) {
    arrive(w, s, { id: to, up: index, ...(entry.person !== undefined && { person: entry.person }) }, hooks);
    s.next = Math.max(s.next, w.t + 12);
  } else {
    const cash = storyLoss(l, now.cash);
    if (cash) hooks.book("storyCash", cash);
    storyEffects(l, now, entry.person);
    entry.back = { at: w.t, branch, cash };
    hooks.news("storyEcho", 70);
  }
  return true;
}

function closePending(w: World, l: Lab, s: StoriesState, hooks: FeatureHooks) {
  const { id, person, due, up } = s.pending!;
  if (person !== undefined && storyScene(id).cast && !storyPresent(l, person)) {
    s.log.push({ at: w.t, id, i: -1, person, cash: 0, ...(up !== undefined && { up }) });
    delete s.pending;
  } else if (due < w.t) {
    decide(w, l, s, storyScene(id).lapse, true, hooks);
    hooks.news("storyLapsed", 70);
  }
}

function newStory(w: World, l: Lab, s: StoriesState, hooks: FeatureHooks) {
  if (w.t < STORY.first && !l.projects.some((p) => p.status === "published")) return;
  const year = yearAt(w.t);
  const options = storyCandidates(l, year, s.log);
  if (!options.length || w.t + STORY.answer >= endWeek(w)) {
    s.next = w.t + STORY.retry;
    return;
  }
  const scene = draw(w, options, year);
  const slots = scene.cast ? storyCast(l, scene.cast) : [];
  const person = slots.length
    ? member(l.institute, slots[Math.floor(random(w.seed, "story", "cast", w.t) * slots.length)]).id
    : storyAssistant(random(w.seed, "story", "assistant", Math.floor(year / 10)));
  arrive(w, s, { id: scene.id, ...(scene.cast && { person }) }, hooks);
  s.next = w.t + between(w, year < 1914 ? STORY.early : STORY.late, "next", w.t);
}

export const stories: Feature = {
  valid(v: View, c: Command) {
    const pending = v.lab.features?.stories?.pending;
    if (!pending || Object.keys(c).length !== 3 || !Number.isInteger(c.i) || c.n !== pending.at) return false;
    return !!storyOptions(v.lab, pending)[c.i!]?.affordable;
  },
  act(w, l, c, hooks) {
    decide(w, l, l.features!.stories!, c.i!, false, hooks);
  },
  week(w, l, hooks) {
    if (!l.life) return;
    const s = ((l.features ??= {}).stories ??= { log: [], later: [], next: Math.max(8, w.t + 4) });
    if (s.pending) closePending(w, l, s, hooks);
    const ready = s.later.filter((x) => x.at <= w.t);
    const waiting = ready.filter((x) => !consequence(w, l, s, x.entry, hooks));
    if (ready.length) s.later = [...s.later.filter((x) => x.at > w.t), ...waiting];
    // One decision at a time, also beside an invitation from before these rules.
    if (!s.pending && !l.life.invitation && w.t >= s.next) newStory(w, l, s, hooks);
  },
};
