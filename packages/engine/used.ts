// Second-hand devices: a dealer offers a few used instruments each quarter.
// Offers follow the world seed and the quarter, so replays and saves agree.
import { disciplines } from "../content";
import { equipment } from "../content/equipment";
import { marketFields as techFields } from "./technology";
import type { Lab } from "../contracts";
import { yearAt } from "./career";
import { deviceCost, marketInventory } from "./edition";
import { random } from "./math";
import { RESALE_BEST, RESALE_WORN } from "./resale";

export const USED = {
  /** Weeks an offer list stays on the market. */
  periodWeeks: 13,
  /** Most offers in one period (zero to this many, evenly likely). */
  maxOffers: 2,
  minCondition: 45,
  maxCondition: 85,
  /** Dealer price: new price times (base + slope * condition / 100). */
  priceBase: 0.55,
  priceSlope: 0.4,
  /** Highest demand multiplier the resale formula can apply. */
  peakDemand: 1.2,
} as const;

export type UsedOffer = {
  /** Offer index within the current period; the buyUsed command's i. */
  k: number;
  model: number;
  condition: number;
  price: number;
  newPrice: number;
};

export const usedPeriod = (t: number) => Math.floor(t / USED.periodWeeks);
export const usedKey = (t: number, k: number) => usedPeriod(t) + "/" + k;

/**
 * Dealer price for a device in the given condition. It always exceeds the
 * highest price the resale formula could pay for the same device (best
 * demand, model still sold), so buying used and selling at once loses money.
 */
export function usedPrice(newPrice: number, condition: number) {
  const share = USED.priceBase + (USED.priceSlope * condition) / 100;
  const resaleCeiling =
    Math.round(
      (newPrice *
        USED.peakDemand *
        (RESALE_WORN + ((RESALE_BEST - RESALE_WORN) * condition) / 100)) /
        100,
    ) * 100;
  return Math.max(Math.ceil((newPrice * share) / 100) * 100, resaleCeiling + 100);
}

/** This period's second-hand offers for lab l, without those already bought. */
export function usedOffers(
  seed: string,
  l: Lab,
  t: number,
  science: boolean,
  departments?: number[],
): UsedOffer[] {
  const year = yearAt(t);
  const pool = marketInventory(l, year, science).filter((i) => {
    const report = equipment[i];
    const areas = report?.areas ?? (l.technology ? techFields(i, year) : undefined);
    return !areas || !departments || departments.some((d) => areas.includes(disciplines[d]));
  });
  if (!pool.length) return [];
  const period = usedPeriod(t);
  const count = Math.floor(random(seed, "used", l.id, period) * (USED.maxOffers + 1));
  const out: UsedOffer[] = [];
  for (let k = 0; k < count; k++) {
    const model = pool[Math.floor(random(seed, "used/model", l.id, period, k) * pool.length)];
    if (out.some((o) => o.model === model)) continue;
    const condition =
      USED.minCondition +
      Math.floor(
        random(seed, "used/condition", l.id, period, k) *
          (USED.maxCondition - USED.minCondition + 1),
      );
    const newPrice = deviceCost(model, l, year);
    const price = usedPrice(newPrice, condition);
    if (price >= newPrice) continue;
    if (l.usedPurchases?.includes(usedKey(t, k))) continue;
    out.push({ k, model, condition, price, newPrice });
  }
  return out;
}
