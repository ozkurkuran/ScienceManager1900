import { b } from "../../../../packages/content";
import type { Paper } from "../../../../packages/contracts";

export const paperKey = (p: Paper) => p.a + "/" + p.q;

/** Use the whole visible library even when the table only shows our papers. */
export function citationIndex(papers: Paper[]) {
  const index = new Map<
    string,
    { paper: Paper; sources: Paper[]; citing: Paper[] }
  >();
  for (const paper of papers)
    index.set(paperKey(paper), { paper, sources: [], citing: [] });
  for (const row of index.values()) {
    for (const key of new Set(row.paper.refs)) {
      const source = index.get(key);
      if (!source) continue;
      row.sources.push(source.paper);
      source.citing.push(row.paper);
    }
  }
  return index;
}

export function failedRepeat(
  p: Paper,
  index: ReturnType<typeof citationIndex>,
) {
  return (
    p.p < b.pre &&
    !!index
      .get(paperKey(p))
      ?.sources.some(
        (source) =>
          source.a !== p.a &&
          source.q === p.q &&
          source.t < p.t &&
          source.p >= b.pre,
      )
  );
}
