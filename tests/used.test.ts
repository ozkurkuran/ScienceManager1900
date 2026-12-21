import { expect, test } from "vitest";
import {
  createWorld,
  deviceCost,
  grid,
  legalActions,
  projectView,
  resaleValue,
  restore,
  serialize,
  step,
  USED,
  usedOffers,
  usedPrice,
  yearAt,
} from "../packages/engine";
import type { World } from "../packages/contracts";

const career = (seed = "used-0") => createWorld(seed, 1, true, true, [0]);

/** Advances week by week until the player sees a second-hand offer. */
function withOffer(seed = "used-0", rich = true) {
  const w = career(seed);
  if (rich) w.labs[0].cash = 10_000_000;
  const affordable = () => projectView(w, 0).usedOffers.find((o) => o.price <= w.labs[0].cash);
  for (let n = 0; n < 400 && !affordable(); n++) step(w);
  const offer = affordable();
  if (!offer) throw Error("No affordable offer");
  return { w, offer };
}

test("offers follow the seed and the quarter only", () => {
  const a = career();
  const b = career();
  for (let n = 0; n < 30; n++) {
    expect(projectView(a, 0).usedOffers).toEqual(projectView(b, 0).usedOffers);
    step(a);
    step(b);
  }
  // Offers hold for the whole quarter.
  const l = a.labs[0];
  const start = 3 * USED.periodWeeks;
  for (let t = start; t < start + USED.periodWeeks; t++)
    expect(usedOffers(a.seed, l, t, true, [0])).toEqual(usedOffers(a.seed, l, start, true, [0]));
});

test("few offers, current models only, condition below new", () => {
  const w = career();
  const l = w.labs[0];
  let total = 0;
  for (let t = 0; t < 52 * 20; t += USED.periodWeeks) {
    const offers = usedOffers(w.seed, l, t, true, [0]);
    expect(offers.length).toBeLessThanOrEqual(USED.maxOffers);
    total += offers.length;
    for (const o of offers) {
      expect(o.condition).toBeGreaterThanOrEqual(USED.minCondition);
      expect(o.condition).toBeLessThanOrEqual(USED.maxCondition);
      expect(o.newPrice).toBe(deviceCost(o.model, l, yearAt(t)));
    }
  }
  expect(total).toBeGreaterThan(0);
});

test("used price sits between the best resale value and the new price", () => {
  for (const price of [2000, 9000, 24000, 95000, 400000])
    for (let c = USED.minCondition; c <= USED.maxCondition; c++) {
      const used = usedPrice(price, c);
      expect(used).toBeLessThan(price);
      // Resale at peak demand with the model still sold.
      expect(used).toBeGreaterThan(Math.round((price * 1.2 * (0.2 + (0.6 * c) / 100)) / 100) * 100);
    }
});

test("buying installs the device at the offered condition; reselling loses money", () => {
  const { w, offer } = withOffer();
  const l = w.labs[0];
  const cash = l.cash;
  const count = l.devices.length;
  step(w, { type: "buyUsed", i: offer.k });
  expect(l.cash).toBe(cash - offer.price);
  expect(l.devices.length).toBe(count + 1);
  const z = l.devices.at(-1)!;
  expect(z).toMatchObject({ model: offer.model, condition: offer.condition, broken: false });
  expect(z.warranty).toBeUndefined();
  expect(l.ledger.at(-1)).toEqual([w.t, "buy", -offer.price]);
  const resale = resaleValue(l, l.devices.length - 1, w.t, projectView(w, 0).papers);
  expect(resale).toBeLessThan(offer.price);
  // The same offer cannot be bought twice.
  expect(projectView(w, 0).usedOffers.some((o) => o.k === offer.k)).toBe(false);
  expect(() => step(w, { type: "buyUsed", i: offer.k })).toThrow("Invalid action");
});

test("cash and free floor slots are checked", () => {
  const { w, offer } = withOffer();
  const l = w.labs[0];
  const buyUsed = () => legalActions(projectView(w, 0)).some((c) => c.type === "buyUsed" && c.i === offer.k);
  expect(buyUsed()).toBe(true);
  l.cash = offer.price - 1;
  expect(buyUsed()).toBe(false);
  expect(() => step(w, { type: "buyUsed", i: offer.k })).toThrow("Invalid action");
  l.cash = 10_000_000;
  const base = l.devices[0];
  const full = grid(l) ** 2;
  while (l.devices.length < full) l.devices.push({ ...base, x: l.devices.length % grid(l), y: Math.floor(l.devices.length / grid(l)) });
  expect(buyUsed()).toBe(false);
});

test("delegated plans, rivals and classic games never see offers", () => {
  const { w } = withOffer();
  expect(projectView(w, 0, true).usedOffers).toEqual([]);
  expect(projectView(w, 1).usedOffers).toEqual([]);
  expect(legalActions(projectView(w, 0), false).some((c) => c.type === "buyUsed")).toBe(false);
  const classic = createWorld("used-0");
  expect(projectView(classic, 0).usedOffers).toEqual([]);
});

test("a purchase survives save and replay; older saves without it still load", () => {
  const { w, offer } = withOffer("used-0", false);
  step(w, { type: "buyUsed", i: offer.k });
  step(w);
  const copy = restore(serialize(w));
  expect(serialize(copy)).toEqual(serialize(w));
  expect(copy.labs[0].devices.at(-1)?.condition).toBe(w.labs[0].devices.at(-1)?.condition);
  // A world without the new field (an older save) replays unchanged.
  const old: World = career("used-1");
  for (let n = 0; n < 20; n++) step(old);
  delete old.labs[0].usedPurchases;
  expect(serialize(restore(serialize(old)))).toEqual(serialize(old));
});
