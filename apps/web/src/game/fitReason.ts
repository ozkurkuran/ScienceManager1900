import { techFields as facilityFields } from "../../../../packages/content/technology";
import { researchFacility } from "../../../../packages/content/routes";
import { fits } from "../../../../packages/engine/edition";
/**
 * Why a device model does or does not fit a research topic. Mirrors the
 * engine's `fits(model, mode, field, method, q)` branch by branch, so the
 * market can say which condition fails instead of a bare "Uymaz".
 */
import { equipment, supports } from "../../../../packages/content/equipment";
import { pilot } from "../../../../packages/content";
import { deviceField, deviceKind, versatile } from "../../../../packages/engine";

/** Measurement kind: 0 optical, 1 electrical, 2 a field instrument of its own discipline. */
export type Kind = 0 | 1 | 2;

export type FitReason =
  | {fits:false;code:"performance"|"prep"}
  | {fits:false;code:"generation";year:number}
  /** Fits with the direct method. */
  | { fits: true; code: "direct"; need: Kind }
  /** Fits only with the comparative method (a versatile device of the other kind). */
  | { fits: true; code: "comparative"; have: Kind[]; need: Kind }
  /** The device measures something else than the topic needs. */
  | { fits: false; code: "kind"; have: Kind[]; need: Kind }
  /** A field instrument of another discipline. */
  | { fits: false; code: "field"; own: string; field: string }
  /** The method is not available on this device (direct readings only). */
  | { fits: false; code: "method" }
  /** The comparative method needs a device of the other kind. */
  | { fits: false; code: "sameKind"; need: Kind }
  /** A modern instrument whose documented scope leaves this topic out. */
  | { fits: false; code: "focus" };

const kindOf = (n: number): Kind => (n === 1 ? 1 : n === 2 ? 2 : 0);

/** Kinds a model measures: modern equipment may list both optical and electrical. */
export function deviceKinds(model: number): Kind[] {
  const e = equipment[model];
  if (e) return [...e.modes].map((n) => kindOf(Number(n)));
  return [kindOf(deviceKind(model))];
}

function equipmentReason(model: number, mode: number, field: string, m: number, q?: number): FitReason {
  const e = equipment[model]!;
  const need = kindOf(mode);
  if (m === 1) return { fits: false, code: "method" };
  if (supports(model, mode, field, q === undefined ? undefined : pilot[q]?.key))
    return { fits: true, code: "direct", need };
  if (field && !e.areas.includes(field)) return { fits: false, code: "field", own: e.areas[0] ?? "", field };
  if (field && (mode === 2 || e.modes.includes(String(mode)))) return { fits: false, code: "focus" };
  return { fits: false, code: "kind", have: deviceKinds(model), need };
}

/** Reason for one method (0 direct, 1 comparative); `fits` equals the engine's `fits`. */
export function fitReason(model: number, mode: number, field: string, m: number, q?: number): FitReason {
  if ((q !== undefined && researchFacility(q)) || facilityFields(model)) {
    return fits(model,mode,field,m,q) ? { fits:true, code:"direct", need:kindOf(mode) }
      : {fits:false,code:m===1?"method":"focus"};
  }
  if (equipment[model]) return equipmentReason(model, mode, field, m, q);
  const kind = kindOf(deviceKind(model));
  const own = deviceField(model);
  const need = kindOf(mode);
  const have = [kind];
  if (mode === 2) {
    if (kind !== 2) return { fits: false, code: "kind", have, need };
    if (own !== field) return { fits: false, code: "field", own: own ?? "", field };
    return m === 1 ? { fits: false, code: "method" } : { fits: true, code: "direct", need };
  }
  if (kind === 2) return { fits: false, code: "kind", have, need };
  if (field && own && own !== field) return { fits: false, code: "field", own, field };
  if (m !== 1) return kind === mode ? { fits: true, code: "direct", need } : { fits: false, code: "kind", have, need };
  if (!versatile(model)) return { fits: false, code: "method" };
  return kind !== mode ? { fits: true, code: "comparative", have, need } : { fits: false, code: "sameKind", need };
}

/**
 * Reason for a topic not started yet: the direct method if it fits, else the
 * comparative one, else why the direct method fails (the usual first choice).
 */
export function proposalFitReason(model: number, mode: number, field: string, q?: number): FitReason {
  const direct = fitReason(model, mode, field, 0, q);
  if (direct.fits) return direct;
  const comparative = fitReason(model, mode, field, 1, q);
  return comparative.fits ? comparative : direct;
}
