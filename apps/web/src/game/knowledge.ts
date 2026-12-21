// Knowledge record status per question, derived from public papers only
// (brief: public / disputed / verified / refuted). Each lab counts with its
// latest paper on the question, so a lab that changed its mind counts once.
import { b } from "../../../../packages/content";
import type { Paper } from "../../../../packages/contracts";
import type { View } from "../../../../packages/engine";

export type KnowledgeStatus = "verified" | "disputed" | "refuted" | "negative" | "public";

import { CONTRADICT_BELOW } from "./selectors";

export const supports = (p: Pick<Paper, "p">) => p.p >= b.pre;
/** Same threshold as the evidence ladder's "contradicts hypothesis". */
export const contradicts = (p: Pick<Paper, "p">) => p.p < CONTRADICT_BELOW;

export function knowledgeStatus(v: View, q: number): KnowledgeStatus | null {
  const papers = v.papers.filter((p) => p.q === q);
  if (!papers.length) return null;
  const latest = new Map<number, Paper>();
  for (const p of papers) {
    const prior = latest.get(p.a);
    if (!prior || p.t >= prior.t) latest.set(p.a, p);
  }
  const last = [...latest.values()];
  const support = last.filter(supports).length;
  const against = last.filter(contradicts).length;
  if (support && against >= 2 && against > support) return "refuted";
  if (support && against) return "disputed";
  if (!support && against) return "negative";
  if (papers.some((p) => p.verification)) return "verified";
  return "public";
}
