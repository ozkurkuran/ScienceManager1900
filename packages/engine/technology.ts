import { pilot } from "../content";
import { researchFacility, routeStart } from "../content/routes";
import { generations, modelsByBase, techFields } from "../content/technology";
import type { Lab, Command } from "../contracts";
import { deviceYear, deviceCost, deviceSigma } from "./edition";
type Device = Pick<Lab["devices"][number], "model" | "retrofit">;
const theory = new Set(
  "AIM1946_05 AIM1946_07 CSE1946_04 CSE1946_12 CSE1961_01 MEC1961_04 AIM1961_03 GEO1961_06 AIM1961_09 CSE1961_04 CSE1961_06 CSE1976_09 AIM1976_03 AIM1976_12 AIM1976_09 AIM1991_09 AIM1991_04 AIM1991_07 AIM1991_08 CSE1991_08 AIM2001_04 CSE2011_03 CSE2011_04 CSE2011_05 CSE2021_09".split(
    " ",
  ),
);
const radioBench = new Set([
  "EEE1915_06",
  "EEE1915_02",
  "EEE1930_03",
  "EEE1930_02",
]);
const fatigue = new Set(["MEC1991_03", "MSE2001_11", "MSE2021_07"]);
type Requirement = {
  access: "theory" | "shared" | "single" | "multi";
  minimum: number;
  maxSigma?: number;
  minCapacity?: number;
  base: number;
  wait: number;
  fee: number;
};
const rules: Requirement[] = [];
for (let q = routeStart; q < pilot.length; q++) {
  const f = researchFacility(q);
  if (!f) continue;
  const { year, key } = pilot[q] as { year: number; key: string };
  const base = f.model;
  const access =
    base === 850 || theory.has(key)
      ? "theory"
      : [853, 855, 859].includes(base) && !radioBench.has(key)
        ? "shared"
        : [851, 857, 862, 863, 864].includes(base) || fatigue.has(key)
          ? "multi"
          : "single";
  // A model stays current for 30 years (12 for compute). Never demand a generation not yet sold.
  const newest = Math.max(
    ...modelsByBase
      .get(base)!
      .map((i) => generations.get(i)?.since ?? f.since)
      .filter((y) => y <= year),
  );
  const minimum =
    access === "theory"
      ? 1900
      : Math.min(newest, Math.max(1900, year - (base === 853 ? 12 : 30)));
  const periodModels = modelsByBase.get(base)!.flatMap((id) => {
    const g = generations.get(id);
    return g && g.since <= year && g.since >= minimum ? [g] : [];
  });
  const maxSigma =
    access !== "theory" && year >= 1960 && f.mode !== 2 && periodModels.length
      ? Math.max(...periodModels.map((g) => g.sigma))
      : undefined;
  const minCapacity =
    base === 853 && access !== "theory" && periodModels.length
      ? Math.min(...periodModels.map((g) => g.capacity))
      : undefined;
  rules[q] = {
    access,
    minimum,
    base,
    maxSigma,
    minCapacity,
    wait: access === "shared" ? Math.ceil(f.fee / 250) : 0,
    fee: f.fee,
  };
}
export const requirement = (l: Lab, q: number): Requirement | undefined =>
  l.technology ? rules[q] : undefined;
export const effectiveYear = (z: Device) =>
  deviceYear(z.model) + (z.retrofit ?? 0);
export const capacity = (z: Device) =>
  Math.max(1, 1 + Math.floor((effectiveYear(z) - 1900) / 20));
export const currentFor = (l: Lab, q: number, z: Device) => {
  const r = requirement(l, q);
  return (
    !r ||
    (effectiveYear(z) >= r.minimum &&
      (!r.maxSigma ||
        deviceSigma(l, z.model) * precisionFactor(z) <= r.maxSigma) &&
      (!r.minCapacity || capacity(z) >= r.minCapacity))
  );
};
export const canShare = (l: Lab, q: number) => {
  const r = requirement(l, q);
  if (!r || r.access === "theory") return true;
  return (
    r.access === "shared" &&
    !l.projects.some(
      (p) => p.d === -1 && p.status === "active" && rules[p.q]?.base === r.base,
    )
  );
};
export const isDesk = (model: number) =>
  model === 850 || generations.get(model)?.base === 850;
export const marketFields = (model: number, year?: number) =>
  isDesk(model) ? undefined : techFields(model, year);
// A signal bench can record the calibration trace instead of a separate computation desk.
export const isPreparation = (model: number) =>
  isDesk(model) || model === 852 || generations.get(model)?.base === 852;
export const prepIndex = (l: Lab, q: number) =>
  requirement(l, q)?.access !== "multi"
    ? -1
    : l.devices.findIndex(
        (z, d) =>
          isPreparation(z.model) &&
          !z.broken &&
          !l.projects.some((p) => p.status === "active" && p.d === d),
      );
export const readyFor = (l: Lab, q: number, z: Device) =>
  currentFor(l, q, z) &&
  (requirement(l, q)?.access !== "multi" || prepIndex(l, q) >= 0);
export const ageFactor = (z: Device, year: number) =>
  Math.min(2, 1 + Math.max(0, year - effectiveYear(z) - 30) / 80);
export const retrofitPrice = (l: Lab, z: Device, year: number) =>
  Math.round((deviceCost(z.model, l, year) * 0.35) / 100) * 100;
export const retrofitYears = (z: Device, year: number) =>
  Math.min(25, year - effectiveYear(z), 50 - (z.retrofit ?? 0));
export const precisionFactor = (z: Device) => 1 - (z.retrofit ?? 0) / 500;
export const throughput = (z: Device) =>
  1 +
  ((generations.get(z.model)?.capacity ?? 1) - 1) * 0.03 +
  (z.retrofit ?? 0) / 500;
export function bestSetups(l: Lab, options: Command[]) {
  const best = new Map<number, Command>();
  const quality = (c: Command) => {
    const z = l.devices[c.d!];
    return z
      ? (deviceSigma(l, z.model) * precisionFactor(z)) / throughput(z)
      : 1.1;
  };
  for (const c of options) {
    const old = best.get(c.q!);
    if (!old || quality(c) < quality(old)) best.set(c.q!, c);
  }
  return [...best.values()];
}
