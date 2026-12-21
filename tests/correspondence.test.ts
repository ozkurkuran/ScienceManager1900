import { describe, expect, test } from "vitest";
import type { Paper } from "../packages/contracts";
import {
  correspondenceAction,
  correspondenceValid,
  createWorld,
  JOINT_PROPOSAL_COST,
  projectView,
  scientificCorrespondences,
  step,
  type View,
} from "../packages/engine";

function disputedView(): { w: ReturnType<typeof createWorld>; v: View } {
  const w = createWorld("corr-test", 1, true, true, [0]);
  step(w);
  const own: Paper = {
    t: 1,
    a: 0,
    q: 0,
    j: 0,
    p: 0.92,
    groups: 1,
    refs: [],
    verification: false,
  };
  const rival: Paper = {
    t: 1,
    a: 1,
    q: 0,
    j: 0,
    p: 0.05,
    groups: 2,
    refs: [],
    verification: false,
    openAccess: true,
  };
  w.papers.push(own, rival);
  return { w, v: projectView(w, 0) };
}

describe("correspondence (Phase C · Scientific decisions)", () => {
  test("creates at most one correspondence per paper pair and ignores reused-data pairs", () => {
    const { w, v } = disputedView();
    const list = scientificCorrespondences(v);
    expect(list).toHaveLength(1);
    expect(list[0].record.id).toBe("0/0|1/0");

    // Reused data never triggers an independent dispute.
    w.papers[1].reused = ["0/0"];
    expect(scientificCorrespondences(projectView(w, 0))).toHaveLength(0);
  });

  test("broken device on response week disables reexamine without deducting cash", () => {
    const { w } = disputedView();
    for (const z of w.labs[0].devices) z.broken = true;
    const v = projectView(w, 0);
    const item = scientificCorrespondences(v)[0];
    const reexamine = item.options.find((o) => o.choice === "reexamine")!;
    expect(reexamine.available).toBe(false);
    expect(reexamine.cost).toBe(0);
    expect(reexamine.blockedReason).toBeDefined();

    const cashBefore = w.labs[0].cash;
    expect(
      correspondenceValid(v, { type: "correspond", q: 0, i: 1, m: 2 }),
    ).toBe(false);
    expect(w.labs[0].cash).toBe(cashBefore);
  });

  test("accepts responses through end of dueWeek and expires strictly after dueWeek", () => {
    const { w } = disputedView();
    const item = scientificCorrespondences(projectView(w, 0))[0];
    const due = item.record.dueWeek;

    // On the exact final day (`t === dueWeek`): NOT expired, response still accepted.
    const onFinalDay: View = { ...projectView(w, 0), t: due };
    const finalItem = scientificCorrespondences(onFinalDay)[0];
    expect(finalItem.expired).toBe(false);
    expect(
      correspondenceValid(onFinalDay, { type: "correspond", q: 0, i: 1, m: 3 }),
    ).toBe(true);

    // Strictly after dueWeek (`t === dueWeek + 1`): expired, response rejected.
    const afterDue: View = { ...projectView(w, 0), t: due + 1 };
    const expiredItem = scientificCorrespondences(afterDue)[0];
    expect(expiredItem.expired).toBe(true);
    expect(
      correspondenceValid(afterDue, { type: "correspond", q: 0, i: 1, m: 3 }),
    ).toBe(false);
  });

  test("records decision once without double-execution and updates outcome when new independent paper arrives", () => {
    const { w } = disputedView();
    const cashBefore = w.labs[0].cash;
    const v = projectView(w, 0);
    const cmd = { type: "correspond", q: 0, i: 1, m: 1 }; // propose_joint
    expect(correspondenceValid(v, cmd)).toBe(true);

    correspondenceAction(v, w.labs[0], cmd, (_k, n) => {
      w.labs[0].cash += n;
    });
    expect(w.labs[0].cash).toBe(cashBefore - JOINT_PROPOSAL_COST);
    expect(w.labs[0].correspondence).toHaveLength(1);
    expect(w.labs[0].correspondence![0].decision?.choice).toBe("propose_joint");

    // Second invocation is rejected and never deducts cash again.
    const vAfter = projectView(w, 0);
    expect(correspondenceValid(vAfter, cmd)).toBe(false);

    // Later independent verification resolves the dispute while preserving the original decision.
    w.papers.push({
      t: 25,
      a: 2,
      q: 0,
      j: 1,
      p: 0.96,
      groups: 2,
      refs: ["0/0"],
      verification: true,
      openAccess: true,
    });
    const resolved = scientificCorrespondences(projectView(w, 0))[0];
    expect(resolved.outcome).toBe("resolved");
    expect(resolved.resolutionPaperKey).toBe("2/0");
    expect(resolved.record.decision?.choice).toBe("propose_joint");
  });
});
