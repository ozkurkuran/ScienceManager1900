import { expect, test } from "vitest";
import { b, pilot, topics } from "../packages/content";
import {
  createWorld,
  deviceSigma,
  grid,
  effectsAt, emission, noisy, serialize, restore,
  legalActions,
  yearEnd,
  projectView,
  step,
} from "../packages/engine";
import {
  alternatives,
  installedRisk,
  afterService,
  installedSigma,
  matches,
  placement,
  researchNeeds,
} from "../apps/web/src/game/comparison";
import { marketModels } from "../apps/web/src/game/selectors";

const unit = (model: number, x = 0, y = 0) => ({
  model,
  x,
  y,
  broken: false,
  epoch: 0,
});

test("placement agrees with engine, including both sides of coil interference", () => {
  const w = createWorld(),
    l = w.labs[0];
  l.devices = [unit(0)];
  const v = projectView(w, 0);
  expect(placement(v, 1)?.affected).toEqual([0]);
  l.devices = [unit(1)];
  const preview = placement(projectView(w, 0), 0)!;
  expect(preview.sigma).toBeCloseTo(deviceSigma(l, 0) * b.noise);
  expect(l.devices).toHaveLength(1);
  step(w, { type: "buy", i: 0 });
  expect(l.devices[1]).toMatchObject({ x: preview.x, y: preview.y });
  expect(installedSigma(projectView(w, 0), 1)).toBe(preview.sigma);
  const n = grid(l);
  v.lab.devices = Array.from({ length: n * n }, (_, i) =>
    unit(0, i % n, Math.floor(i / n)),
  );
  expect(placement(v, 1)).toBeNull();
});

test("broken and busy alternatives do not count as ready, and active topics drop out", () => {
  const w = createWorld(),
    v = projectView(w, 0);
  const q = topics(false).findIndex((t) => t.mode === 0);
  v.lab.devices.splice(0, v.lab.devices.length, unit(0), {
    ...unit(0, 2),
    broken: true,
  });
  v.available = [q];
  expect(alternatives(v, q, 0).best).toBe(0);
  step(w, { type: "open", q, m: 0, d: 0 });
  const now = projectView(w, 0);
  expect(alternatives(now, q, 0)).toEqual({ options: [0, 1], best: undefined });
  expect(researchNeeds(now).some((g) => g.topics.includes(q))).toBe(false);
});

test("all market matches agree with legal research actions, including device-free analysis", () => {
  const v = projectView(createWorld("compare", 1, true, true), 0);
  v.lab.cash = 1e8;
  v.t = yearEnd(2025);
  v.available = Array.from(
    new Set(
      pilot.map((p) =>
        pilot.findIndex(
          (z) => z.mode === p.mode && z.key.slice(0, 3) === p.key.slice(0, 3),
        ),
      ),
    ),
  );
  const bio = pilot.findIndex((p) => p.mode === 2 && p.key.startsWith("BIO"));
  v.lab.devices = [];
  expect(alternatives(v, bio, 0).best).toBe(-1);
  for (const model of marketModels(v)) {
    v.lab.devices = [unit(model)];
    const legal = new Set(
      legalActions(v)
        .filter((c) => c.type === "open" && c.d === 0)
        .map((c) => c.q + "/" + c.m),
    );
    const predicted = new Set(
      v.available.flatMap((q) =>
        [0, 1, 2, 3]
          .filter((m) => matches(v, model, q, m))
          .map((m) => q + "/" + m),
      ),
    );
    expect(predicted).toEqual(legal);
  }
});
test("wear and calibration only affect operations careers", () => {
  const v = projectView(createWorld("wear", 1, true, true), 0);
  v.lab.devices = [{ ...unit(0), condition: 40 }];
  const fresh = deviceSigma(v.lab, 0);
  const classic = projectView(createWorld(), 0);
  classic.lab.devices = v.lab.devices;
  expect(installedSigma(classic, 0)).toBe(deviceSigma(classic.lab, 0));
  expect(installedSigma(v, 0)).toBeCloseTo(fresh * 1.3);
  expect(afterService(v, 0).sigma).toBe(fresh);
  expect(afterService(v, 0).risk).toBeLessThan(installedRisk(v, 0));
  expect(v.lab.devices[0].condition).toBe(40);
  v.lab.devices[0].broken = true;
  expect(afterService(v, 0).sigma).toBeCloseTo(fresh * 1.15);
});

test("environmental sources affect edge neighbours once and stop when broken", () => {
  const w = createWorld();
  const l = w.labs[0];
  for (const [model, kind] of [[12, "radiation"], [190009, "vibration"], [19, "heat"], [15, "magnetic"]] as const) {
    l.devices = [unit(0), unit(model, 1, 0), unit(3, 1, 1)];
    expect([...effectsAt(l, 0, 0)]).toEqual([kind]);
    expect(noisy(l, 0)).toBe(true);
    expect(noisy(l, 2)).toBe(kind !== "magnetic");
    expect(effectsAt(l, 0, 0, 1).size).toBe(0);
    l.devices[1].broken = true;
    expect(noisy(l, 0)).toBe(false);
    expect(effectsAt(l, 0, 0).size).toBe(0);
  }
  l.devices = [unit(0), unit(12, 1, 0), unit(9, 0, 1)];
  expect(installedSigma(projectView(w, 0), 0)).toBeCloseTo(deviceSigma(l, 0) * b.noise);
  expect(noisy(l, 0, true)).toBe(false);
  expect(emission(30)).toBeUndefined();
});

test("older campaigns retain the original rules for their command history", () => {
  const w = createWorld("environment", 1, true, true);
  step(w);
  const old = JSON.parse(serialize(w));
  delete old.environmentStart;
  const upgraded = restore(JSON.stringify(old));
  expect(upgraded.environmentStart).toBe(1);
  step(upgraded);
  expect(restore(serialize(upgraded))).toEqual(upgraded);
});
