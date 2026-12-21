import {baseModel} from "../content/technology";
import type { Lab } from "../contracts";
import { facilities, researchFacility } from "../content/routes";

export const wingWeeks = 6;
export const wingCapacity = (l: Lab) => 1 + l.institute.level;
export const wingCost = (model: number) =>
  Math.round(facilities.find((f) => f.model === model)!.price / 5);

export function wingOnline(l: Lab, model: number) {
  return (
    l.institute.wings?.includes(model) &&
    l.devices.some((d) => baseModel(d.model) === model && !d.broken)
  );
}

export function wingSaving(l: Lab | undefined, q: number) {
  if (!l?.institute.wings?.length) return 0;
  const f = researchFacility(q);
  return f && wingOnline(l, f.model) ? f.fee : 0;
}

export function wingRate(l: Lab, q: number, d: number) {
  if (d < 0 || !l.institute.wings?.length) return 1;
  const f = researchFacility(q);
  return f && l.devices[d] && baseModel(l.devices[d].model) === f.model && wingOnline(l, f.model)
    ? 1.1
    : 1;
}

export function wingActions(
  l: Lab,
  t: number,
  end: number,
  add: (type: string, args: { i: number }, cost: number) => void,
) {
  const s = l.institute;
  if (
    s.wingBuild ||
    s.construction ||
    t + wingWeeks > end ||
    (s.wings?.length ?? 0) >= wingCapacity(l)
  )
    return;
  for (const f of facilities) {
    if (
      !s.wings?.includes(f.model) &&
      l.devices.some((d) => baseModel(d.model) === f.model && !d.broken)
    )
      add("buildWing", { i: f.model }, wingCost(f.model));
  }
}
