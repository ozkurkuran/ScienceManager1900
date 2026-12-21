import { describe, expect, test } from "vitest";
import { catalog, pilot } from "../packages/content";
import { equipmentIds } from "../packages/content/equipment";
import { instruments } from "../packages/content/instruments";
import { deviceField, fits } from "../packages/engine";
import { deviceKinds, fitReason, proposalFitReason } from "../apps/web/src/game/fitReason";

const models = [
  ...catalog.kind.map((_, i) => i),
  ...Object.keys(instruments).map(Number),
  ...equipmentIds,
];
const fields = ["", ...new Set(models.map((i) => deviceField(i)).filter(Boolean))] as string[];
// The topic only matters to modern equipment with a documented scope (its pilot key).
const keyed = [...new Map(pilot.map((p, q) => [p.key, q])).values()];
const topicsFor = (model: number) => (equipmentIds.includes(model) ? [undefined, ...keyed] : [undefined]);

describe("device fit reason", () => {
  test("agrees with the engine's fits for every model, topic kind, field and method", { timeout: 60000 }, () => {
    let checked = 0;
    const wrong: string[] = [];
    for (const model of models)
      for (const mode of [0, 1, 2])
        for (const field of fields)
          for (const m of [0, 1])
            for (const q of topicsFor(model)) {
              if (fitReason(model, mode, field, m, q).fits !== fits(model, mode, field, m, q))
                wrong.push(`model ${model} mode ${mode} field ${field} m ${m} q ${q}`);
              checked++;
            }
    expect(wrong.slice(0, 5)).toEqual([]);
    expect(checked).toBeGreaterThan(1000);
  });

  test("an optical device on an electrical topic names both kinds", () => {
    const optical = models.find((i) => i < catalog.kind.length && catalog.kind[i] === 0 && !catalog.field[i])!;
    expect(fitReason(optical, 1, "", 0)).toEqual({ fits: false, code: "kind", have: [0], need: 1 });
  });

  test("a device without the comparative method says so", () => {
    expect(fitReason(0, 0, "", 1)).toEqual({ fits: false, code: "method" });
  });

  test("a field instrument of another discipline reports both fields", () => {
    const own = Object.keys(instruments).map(Number).find((i) => instruments[i]!.mode === 2)!;
    const other = fields.find((f) => f && f !== deviceField(own))!;
    expect(fitReason(own, 2, other, 0)).toEqual({ fits: false, code: "field", own: deviceField(own), field: other });
  });

  test("proposals prefer the direct method and fall back to comparative", () => {
    const versatileOptical = models.find(
      (i) => i >= 2 && i < catalog.kind.length && catalog.kind[i] === 0 && !catalog.field[i],
    )!;
    expect(proposalFitReason(versatileOptical, 0, "")).toMatchObject({ fits: true, code: "direct" });
    expect(proposalFitReason(versatileOptical, 1, "")).toMatchObject({ fits: true, code: "comparative" });
  });

  test("modern equipment lists every kind it measures", () => {
    for (const i of equipmentIds) expect(deviceKinds(i).length).toBeGreaterThan(0);
  });
});
