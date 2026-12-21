import { expect, test } from "vitest";
import {
  firstWeekOf,
  newsYear,
  packRows,
  paperFeed,
  readiness,
  shortLab,
  topicDossier,
  topicPriority,
  topicReading,
  yearOfWeek,
} from "../apps/web/src/ui/grafik/literature/model";
import { reviewCriteria } from "../packages/engine";
import type { Paper } from "../packages/contracts";
import type { View } from "../packages/engine";

const SELF = 0;
const paper = (a: number, t: number, p: number, q = 7, refs: string[] = []): Paper => ({
  a, t, p, q, j: 1, groups: 2, refs, verification: false,
});
const view = (papers: Paper[], watching: Record<number, string[]> = {}) =>
  ({ papers, lab: { id: SELF, watching } }) as unknown as View;

test("priority is the earliest known paper and ties go to the player", () => {
  expect(topicPriority([], 7, SELF)).toEqual({ kind: "none" });
  expect(topicPriority([paper(2, 30, 0.9), paper(SELF, 40, 0.9)], 7, SELF)).toEqual({ kind: "other", week: 30, holder: 2 });
  expect(topicPriority([paper(SELF, 10, 0.9), paper(2, 30, 0.9)], 7, SELF)).toEqual({ kind: "own", week: 10 });
  expect(topicPriority([paper(2, 10, 0.9), paper(SELF, 10, 0.9)], 7, SELF)).toEqual({ kind: "own", week: 10 });
  // Papers on other questions never count.
  expect(topicPriority([paper(2, 1, 0.9, 3)], 7, SELF)).toEqual({ kind: "none" });
});

test("dossier splits own and world papers and counts unseen ones", () => {
  const v = view([paper(2, 30, 0.05), paper(SELF, 41, 0.04), paper(1, 50, 0.9, 3)], { 7: ["2/7"] });
  const d = topicDossier(v, 7);
  expect(d.own.map((p) => p.t)).toEqual([41]);
  expect(d.world.map((p) => p.t)).toEqual([30]);
  expect(d.unseen.map((p) => p.a)).toEqual([SELF]);
  expect(d.priority).toEqual({ kind: "other", week: 30, holder: 2 });
});

test("plain reading says who came first, by how much, and whether results agree", () => {
  const read = (papers: Paper[]) => topicReading(topicDossier(view(papers), 7));
  expect(read([])).toEqual({ kind: "none" });
  expect(read([paper(SELF, 9, 0.99)])).toEqual({ kind: "ownOnly" });
  expect(read([paper(2, 9, 0.99)])).toEqual({ kind: "worldOnly", lab: 2 });
  expect(read([paper(2, 30, 0.05), paper(SELF, 36, 0.04)])).toEqual({ kind: "behind", lab: 2, weeks: 6, agree: true });
  expect(read([paper(SELF, 10, 0.99), paper(2, 14, 0.02)])).toEqual({ kind: "ahead", lab: 2, weeks: 4, agree: false });
  // An undecided result neither agrees nor disagrees.
  expect(read([paper(SELF, 10, 0.5), paper(2, 14, 0.99)])).toMatchObject({ agree: null });
});

test("feed filters, counts and most-cited order", () => {
  const papers = [
    paper(2, 10, 0.99, 7),
    paper(SELF, 20, 0.02, 7, ["2/7"]),
    paper(3, 30, 0.5, 4, ["2/7"]),
  ];
  const all = paperFeed(papers, SELF, "all", false);
  expect(all.counts).toEqual({ all: 3, mine: 1, rivals: 2, failed: 1 });
  expect(all.list.map((p) => p.t)).toEqual([30, 20, 10]);
  expect(paperFeed(papers, SELF, "failed", false).list.map((p) => p.a)).toEqual([SELF]);
  expect(paperFeed(papers, SELF, "all", true).list[0].a).toBe(2);
  expect(all.cites(papers[0])).toBe(2);
});

test("journal readiness uses the Publish tab's review criteria", () => {
  const data = (n: number) => Array.from({ length: n }, (_, i) => ({ t: i, g: "a", v: 1 })) as never;
  for (const n of [0, 2, 3, 6])
    for (const j of [0, 1, 2]) {
      const p = { q: 0, data: data(n) };
      const r = readiness(false, p, j);
      const c = reviewCriteria(false, { ...p, revised: false }, j);
      expect(r.missing).toBe(c.missing);
      expect(r.target).toBe(c.target);
      expect(r.state === "ready").toBe(c.missing === 0 && !c.weak);
      if (c.missing && c.weak) expect(r.state).toBe("both");
    }
});

test("calendar helpers, news years, short names and row packing", () => {
  expect(firstWeekOf(1900)).toBe(0);
  expect(yearOfWeek(firstWeekOf(1901))).toBe(1901);
  expect(yearOfWeek(firstWeekOf(1901) - 1)).toBe(1900);
  expect(newsYear("PHY_DISC_1905_002")).toBe(1905);
  expect(shortLab("National Physical Laboratory (NPL)")).toBe("NPL");
  expect(shortLab("Meridyen")).toBe("Meridyen");
  expect(packRows([{ x: 0, w: 5 }, { x: 2, w: 5 }, { x: 6, w: 2 }, { x: 6, w: 2 }])).toEqual([0, 1, 0, 2]);
});
