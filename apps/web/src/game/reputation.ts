// Reputation broken into four parts (design: Kariyer). Everything is derived
// from the player's projection: own records and rivals' public papers only.
// Levels are qualitative and relative to rivals, never exact scores.
import { demo } from "../../../../packages/content";
import type { View } from "../../../../packages/engine";
import { citations, currentRunway } from "./selectors";

export type Level = "strong" | "even" | "weak";
export type ReputationPart = {
  key: "productivity" | "recognition" | "impact" | "finance";
  own: number;
  /** Average over rival institutes, from public papers; absent for finance. */
  rivals?: number;
  level: Level;
};

/** Weeks of runway counted as comfortable or tight for the finance part. */
const COMFORTABLE_WEEKS = 52;
const TIGHT_WEEKS = 13;

const compare = (own: number, rivals: number): Level =>
  own > rivals * 1.25 + 0.5 ? "strong" : own < rivals * 0.75 - 0.5 ? "weak" : "even";

export function reputationParts(v: View): ReputationPart[] {
  const rivalIds = demo.labs.map((_, i) => i).filter((i) => i !== v.lab.id);
  const papersOf = (a: number) => v.papers.filter((p) => p.a === a);
  const prizes = v.lab.institute.prizes;
  const recognition = (a: number) =>
    papersOf(a).filter((p) => p.priority || p.verification).length +
    prizes.filter((p) => p.lab === a).length;
  const impact = (a: number) =>
    papersOf(a).reduce((s, p) => s + citations(v, a, p.q), 0);
  const average = (f: (a: number) => number) =>
    rivalIds.length ? rivalIds.reduce((s, a) => s + f(a), 0) / rivalIds.length : 0;
  const part = (
    key: ReputationPart["key"],
    f: (a: number) => number,
  ): ReputationPart => {
    const own = f(v.lab.id),
      rivals = average(f);
    return { key, own, rivals, level: compare(own, rivals) };
  };
  const weeks = currentRunway(v);
  return [
    part("productivity", (a) => papersOf(a).length),
    part("recognition", recognition),
    part("impact", impact),
    {
      key: "finance",
      own: weeks ?? Infinity,
      level:
        weeks === null || weeks >= COMFORTABLE_WEEKS
          ? "strong"
          : weeks >= TIGHT_WEEKS
            ? "even"
            : "weak",
    },
  ];
}
