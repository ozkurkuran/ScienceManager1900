import { describe, expect, test } from "vitest";
import type { Paper } from "../packages/contracts";
import {
  createWorld,
  legalActions,
  projectView,
  serialize,
  step,
  type View,
} from "../packages/engine";
import { paperHistory } from "../apps/web/src/game/paperHistory";

function baseView(): { w: ReturnType<typeof createWorld>; v: View } {
  const w = createWorld("ph-test", 1, true, true, [0]);
  step(w);
  return { w, v: projectView(w, 0) };
}

describe("paperHistory (Phase A · Evidence and reputation)", () => {
  test("same evidence across different journals keeps publication-day support unchanged", () => {
    const { v } = baseView();
    const sharedProps = {
      t: 20,
      a: 0,
      q: 0,
      p: 0.96,
      groups: 2,
      refs: [],
      verification: false,
      authors: [0],
    };
    const journal0: Paper = { ...sharedProps, j: 0 };
    const journal2: Paper = { ...sharedProps, j: 2 };
    const v0: View = { ...v, papers: [journal0] };
    const v2: View = { ...v, papers: [journal2] };

    const h0 = paperHistory(v0, journal0);
    const h2 = paperHistory(v2, journal2);

    expect(h0.publication.level).toBe(h2.publication.level);
    expect(h0.publication.groups).toBe(h2.publication.groups);
    expect(h0.publication.readings).toBe(h2.publication.readings);
    // Journal reputation points still reflect each journal's own rule.
    expect(h2.totals.labRep).toBeGreaterThan(h0.totals.labRep);
  });

  test("distinguishes highly cited untested paper from low-citation independently verified paper", () => {
    const { v } = baseView();
    // Paper A: 1 error group, 3 citations on other topics, 0 independent verifications.
    const paperA: Paper = {
      t: 15,
      a: 0,
      q: 0,
      j: 1,
      p: 0.85,
      groups: 1,
      refs: [],
      verification: false,
    };
    const citesA: Paper[] = [1, 2, 3].map((lab, idx) => ({
      t: 30 + idx * 5,
      a: lab,
      q: 1 + idx,
      j: 0,
      p: 0.9,
      groups: 2,
      refs: ["0/0"],
      verification: false,
    }));

    // Paper B: 1 error group at publication (week 15), 1 independent verification in year 2 (week 70).
    const paperB: Paper = {
      t: 15,
      a: 0,
      q: 5,
      j: 0,
      p: 0.85,
      groups: 1,
      refs: [],
      verification: false,
    };
    const verifierB: Paper = {
      t: 70,
      a: 1,
      q: 5,
      j: 1,
      p: 0.96,
      groups: 2,
      refs: ["0/5"],
      verification: true,
    };

    const view: View = {
      ...v,
      papers: [paperA, ...citesA, paperB, verifierB],
    };

    const hA = paperHistory(view, paperA);
    const hB = paperHistory(view, paperB);

    expect(hA.assessmentStatus).toBe("untested");
    expect(hA.totals.independentCitations).toBe(3);
    expect(hA.totals.independentVerifications).toBe(0);

    expect(hB.assessmentStatus).toBe("verified");
    expect(hB.totals.independentVerifications).toBe(1);
    // Publication-day evidence stays frozen at its original date & 1 group.
    expect(hB.publication.week).toBe(15);
    expect(hB.publication.groups).toBe(1);
    expect(hB.publication.level).toBe("preliminary");
    // Verification appears as a separate later date.
    expect(hB.subsequent[0].kind).toBe("independent_verification");
    expect(hB.subsequent[0].week).toBe(70);
  });

  test("reused data/software is never counted as an independent verification", () => {
    const { v } = baseView();
    const original: Paper = {
      t: 10,
      a: 0,
      q: 0,
      j: 0,
      p: 0.9,
      groups: 1,
      refs: [],
      verification: false,
    };
    const reusedFollowup: Paper = {
      t: 40,
      a: 1,
      q: 0,
      j: 1,
      p: 0.95,
      groups: 2,
      refs: ["0/0"],
      reused: ["0/0"],
      verification: true,
    };
    const h = paperHistory({ ...v, papers: [original, reusedFollowup] }, original);

    expect(h.assessmentStatus).toBe("untested");
    expect(h.totals.independentVerifications).toBe(0);
    expect(h.totals.reusedStudies).toBe(1);
    expect(h.subsequent[0].kind).toBe("reused_study");
  });

  test("unrecorded measurement counts stay null and non-rep verifications appear in history", () => {
    const { v } = baseView();
    const rivalPaper: Paper = {
      t: 12,
      a: 1,
      q: 2,
      j: 0,
      p: 0.9,
      groups: 2,
      refs: [],
      verification: false,
    };
    const unlinkedVerif: Paper = {
      t: 60,
      a: 2,
      q: 2,
      j: 1,
      p: 0.95,
      groups: 2,
      refs: [],
      verification: true,
    };
    const h = paperHistory(
      { ...v, papers: [rivalPaper, unlinkedVerif] },
      rivalPaper,
    );

    expect(h.publication.readings).toBeNull();
    expect(h.assessmentStatus).toBe("verified");
    expect(h.subsequent[0].kind).toBe("unlinked_verification");
    const zeroRep = h.reputationEvents.find(
      (ev) => ev.rule === "scientific_support_only",
    );
    expect(zeroRep).toBeDefined();
    expect(zeroRep?.labDelta).toBe(0);
  });

  test("computing paperHistory never mutates world state, cash, reputation, or RNG", () => {
    const { w, v } = baseView();
    const before = serialize(w);
    const sample: Paper = {
      t: 1,
      a: 0,
      q: 0,
      j: 0,
      p: 0.92,
      groups: 2,
      refs: [],
      verification: false,
    };
    for (let i = 0; i < 10; i++) {
      paperHistory({ ...v, papers: [sample] }, sample);
    }
    expect(serialize(w)).toBe(before);
    expect(legalActions(projectView(w, 0))).toEqual(legalActions(v));
  });
});
