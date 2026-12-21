import { b } from "../../../../packages/content";
import {
  precisionFactor,ageFactor,yearAt,readyFor,traceFactor,
  DEVICELESS_SIGMA,
  breakRate,
  wearBreakFactor,
  wearNoiseFactor,
  service,
  deviceSigma,
  fits,
  grid,
  noisy,
  topicField,
  type View,
} from "../../../../packages/engine";
import { deviceState, questionsOf, suitableDevices } from "./selectors";

export function installedSigma(v: View, d: number) {
  return d < 0
    ? DEVICELESS_SIGMA
    : deviceSigma(v.lab, v.lab.devices[d].model) * precisionFactor(v.lab.devices[d]) * traceFactor(v.lab.devices[d]) *
        (noisy(v.lab, d) ? b.noise : 1) *
        (v.operations === 1 && v.lab.id === 0
          ? wearNoiseFactor(v.lab.devices[d])
          : 1);
}

export function installedRisk(v: View, d: number) {
  const z = v.lab.devices[d];
  return (
    breakRate(v.lab, z.model, v.t + 1) * (v.lab.technology?ageFactor(z,yearAt(v.t+1)):1) *
    (v.operations === 1 && v.lab.id === 0 ? wearBreakFactor(z) : 1)
  );
}

export function afterService(v: View, d: number) {
  const devices = [...v.lab.devices];
  const z = { ...devices[d] };
  if (v.operations === 1 && v.lab.id === 0)
    service(z, v.t, z.broken ? "repair" : "calibrate");
  devices[d] = { ...z, broken: false };
  const next = { ...v, lab: { ...v.lab, devices } };
  return { sigma: installedSigma(next, d), risk: installedRisk(next, d) };
}

// Purchase and prototype both take the first empty cell in row order.
export function placement(v: View, model: number) {
  const l = v.lab,
    size = grid(l);
  const cells = new Set(l.devices.map((z) => z.x + size * z.y));
  let pos = 0;
  while (cells.has(pos)) pos++;
  if (pos >= size ** 2) return null;
  const device = {
    model,
    x: pos % size,
    y: Math.floor(pos / size),
    epoch: 0,
    broken: false,
  };
  const lab = { ...l, devices: [...l.devices, device] };
  return {
    ...device,
    sigma: installedSigma({ ...v, lab }, l.devices.length),
    affected: l.devices.flatMap((_, d) =>
      noisy(lab, d) && !noisy(l, d) ? [d] : [],
    ),
  };
}

export function alternatives(v: View, q: number, m: number) {
  const options = suitableDevices(v, q, m);
  const ready = options
    .filter((d) => d < 0 || deviceState(v, d) === "ready")
    .sort((a, b) => installedSigma(v, a) - installedSigma(v, b));
  return { options, best: ready[0] as number | undefined };
}

// Rapid and precision protocols use the same equipment as the direct method.
export function researchNeeds(v: View) {
  const started = new Set(v.lab.projects.map((p) => p.q));
  const groups = new Map<
    string,
    {
      mode: number;
      field: string;
      m: number;
      topics: number[];
      options: number[];
      best?: number;
    }
  >();
  for (const q of v.available) {
    if (started.has(q)) continue;
    const mode = questionsOf(v)[q].mode,
      field = topicField(v.science, q);
    for (const m of mode === 2 ? [0] : [0, 1]) {
      const choices = alternatives(v, q, m);
      const key = [mode, field, m, ...choices.options].join("/");
      const group = groups.get(key) ?? {
        mode,
        field,
        m,
        topics: [] as number[],
        ...choices,
      };
      group.topics.push(q);
      groups.set(key, group);
    }
  }
  return [...groups.values()];
}

export function matches(v: View, model: number, q: number, m: number) {
  return readyFor(v.lab,q,{model})&&fits(
    model,
    questionsOf(v)[q].mode,
    topicField(v.science, q),
    m === 1 ? 1 : 0,
    q,
  );
}
