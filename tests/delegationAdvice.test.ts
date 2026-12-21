import { describe, expect, test } from "vitest";
import {
  createWorld,
  legalActions,
  projectView,
  serialize,
  step,
  type View,
} from "../packages/engine";
import { adviseGroup } from "../apps/web/src/game/delegationAdvice";

describe("delegationAdvice (Phase C · Advisory-only delegation)", () => {
  test("advisory-only mode produces zero world mutation and identical world state to disabled delegation", () => {
    const w1 = createWorld("adv-parity", 1, true, true, [0]);
    const w2 = createWorld("adv-parity", 1, true, true, [0]);

    for (let i = 0; i < 12; i++) {
      const v2 = projectView(w2, 0);
      const acts2 = legalActions(v2);
      adviseGroup(v2, acts2, 0, "verification");
      adviseGroup(v2, acts2, 0, "fast_publish");
      step(w1);
      step(w2);
    }

    expect(serialize(w2)).toBe(serialize(w1));
  });

  test("verification and fast_publish diverge meaningfully on a project with one error group ready for journal 0", () => {
    const w = createWorld("adv-diverge", 1, true, true, [0]);
    const open = legalActions(projectView(w, 0)).find((c) => c.type === "open")!;
    step(w, open);
    const p = w.labs[0].projects[0];
    // Give the project enough single-group readings to satisfy journal 0 minimum target.
    p.data = Array.from({ length: 6 }, (_, i) => ({
      g: "g0",
      y: 1.5,
      s: 0.3,
      t: i,
    }));

    const v = projectView(w, 0);
    const acts = legalActions(v);
    const fast = adviseGroup(v, acts, 0, "fast_publish");
    const verif = adviseGroup(v, acts, 0, "verification");

    expect(fast.kind).toBe("submit_journal");
    expect(fast.journal).toBe(0);
    expect(verif.kind).toBe("collect_independent_group");
    expect(verif.ruledOut.length).toBeGreaterThan(0);
  });

  test("explains the blocking constraint when cash is below the 12-week expense reserve", () => {
    const w = createWorld("adv-block", 1, true, true, [0]);
    w.labs[0].cash = 100;
    const v: View = projectView(w, 0);
    const acts = legalActions(v);
    const res = adviseGroup(v, acts, 0, "fast_publish");

    expect(res.kind).toBe("blocked");
    expect(res.constraint).toBeDefined();
  });
});
