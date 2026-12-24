import { expect, test } from "vitest";
import {
  bondState,
  createWorld,
  LEGACY,
  RESCUE_LEAN,
  setLegacy,
  setScenario,
  step,
  studentFee,
} from "../packages/engine";
import { challengeOf, HORIZON, isoWeek, isScorable } from "../apps/web/src/features/returning/challenge";

const career = (seed: string) => createWorld(seed, 1, true, true, [0]);

test("people who leave in a rescue are not treated as dismissed by the player", () => {
  const w = career("rescue");
  const l = w.labs[0];
  for (const i of [1, 2, 3, 4, 5]) step(w, { type: "hire", i });
  while (!l.features?.rescue?.open && !l.dead) step(w);
  const before = l.staff.length;
  step(w, { type: "rescue", i: RESCUE_LEAN, n: 1 });
  step(w);
  const gone = Object.values(bondState(l)!.people).filter((r) => r.left !== undefined);
  expect(l.staff.length).toBeLessThan(before);
  expect(gone.length).toBe(before - l.staff.length);
  for (const r of gone) expect(r.how).toBe("cutback");
});

test("the trained student applies for a post that is still open", () => {
  const plain = career("legacy"),
    w = career("legacy");
  for (const x of [plain, w]) setScenario(x, "university");
  setLegacy(w, { kind: "student", lab: "Eski Kurum", year: 1937 });
  const skills = (x: typeof w) => x.labs[0].institute.people.map((p) => p.skill);
  const gained = skills(w).map((skill, i) => skill - skills(plain)[i]);
  expect(w.labs[0].staff).toEqual([0, 1, 2]);
  expect(gained.filter(Boolean)).toEqual([LEGACY.student]);
  expect(gained[3]).toBe(LEGACY.student);
  expect(w.labs[0].cash - plain.labs[0].cash).toBe(studentFee);
});

test("only the last week of a recent challenge sets a score", () => {
  const now = Date.UTC(2026, 11, 24);
  const id = isoWeek(now);
  const at = (t: number, over = false) => ({ t, over });
  expect(isScorable(id, at(HORIZON), now)).toBe(true);
  expect(isScorable(id, at(100, true), now)).toBe(true);
  expect(isScorable(id, at(100), now)).toBe(false);
  // Played further: reputation and evidence belong to a later career.
  expect(isScorable(id, at(HORIZON + 1), now)).toBe(false);
  expect(isScorable(id, at(HORIZON + 500, true), now)).toBe(false);
  // Begun last week and finished this week still counts; an old save does not.
  expect(isScorable("2026-W51", at(HORIZON), now)).toBe(true);
  expect(isScorable("2026-W40", at(HORIZON), now)).toBe(false);
  expect(challengeOf(id)).not.toBeNull();
});
