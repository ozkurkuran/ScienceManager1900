/**
 * Pure presentation model for the Grafik Literatür desk.
 * Reads only the player-knowledge projection (`View`): rival papers appear
 * here only after they have reached the institute (fog of war).
 * Priority is presentation only: the earliest known publication on a topic.
 */
import type { Paper, Project } from "../../../../../../packages/contracts";
import type { View } from "../../../../../../packages/engine";
import { reviewCriteria } from "../../../../../../packages/engine";
import { contradicts, supports } from "../../../game/knowledge";
import {
  citationIndex,
  failedRepeat,
  paperKey,
} from "../../../game/citationIndex";

/** Cover colours of the three journals, by journal index. */
export const JOURNAL_COLORS = ["#1b2430", "#24452f", "#6a3418"] as const;
export const journalColor = (j: number) =>
  JOURNAL_COLORS[j] ?? JOURNAL_COLORS[0];

const WEEK_MS = 604800000;
const START = Date.UTC(1900, 0, 1);
/** First game week that falls in `year` (week 0 is 1 January 1900). */
export const firstWeekOf = (year: number) =>
  Math.ceil((Date.UTC(year, 0, 1) - START) / WEEK_MS);
/** Calendar year of game week `t`. */
export const yearOfWeek = (t: number) =>
  new Date(START + t * WEEK_MS).getUTCFullYear();

export type Priority =
  | { kind: "none" }
  | { kind: "own"; week: number }
  | { kind: "other"; week: number; holder: number };

/** Earliest known publication on the question; ties go to the player. */
export function topicPriority(
  papers: readonly Paper[],
  q: number,
  self: number,
): Priority {
  const onTopic = papers.filter((p) => p.q === q);
  if (!onTopic.length) return { kind: "none" };
  const week = Math.min(...onTopic.map((p) => p.t));
  const first = onTopic.filter((p) => p.t === week);
  if (first.some((p) => p.a === self)) return { kind: "own", week };
  return { kind: "other", week, holder: first[0].a };
}

export type Dossier = {
  q: number;
  own: Paper[];
  world: Paper[];
  unseen: Paper[];
  priority: Priority;
};

const byDate = (a: Paper, z: Paper) => a.t - z.t;

/** One tracked topic: the player's and the world's known papers, oldest first. */
export function topicDossier(
  v: Pick<View, "papers" | "lab">,
  q: number,
): Dossier {
  const seen = v.lab.watching?.[q] ?? [];
  const onTopic = v.papers.filter((p) => p.q === q).sort(byDate);
  return {
    q,
    own: onTopic.filter((p) => p.a === v.lab.id),
    world: onTopic.filter((p) => p.a !== v.lab.id),
    unseen: onTopic.filter((p) => !seen.includes(paperKey(p))),
    priority: topicPriority(onTopic, q, v.lab.id),
  };
}

/** Tracked topic numbers, in the order the player followed them. */
export const trackedTopics = (v: Pick<View, "lab">) =>
  Object.keys(v.lab.watching ?? {}).map(Number);

export type Reading =
  | { kind: "none" }
  | { kind: "ownOnly" }
  | { kind: "worldOnly"; lab: number }
  | {
      kind: "behind" | "ahead";
      lab: number;
      weeks: number;
      agree: boolean | null;
    };

/** Direction of a result: true supports, false contradicts, null undecided. */
const direction = (p: Paper) =>
  supports(p) ? true : contradicts(p) ? false : null;

/**
 * Plain reading of a topic, built only from known papers:
 * who published first, how many weeks apart, and whether the results agree.
 */
export function topicReading(d: Dossier): Reading {
  const own = d.own[0];
  const world = d.world[0];
  if (!own && !world) return { kind: "none" };
  if (!world) return { kind: "ownOnly" };
  if (!own) return { kind: "worldOnly", lab: world.a };
  const a = direction(d.own.at(-1)!);
  const z = direction(world);
  const agree = a === null || z === null ? null : a === z;
  return world.t < own.t
    ? { kind: "behind", lab: world.a, weeks: own.t - world.t, agree }
    : { kind: "ahead", lab: world.a, weeks: world.t - own.t, agree };
}

export type Filter = "all" | "mine" | "rivals" | "failed";

/** Counts and the filtered, ordered list for the publication feed. */
export function paperFeed(
  papers: readonly Paper[],
  self: number,
  filter: Filter,
  mostCited: boolean,
) {
  const index = citationIndex([...papers]);
  const cites = (p: Paper) => index.get(paperKey(p))?.citing.length ?? 0;
  const test: Record<Filter, (p: Paper) => boolean> = {
    all: () => true,
    mine: (p) => p.a === self,
    rivals: (p) => p.a !== self,
    failed: (p) => failedRepeat(p, index),
  };
  const newest = [...papers].sort((a, z) => z.t - a.t);
  const list = newest.filter(test[filter]);
  return {
    counts: {
      all: papers.length,
      mine: papers.filter(test.mine).length,
      rivals: papers.filter(test.rivals).length,
      failed: papers.filter(test.failed).length,
    } satisfies Record<Filter, number>,
    list: mostCited ? [...list].sort((a, z) => cites(z) - cites(a)) : list,
    cites,
    index,
  };
}

export type Readiness = {
  state: "ready" | "readings" | "strength" | "both";
  missing: number;
  have: number;
  target: number;
};

/** Journal readiness with the same review criteria the project's Yayımla tab uses. */
export function readiness(
  science: boolean | undefined,
  p: Pick<Project, "q" | "data">,
  j: number,
): Readiness {
  const r = reviewCriteria(science, { ...p, revised: false }, j);
  const state =
    r.missing > 0
      ? r.weak
        ? "both"
        : "readings"
      : r.weak
        ? "strength"
        : "ready";
  return { state, missing: r.missing, have: p.data.length, target: r.target };
}

/** Short form of an institute name: the abbreviation in brackets when there is one. */
export const shortLab = (name: string) =>
  /\(([^)]+)\)\s*$/.exec(name)?.[1] ?? name;

/** Year of a fictional news item, from its code (PHY_DISC_1905_002 → 1905). */
export const newsYear = (id: string) => Number(id.split("_")[2]);

/**
 * Greedy row packing for timeline tags: each item goes to the first row
 * where it does not overlap the previous tag. Positions and widths share a unit.
 */
export function packRows(
  items: readonly { x: number; w: number }[],
  gap = 0,
): number[] {
  const ends: number[] = [];
  return items.map(({ x, w }) => {
    let row = ends.findIndex((end) => end + gap <= x);
    if (row < 0) row = ends.length;
    ends[row] = x + w;
    return row;
  });
}
