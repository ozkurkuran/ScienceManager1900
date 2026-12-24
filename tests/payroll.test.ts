import { expect, test } from "vitest";
import {
  careerDecision,
  createWorld,
  legalActions,
  projectView,
  restore,
  serialize,
  step,
  PAYROLL_FLOOR_WEEKS,
} from "../packages/engine";

const einstein = 190001;
function earlyHire(seed: string) {
  const w = createWorld(seed, 1, true, true, [0]);
  const recruit = legalActions(projectView(w, 0)).find(
    (c) => c.type === "recruit" && c.d === einstein,
  )!;
  step(w, recruit);
  return w;
}

test("a delegated career that hires in its first week no longer pays itself into bankruptcy", () => {
  const seeds = ["study-0", "study-1", "study-2", "study-3", "study-4"];
  const dead = () =>
    seeds.filter((seed) => {
      const w = earlyHire(seed);
      step(w, { type: "delegate", i: 1960, m: 1, x: 1 });
      return w.labs[0].dead;
    }).length;
  expect(dead()).toBeLessThanOrEqual(1);
  // Five careers of sixty years: slow while other work shares the machine.
}, 180000);

test("the payroll manager releases the costliest idle researcher only when cash runs short", () => {
  const w = earlyHire("study-0");
  const l = w.labs[0];
  // Grants and repairs come first; leave them out to test the payroll rule.
  const actions = legalActions(projectView(w, 0)).filter(
    (c) => !["grant", "revise", "repair", "resume"].includes(c.type),
  );
  expect(actions.some((c) => c.type === "dismiss" && c.i === 1)).toBe(true);
  const burn = 2000;
  const decide = (cash: number, payroll?: { runway: number; burn: number }) =>
    careerDecision({ ...l, cash }, 4, actions, [], 0.5, 1, 1, false, payroll);
  // Short of cash in the founding years, the floor applies.
  expect(decide(PAYROLL_FLOOR_WEEKS * burn - 1, { runway: 10, burn })).toEqual({
    type: "dismiss",
    i: 1,
  });
  // Founding-year losses with enough cash, or no payroll rule at all, keep the team.
  expect(decide(PAYROLL_FLOOR_WEEKS * burn + 1, { runway: 10, burn }).type).not.toBe(
    "dismiss",
  );
  expect(decide(PAYROLL_FLOOR_WEEKS * burn - 1).type).not.toBe("dismiss");
});

test("payroll decisions survive saving and replay", () => {
  const w = earlyHire("study-0");
  step(w, { type: "delegate", i: 1905, m: 1 });
  const copy = restore(serialize(w));
  expect(serialize(copy)).toBe(serialize(w));
  expect(copy.labs[0].staff).toEqual(w.labs[0].staff);
});
