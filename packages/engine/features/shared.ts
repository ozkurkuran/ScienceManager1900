import type { Lab, World } from "../../contracts";
import { member } from "../academy";

/**
 * What the core engine needs from the features. The core imports only this file
 * and `paceRate.ts`; the feature modules import the core, so anything more here
 * would close an import cycle.
 */

/** The retention rules apply from this log index on; earlier commands replay as they were. */
export const renewed = (w: World): boolean =>
  !!w.campaign && w.human === 1 && w.log.length >= (w.renewalStart ?? 0);

/** Money from creditors: it must not look like earnings. */
const CREDIT = new Set(["rescueBridge", "rescueLoan", "rescuePartner", "rescueSettle"]);
export const isCredit = (kind: string) => CREDIT.has(kind);

/** No rival offers for this researcher until `until`. */
export function settle(l: Lab, slot: number, until: number) {
  const s = ((l.features ??= {}).rescue ??= {}),
    { id } = member(l.institute, slot);
  s.settled = { ...s.settled, [id]: Math.max(until, s.settled?.[id] ?? 0) };
}
/** Weeks left of a researcher's agreement; 0 when rivals may call. */
export const settledWeeks = (l: Lab, slot: number, t: number) =>
  Math.max(0, (l.features?.rescue?.settled?.[member(l.institute, slot).id] ?? 0) - t);
