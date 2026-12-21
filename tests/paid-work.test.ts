import { expect, test } from "vitest";
import { b, fields } from "../packages/content";
import {
  budgetPreview,
  burn,
  createWorld,
  legalActions,
  projectView,
  restore,
  serialize,
  step,
} from "../packages/engine";

test("each founding discipline gets its own paid work and the offer rotates", () => {
  const titles = fields.map((_, field) => {
    const world = createWorld("1900", 1, true, true, [field]);
    const command = { type: "paidWork", i: 0 };
    step(world, command);
    const first = world.labs[0].paidWork!.title;
    step(world);
    expect(() => step(world, command)).toThrow("Invalid action");
    for (let week = 1; week < 4; week++) step(world);
    step(world, command);
    expect(world.labs[0].paidWork!.title).not.toBe(first);
    return first;
  });
  expect(new Set(titles).size).toBe(fields.length);
  expect(() => step(createWorld(), { type: "paidWork", i: 0 })).toThrow();
});

test("paid assignments reserve the researcher and settle once after a save and reload", () => {
  const world = createWorld("1900", 1, true, true, [0]);
  const actions = () => legalActions(projectView(world, 0));
  const research = actions().find((c) => c.type === "open")!;
  step(world, { type: "hire", i: 1 });
  step(world, { ...research, i: 0 });
  expect(actions()).not.toContainEqual({ type: "paidWork", i: 0 });
  const cash = world.labs[0].cash;
  step(world, { type: "paidWork", i: 1 });
  expect(world.labs[0].cash).toBe(cash);
  expect(actions()).not.toContainEqual({ type: "dismiss", i: 1 });
  expect(actions()).not.toContainEqual({ type: "assign", q: research.q, i: 1 });
  expect(() => step(world, { type: "paidWork", i: 1 })).toThrow();

  const resumed = restore(serialize(world));
  expect(resumed.labs[0].paidWork).toEqual(world.labs[0].paidWork);
  step(resumed);
  const lab = resumed.labs[0];
  expect(lab.paidWork).toBeUndefined();
  expect(lab.ledger).toContainEqual([1, "paidWork", Math.round(b.salary[0] / 2)]);
  expect(legalActions(projectView(resumed, 0))).toContainEqual({
    type: "assign", q: research.q, i: 1,
  });
  step(resumed);
  expect(lab.ledger.filter(([, kind]) => kind === "paidWork")).toHaveLength(1);
});

test("committed income appears in the forecast and can cover the week's expenses", () => {
  const world = createWorld("1900", 1, true, true, [4]);
  const lab = world.labs[0];
  const research = legalActions(projectView(world, 0)).find((c) => c.type === "open")!;
  step(world, { type: "paidWork", i: 0 });
  expect(() => step(world, research)).toThrow();
  expect(() => step(world, { ...research, i: 0 })).toThrow();
  lab.cash = burn(lab) - 1;
  const [next] = budgetPreview(projectView(world, 0), 1);
  step(world);
  expect(lab.dead).toBe(false);
  expect(lab.cash).toBe(next.cash);
});
