import type { Paper, Prize } from "../../../../../packages/contracts";
import { journalScore, yearEnd, type ChapterRecord, type View } from "../../../../../packages/engine";
import { goalText, mood, rivalOf, rivalWords } from "./model";

/** What the front page of a finished chapter reports; all of it happened in the career. */
export type Edition = {
  headline: { text: string; n: number; rival: string };
  papers: number;
  /** Highest-scoring paper of the period, if there is one. */
  best?: Paper;
  /** Scientist who signed most papers. */
  author?: { id: number; papers: number };
  hired: number;
  trained: number;
  prizes: Prize[];
  quote: string;
  result: 0 | 1 | 2;
  /** Look of the page: type and paper follow the period. */
  style: "old" | "deco" | "mid" | "late" | "web" | "leaf";
};

const STYLES = ["old", "old", "old", "deco", "deco", "mid", "mid", "late", "late", "web", "web", "web", "leaf", "leaf"] as const;

const PARTLY = "Hedefe yaklaştılar, kapı aralık kaldı|They came close, and the door stays ajar";
const RIVAL_WINS = "Dönemin öne çıkan adı {rival}|The name of the period is {rival}";
const QUIET = "Sessiz geçen yıllar, açık duran defter|Quiet years, an open notebook";

function headlineOf(r: ChapterRecord): string {
  if (r.level >= 2) return goalText(r.goal).headline;
  if (r.level === 1) return PARTLY;
  return r.duel[1] > r.duel[0] ? RIVAL_WINS : QUIET;
}

function busiest(papers: Paper[]): Edition["author"] {
  const signed = new Map<number, number>();
  for (const p of papers) for (const id of p.authors ?? []) signed.set(id, (signed.get(id) ?? 0) + 1);
  const [first] = [...signed].sort((a, z) => z[1] - a[1] || a[0] - z[0]);
  return first && { id: first[0], papers: first[1] };
}

export function editionOf(v: View, r: ChapterRecord): Edition {
  const inside = (t: number) => t > r.start && t <= r.end;
  const own = v.papers.filter((p) => p.a === v.lab.id && inside(p.t));
  const booked = (...kinds: string[]) =>
    v.lab.ledger.filter(([t, kind]) => inside(t) && kinds.includes(kind)).length;
  return {
    headline: { text: headlineOf(r), n: r.count, rival: rivalOf(r.rival, r.start).group },
    papers: r.papers[0],
    best: [...own].sort((a, z) => journalScore(z) - journalScore(a) || a.t - z.t)[0],
    author: busiest(own),
    hired: booked("hire"),
    trained: booked("train"),
    prizes: v.lab.institute.prizes.filter((p) => p.lab === v.lab.id && inside(yearEnd(p.year))),
    quote: rivalWords(r.rival, 2, r.duel[0], r.duel[1]),
    result: mood(r.duel[0], r.duel[1]),
    style: STYLES[r.i],
  };
}
