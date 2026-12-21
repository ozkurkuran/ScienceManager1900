import { describe, expect, test } from "vitest";
import { burn, createWorld } from "../packages/engine";
import { b } from "../packages/content";
import { runwayAfter } from "../apps/web/src/game/runwayAfter";
import { runway } from "../apps/web/src/game/selectors";

describe("runwayAfter", () => {
  const lab = createWorld("1900").labs[0];
  const slot = b.salary.map((_, i) => i + 1).find((i) => !lab.staff.includes(i))!;
  test("a payment alone shortens the runway at today's burn", () => {
    expect(runwayAfter(lab, { cost: 100 })).toBe(runway(lab.cash - 100, burn(lab)));
  });
  test("a hire adds the salary to the weekly burn", () => {
    const cost = b.salary[slot - 1] * b.hireWeeks;
    const after = runwayAfter(lab, { cost, hire: slot });
    expect(after).toBe(runway(lab.cash - cost, burn({ ...lab, staff: [...lab.staff, slot] })));
    expect(after!).toBeLessThanOrEqual(runway(lab.cash - cost, burn(lab))!);
  });
  test("the lab itself is not changed", () => {
    const staff = [...lab.staff];
    runwayAfter(lab, { cost: 50, hire: slot });
    expect(lab.staff).toEqual(staff);
  });
});
