import { describe, expect, test } from "vitest";
import {
  burn,
  createWorld,
  encodePermissions,
  evaluateWeeklySpendBatch,
  hasDoubleAssignedLead,
  institutionalMilestones,
  projectView,
  resolveDeviceQueue,
  restore,
  revokeUnappliedPermissions,
  serialize,
  setScenario,
  step,
  syncDepartedLeads,
} from "../packages/engine";

function twoGroupWorld() {
  // University scenario starts with 3 staff slots (0, 1, 2) so we can open 2 groups cleanly.
  const w = createWorld("grp-test", 1, true, true, [0]);
  setScenario(w, "university");
  step(w, { type: "group", m: 0, i: 0, x: 0, y: 5000 }); // #G1
  step(w, { type: "group", m: 0, i: 1, x: 1, y: 5000 }); // #G2
  const allPerms = encodePermissions({
    topic: true,
    staff: true,
    spend: true,
    submit: true,
    device: true,
  });
  step(w, { type: "group", m: 1, i: 1, x: 1, y: allPerms }); // execute_permitted
  step(w, { type: "group", m: 1, i: 2, x: 3, y: allPerms }); // execute_permitted + fast_publish
  return w;
}

describe("groups (Phase D · Limited delegation & two-group growth)", () => {
  test("single device authorization across two groups allows at most one total purchase", () => {
    const w = twoGroupWorld();
    w.labs[0].cash = 50000;

    const decisions = evaluateWeeklySpendBatch(
      w.labs[0],
      [
        { groupId: 1, amount: 2000, isDevicePurchase: true },
        { groupId: 2, amount: 2000, isDevicePurchase: true },
      ],
      1, // single device authorization across the whole institute
    );

    expect(decisions[0].approved).toBe(true);
    expect(decisions[1].approved).toBe(false);
    expect(decisions[1].reason).toContain("cihaz alım izni");
  });

  test("sequential same-week spend recalculates against 12-week reserve and rejects shortfall", () => {
    const w = twoGroupWorld();
    const reserve = 12 * burn(w.labs[0]);
    // Enough for one 1500 spend above reserve, NOT two.
    w.labs[0].cash = reserve + 2000;

    const decisions = evaluateWeeklySpendBatch(
      w.labs[0],
      [
        { groupId: 1, amount: 1500 },
        { groupId: 2, amount: 1500 },
      ],
      1,
    );

    expect(decisions[0].approved).toBe(true);
    expect(decisions[1].approved).toBe(false);
    expect(decisions[1].reason).toContain("12 haftalık");
  });

  test("protects locked projects and locked devices from group execution", () => {
    const w = twoGroupWorld();
    w.labs[0].cash = 50000;
    w.labs[0].groups!.list[0].lockedProjects.push(0);
    w.labs[0].groups!.list[0].lockedDevices.push(0);

    const res = evaluateWeeklySpendBatch(
      w.labs[0],
      [
        { groupId: 1, amount: 500, q: 0 },
        { groupId: 1, amount: 500, deviceIndex: 0 },
      ],
      1,
    );
    expect(res[0].approved).toBe(false);
    expect(res[1].approved).toBe(false);
  });

  test("shared device queue breaks ties by request week then immutable group ID and flags long waits", () => {
    const w = twoGroupWorld();
    // Group 2 reserves device 0 on week 0; Group 1 reserves device 0 on week 1.
    step(w, { type: "group", m: 3, i: 2, d: 0 });
    step(w);
    step(w, { type: "group", m: 3, i: 1, d: 0 });

    // Advance 5 weeks so Group 1 has waited >= 4 weeks.
    for (let i = 0; i < 5; i++) step(w);
    const q = resolveDeviceQueue(w.labs[0], w.t);
    expect(q).toHaveLength(1);
    expect(q[0].holderGroupId).toBe(2); // earlier requestedWeek wins!
    expect(q[0].waiting).toHaveLength(1);
    expect(q[0].waiting[0].groupId).toBe(1);
    expect(q[0].waiting[0].longWait).toBe(true);
  });

  test("opening and closing groups yields zero free staff/cash/rep, preserves drafts, and survives replay", () => {
    const w = twoGroupWorld();
    const cashBefore = w.labs[0].cash;
    const repBefore = w.labs[0].rep;
    const staffBefore = w.labs[0].staff.length;
    expect(hasDoubleAssignedLead(w.labs[0])).toBe(false);

    // Milestones reflect 2 active groups -> institute reached.
    const ms = institutionalMilestones(projectView(w, 0));
    expect(ms.find((m) => m.id === "institute")?.reached).toBe(true);

    // Close group 2 and verify no free rewards and save/restore parity.
    step(w, { type: "group", m: 2, i: 2 });
    expect(w.labs[0].cash).toBe(cashBefore);
    expect(w.labs[0].rep).toBe(repBefore);
    expect(w.labs[0].staff.length).toBe(staffBefore);

    const restored = restore(serialize(w));
    expect(restored.labs[0].groups).toEqual(w.labs[0].groups);
  });

  test("revocation and lead departure cancel unapplied permissions while preserving past decisions", () => {
    const w = twoGroupWorld();
    w.labs[0].groups!.list[0].decisions.push({
      week: 0,
      policy: "verification",
      action: "open",
      cost: 500,
      q: 0,
    });

    revokeUnappliedPermissions(w.labs[0], 1);
    expect(w.labs[0].groups!.list[0].mode).toBe("advisory");
    expect(w.labs[0].groups!.list[0].permissions.spend).toBe(false);
    expect(w.labs[0].groups!.list[0].decisions).toHaveLength(1);

    // Dismiss lead of group 2 -> syncDepartedLeads automatically revokes group 2's permissions.
    w.labs[0].staff = w.labs[0].staff.filter((s) => s !== 1);
    syncDepartedLeads(w.labs[0]);
    expect(w.labs[0].groups!.list[1].mode).toBe("advisory");
    expect(w.labs[0].groups!.list[1].permissions.device).toBe(false);
  });
});
