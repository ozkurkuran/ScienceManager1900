import { expect, test } from "vitest";
import { b } from "../packages/content";
import type { World } from "../packages/contracts";
import {
  createWorld,
  grantRetryWeeks,
  restore,
  serialize,
  step,
} from "../packages/engine";

/** Applies for the basic grant in fresh careers until one ends with `approved`. */
function apply(approved: boolean, prepare?: (w: World) => void) {
  for (let n = 0; n < 200; n++) {
    const w = createWorld("retry" + n, 1, true, true, [0]);
    prepare?.(w);
    // The first request of a career is always approved; spend it first.
    step(w, { type: "grant", i: 0 });
    while (w.labs[0].grants[0] > w.t) step(w);
    const t = w.t;
    step(w, { type: "grant", i: 0 });
    const amount = w.labs[0].applications!.at(-1)![2];
    if (!!amount === approved) return { w, wait: w.labs[0].grants[0] - t };
  }
  throw Error("no matching career");
}

test("a refused grant reopens after the short wait", () => {
  const { w, wait } = apply(false);
  expect(wait).toBe(grantRetryWeeks);
  expect(restore(serialize(w))).toEqual(w);
});

test("an approved grant keeps the full interval", () => {
  expect(apply(true).wait).toBe(b.cooldown[0]);
});

test("commands saved before the retry rule keep the full interval", () => {
  const { w, wait } = apply(false, (world) => {
    world.grantRetryStart = 20000;
  });
  expect(wait).toBe(b.cooldown[0]);

  const old = JSON.parse(serialize(w));
  delete old.grantRetryStart;
  const upgraded = restore(JSON.stringify(old));
  expect(upgraded.grantRetryStart).toBe(upgraded.log.length);
  expect(upgraded.labs[0].grants).toEqual(w.labs[0].grants);
  step(upgraded);
  expect(restore(serialize(upgraded))).toEqual(upgraded);
});
