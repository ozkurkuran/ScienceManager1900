import { describe, expect, test } from "vitest";
import type { Paper } from "../packages/contracts";
import {
  createWorld,
  legalActions,
  projectView,
  serialize,
  step,
  yearEnd,
  type View,
} from "../packages/engine";
import { adviseGroup, type GroupPolicy } from "../apps/web/src/game/delegationAdvice";
import { genealogy } from "../apps/web/src/game/genealogy";
import { longTermImpact } from "../apps/web/src/game/paperHistory";

describe("Phase E · Multi-generation genealogy, extra policies & long-term impact", () => {
  test("all six advisory policies produce valid non-mutating recommendations", () => {
    const w = createWorld("pe-pol", 1, true, true, [0]);
    step(w);
    const v = projectView(w, 0);
    const acts = legalActions(v);
    const before = serialize(w);

    const policies: GroupPolicy[] = [
      "verification",
      "fast_publish",
      "pioneer",
      "theoretical",
      "applied",
      "austerity",
    ];
    for (const pol of policies) {
      const res = adviseGroup(v, acts, 0, pol);
      expect(res.mode).toBe("advisory");
      expect(res.policy).toBe(pol);
      expect(res.rationale.length).toBeGreaterThan(0);
    }

    // Pioneer picks a novel topic; austerity picks lowest cost; applied picks active call when present.
    expect(adviseGroup(v, acts, 0, "pioneer").kind).toBe("open_pioneer_topic");
    expect(adviseGroup(v, acts, 0, "austerity").kind).toBe("open_austerity_topic");
    expect(serialize(w)).toBe(before);
  });

  test("multi-generation genealogy computes generation depth and links retained graduate who becomes adviser", () => {
    const w = createWorld("pe-gen", 1, true, true, [0]);
    // Graduate #S1 (retained, becomes Scientist.id 1) later advises #S2 (2nd generation),
    // and #S2 (becomes Scientist.id 2) advises #S3 (3rd generation).
    w.labs[0].council = {
      seats: 3,
      students: [
        { id: 1, mentor: 0, scientistId: 1, started: 0, due: 26, placedAt: 26, dest: 0 },
        { id: 2, mentor: 1, scientistId: 2, started: 30, due: 56, placedAt: 56, dest: 0 },
        { id: 3, mentor: 2, started: 60, due: 86 },
      ],
    };
    const g = genealogy(projectView(w, 0));
    expect(g.maxGeneration).toBe(3);
    expect(g.entries.map((e) => e.generation)).toEqual([1, 2, 3]);
    expect(g.entries[1].parentStudentId).toBe(1);
    expect(g.entries[2].parentStudentId).toBe(2);
  });

  test("longTermImpact separates independent citations, verifications, self-citations and data reuse by year", () => {
    const w = createWorld("pe-lti", 1, true, true, [0]);
    const y1901 = yearEnd(1900) + 10;
    const y1903 = yearEnd(1902) + 10;
    const own1900: Paper = {
      t: 10,
      a: 0,
      q: 0,
      j: 0,
      p: 0.92,
      groups: 1,
      refs: [],
      verification: false,
    };
    const selfCite1901: Paper = {
      t: y1901,
      a: 0,
      q: 1,
      j: 0,
      p: 0.9,
      groups: 2,
      refs: ["0/0"],
      verification: false,
    };
    const reused1901: Paper = {
      t: y1901 + 2,
      a: 1,
      q: 0,
      j: 0,
      p: 0.95,
      groups: 2,
      refs: ["0/0"],
      reused: ["0/0"],
      verification: true,
    };
    const indVerif1903: Paper = {
      t: y1903,
      a: 2,
      q: 0,
      j: 1,
      p: 0.96,
      groups: 2,
      refs: ["0/0"],
      verification: true,
    };
    const v: View = {
      ...projectView(w, 0),
      papers: [own1900, selfCite1901, reused1901, indVerif1903],
    };

    const impact = longTermImpact(v);
    const row1901 = impact.byYear.find((r) => r.year === 1901)!;
    const row1903 = impact.byYear.find((r) => r.year === 1903)!;
    expect(row1901.selfCitations).toBe(1);
    expect(row1901.reusedStudies).toBe(1);
    expect(row1901.independentVerifications).toBe(0);
    expect(row1903.independentVerifications).toBe(1);
    expect(row1903.independentCitations).toBe(1);

    expect(impact.delayedPapers).toHaveLength(1);
    expect(impact.delayedPapers[0].spanYears).toBe(3);
  });
});
