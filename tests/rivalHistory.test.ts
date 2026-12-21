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
import { rivalHistory } from "../apps/web/src/game/rivalHistory";

describe("rivalHistory (Phase B · Observable rival history & fog of war)", () => {
  test("unpublished player draft does not alter rival decisions on the same seed", () => {
    const w1 = createWorld("rival-fog", 1, true, true, [0]);
    const w2 = createWorld("rival-fog", 1, true, true, [0]);

    // In w2 only, the player saves a private unpublished draft on an available topic.
    const open = legalActions(projectView(w2, 0)).find((c) => c.type === "open");
    expect(open).toBeDefined();
    step(w2, { type: "draft", q: open!.q, d: open!.d, m: open!.m });

    // Advance both worlds 20 weeks without publishing anything.
    for (let i = 0; i < 20; i++) {
      step(w1);
      step(w2);
    }

    // All rival labs and all published papers must be 100% identical.
    expect(w2.labs.slice(1)).toEqual(w1.labs.slice(1));
    expect(w2.papers).toEqual(w1.papers);
  });

  test("separates direct citations/verifications from uncited subsequent papers on the same topic", () => {
    const w = createWorld("rival-sep", 1, true, true, [0]);
    step(w);
    const base = projectView(w, 0);

    const playerQ0: Paper = {
      t: 10,
      a: 0,
      q: 0,
      j: 0,
      p: 0.92,
      groups: 2,
      refs: [],
      verification: false,
    };
    const playerQ1: Paper = {
      t: 12,
      a: 0,
      q: 1,
      j: 0,
      p: 0.92,
      groups: 2,
      refs: [],
      verification: false,
    };
    // Rival 1 verifies playerQ0 WITH a direct citation.
    const rivalVerif: Paper = {
      t: 40,
      a: 1,
      q: 0,
      j: 1,
      p: 0.96,
      groups: 2,
      refs: ["0/0"],
      verification: true,
    };
    // Rival 1 publishes on q=1 AFTER playerQ1 WITHOUT citing playerQ1.
    const rivalUncitedSameTopic: Paper = {
      t: 45,
      a: 1,
      q: 1,
      j: 0,
      p: 0.88,
      groups: 2,
      refs: [],
      verification: false,
    };

    const view: View = {
      ...base,
      papers: [playerQ0, playerQ1, rivalVerif, rivalUncitedSameTopic],
    };

    const before = serialize(w);
    const h = rivalHistory(view, 1);
    expect(serialize(w)).toBe(before);

    expect(h.directCitationsOfPlayer).toHaveLength(1);
    expect(h.independentVerificationsOfPlayer).toHaveLength(1);
    expect(h.independentVerificationsOfPlayer[0].key).toBe("1/0");

    expect(h.subsequentSameTopicWithoutCitation).toHaveLength(1);
    expect(h.subsequentSameTopicWithoutCitation[0].key).toBe("1/1");
    expect(h.subsequentSameTopicWithoutCitation[0].relationToPlayer).toBe(
      "subsequent_same_topic",
    );

    // Arrival week reflects literature lag when paper is not open access.
    expect(h.traces[0].knownWeek).toBeGreaterThanOrEqual(h.traces[0].publishedWeek);
    expect(h.fieldShifts.length).toBeGreaterThan(0);
  });
});
