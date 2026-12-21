import type { View } from "../../../../packages/engine";
import { currentRunway, newsByArrival, ownPapers } from "./selectors";
import type { News } from "../../../../packages/contracts";
export type Milestone =
  | { kind: "OlayNakit"; weeks: number }
  | { kind: "OlayKabul"; news: News; first: boolean }
  | { kind: "OlayRakip" | "OlayKarar"; news: News };
const decisions = new Set([
  "revision",
  "rejected",
  "prize",
  "expanded",
  "left",
  "era",
]);
export function milestones(before: View, after: View): Milestone[] {
  if (after.over || after.t < before.t || before.lab.id !== after.lab.id)
    return [];
  const results: Milestone[] = [];
  const a = currentRunway(before),
    b = currentRunway(after);
  if ((a === null || a >= 12) && b !== null && b < 12)
    results.push({ kind: "OlayNakit", weeks: b });
  const previous = new Set(before.lab.inbox.map((n) => n.id));
  const first = ownPapers(after).sort((x, y) => x.t - y.t)[0];
  for (const n of newsByArrival(after).reverse()) {
    if (previous.has(n.id) || n.arrival > after.t || n.arrival < before.t)
      continue;
    if (n.source !== after.lab.id) {
      if (
        n.kind === "published" &&
        after.lab.projects.some((p) => p.q === n.q) &&
        !ownPapers(after).some((p) => p.q === n.q && p.t <= n.t)
      )
        results.push({ kind: "OlayRakip", news: n });
    } else if (n.kind === "published")
      results.push({ kind: "OlayKabul", news: n, first: first?.q === n.q });
    else if (decisions.has(n.kind))
      results.push({ kind: "OlayKarar", news: n });
  }
  return results;
}
