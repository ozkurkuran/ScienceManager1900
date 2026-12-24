import type { View } from "../../../../../packages/engine";

export const cues = ["week", "submit", "accepted", "rejected", "letter", "prize", "warning"] as const;
export type Cue = (typeof cues)[number];

/** Loudest news first; time passing is heard only when nothing else happened. */
const RANK: readonly Cue[] = ["prize", "warning", "accepted", "rejected", "letter", "submit", "week"];
/** One step of the game never plays more than this, however long the step was. */
export const MAX_CUES = 2;

const OWN: Record<string, Cue> = {
  published: "accepted",
  prize: "prize",
  rejected: "rejected",
  revision: "rejected",
  broken: "warning",
  low: "warning",
  tight: "warning",
  bankrupt: "warning",
  letter: "letter",
  meeting: "letter",
  offer: "letter",
  contract: "letter",
  invitation: "letter",
  historic: "letter",
};

type Heard = Pick<View, "t" | "lab">;
/** What changed between two views of the same career, as at most two sounds. */
export function cuesBetween(before: Heard, after: Heard): Cue[] {
  if (after.t < before.t) return [];
  const known = new Set(before.lab.inbox.map((n) => n.id));
  const heard = new Set<Cue>();
  for (const n of after.lab.inbox)
    if (!known.has(n.id) && n.source === after.lab.id && Object.hasOwn(OWN, n.kind)) heard.add(OWN[n.kind]);
  const inReview = (v: Heard) => v.lab.projects.filter((p) => p.status === "review").map((p) => p.q);
  const reviewed = new Set(inReview(before));
  if (after.t === before.t && inReview(after).some((q) => !reviewed.has(q))) heard.add("submit");
  if (after.t > before.t && !heard.size) heard.add("week");
  return RANK.filter((cue) => heard.has(cue)).slice(0, MAX_CUES);
}

/** Minimum milliseconds between two sounds, and between two of the same kind. */
export const ANY_GAP = 180;
export const SAME_GAP: Record<Cue, number> = {
  week: 700,
  submit: 400,
  accepted: 1500,
  rejected: 1500,
  letter: 1500,
  prize: 4000,
  warning: 2500,
};
export type Played = { any: number; cue: Partial<Record<Cue, number>> };
export const SILENT: Played = { any: -Infinity, cue: {} };

/** The new record when `cue` may start at `now`; null when it comes too soon. */
export function admit(played: Played, cue: Cue, now: number): Played | null {
  if (now - played.any < ANY_GAP || now - (played.cue[cue] ?? -Infinity) < SAME_GAP[cue]) return null;
  return { any: now, cue: { ...played.cue, [cue]: now } };
}
