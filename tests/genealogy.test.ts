import { describe, expect, test } from "vitest";
import {
  createWorld,
  member,
  projectView,
  restore,
  serialize,
  step,
  type View,
} from "../packages/engine";
import { genealogy, isValidMentorship } from "../apps/web/src/game/genealogy";

describe("genealogy (Phase B · Scientific genealogy, first generation)", () => {
  test("assigns immutable student IDs, keeps start/expected/actual dates separate, and survives save/restore", () => {
    const w = createWorld("gen-1", 1, true, true, [0]);
    // Give enough cash to open a second seat and enroll two students.
    w.labs[0].cash = 50000;
    const wReplay = createWorld("gen-replay", 1, true, true, [0]);

    // Enroll student 1 on week 0 with founder (slot 0) as adviser.
    step(wReplay, { type: "student", i: 0 });
    const s1 = wReplay.labs[0].council!.students![0];
    expect(s1.id).toBe(1);
    expect(s1.started).toBe(0);
    expect(s1.due).toBe(26);
    expect(s1.placedAt).toBeUndefined();
    expect(s1.dest).toBeUndefined();

    // During training: status is in_training, expectedEndWeek is 26, placedWeek is null.
    const gMid = genealogy(projectView(wReplay, 0));
    expect(gMid.entries[0].tag).toBe("S1");
    expect(gMid.entries[0].status).toBe("in_training");
    expect(gMid.entries[0].startedWeek).toBe(0);
    expect(gMid.entries[0].expectedEndWeek).toBe(26);
    expect(gMid.entries[0].placedWeek).toBeNull();

    // Advance to week 28 (2 weeks AFTER expected due): awaiting_decision, placedWeek still null!
    while (wReplay.t < 28) step(wReplay);
    const gWait = genealogy(projectView(wReplay, 0));
    expect(gWait.entries[0].status).toBe("awaiting_decision");
    expect(gWait.entries[0].placedWeek).toBeNull();
    expect(gWait.entries[0].destination).toBeNull();

    // Retain at week 28: actual placement week (28) is distinct from expected completion (26).
    const staffBefore = wReplay.labs[0].staff.length;
    step(wReplay, { type: "retain", i: 0 });
    const gDone = genealogy(projectView(wReplay, 0));
    expect(gDone.entries[0].status).toBe("retained");
    expect(gDone.entries[0].destination).toBe(0);
    expect(gDone.entries[0].placedWeek).toBe(28);
    expect(gDone.entries[0].expectedEndWeek).toBe(26);
    // Retaining a graduate does NOT automatically add a salaried staff slot.
    expect(wReplay.labs[0].staff.length).toBe(staffBefore);

    // Save and restore: IDs and dates survive intact.
    const restored = restore(serialize(wReplay));
    expect(genealogy(projectView(restored, 0))).toEqual(gDone);
    expect(w.labs[0].cash).toBe(50000);
  });

  test("preserves adviser identity after staff slot reuse and never attributes rival papers to placed graduates", () => {
    const w = createWorld("gen-reuse", 1, true, true, [0]);
    const founderId = member(w.labs[0].institute, 0).id;
    // Two graduates with the same adviser: one retained (dest 0), one placed at rival 1 (dest 1).
    w.labs[0].council = {
      seats: 2,
      students: [
        { id: 1, mentor: founderId, started: 0, due: 26, placedAt: 26, dest: 0 },
        { id: 2, mentor: founderId, started: 4, due: 30, placedAt: 32, dest: 1 },
      ],
    };
    // Simulate generation succession: slot 0 is reused by a new generation's founder (id 7).
    const successor = { ...w.labs[0].institute.people[0], id: 7 };
    w.labs[0].institute.people.push(successor);
    w.labs[0].institute.generation = 1;
    // Rival 1 publishes a paper: must NOT be attributed to graduate #S2.
    const v: View = {
      ...projectView(w, 0),
      papers: [
        {
          t: 40,
          a: 1,
          q: 0,
          j: 0,
          p: 0.95,
          groups: 2,
          refs: [],
          verification: false,
        },
      ],
    };

    const g = genealogy(v);
    expect(g.entries).toHaveLength(2);
    expect(g.entries[0].tag).toBe("S1");
    expect(g.entries[0].status).toBe("retained");
    expect(g.entries[0].mentorId).toBe(founderId);
    expect(g.entries[0].mentorActive).toBe(false);

    expect(g.entries[1].tag).toBe("S2");
    expect(g.entries[1].status).toBe("placed");
    expect(g.entries[1].destination).toBe(1);
    expect(g.entries[1].mentorId).toBe(founderId);
    expect(g.entries[1].authoredPapers).toEqual([]);
  });

  test("handles legacy student records without fabricating start or placement dates", () => {
    const w = createWorld("gen-legacy", 1, true, true, [0]);
    w.labs[0].council = {
      students: [{ mentor: 0, due: 26, dest: 2 }],
    };
    const g = genealogy(projectView(w, 0));
    expect(g.entries[0].id).toBe(1);
    expect(g.entries[0].startedWeek).toBeNull();
    expect(g.entries[0].placedWeek).toBeNull();
    expect(g.entries[0].expectedEndWeek).toBe(26);
    expect(g.entries[0].destination).toBe(2);
  });

  test("rejects self-mentorship and mentorship cycles", () => {
    const links = [
      { studentId: 2, mentorId: 1 },
      { studentId: 3, mentorId: 2 },
    ];
    expect(isValidMentorship(links, 1, 1)).toBe(false);
    expect(isValidMentorship(links, 1, 3)).toBe(false);
    expect(isValidMentorship(links, 4, 3)).toBe(true);
  });
});
