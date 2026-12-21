import { expect, test } from "vitest";
import { b, fields, pilot, timeline } from "../packages/content";
import { suitableDevices } from "../apps/web/src/game/selectors";
import { validateCommand, createWorld, legalActions, projectView, restore, serialize, step } from "../packages/engine";

for (const [field, models] of Object.entries({
  PHY: b.start, BIO: [8], CHE: [76, 79], MED: [78], MAT: [77],
})) {
  test(field + " starts with its own equipment and a playable project", () => {
    const w = createWorld("kit", 1, true, true, [fields.indexOf(field)]);
    expect(w.labs[0].devices.map(z => z.model)).toEqual(models);
    expect(w.labs[1].devices.map(z => z.model)).toEqual(models);
    const open = legalActions(projectView(w, 0)).find(
      c => c.type === "open" && c.m === 0 && c.d === (models.length ? 0 : -1),
    );
    expect(open).toBeDefined();
    expect(suitableDevices(projectView(w, 0), open!.q!, 0)).toContain(0);
    expect(validateCommand(projectView(w, 0), { ...open!, type: "draft" })).toBe(true);
    step(w, open!);
    step(w);
    expect(w.labs[0].projects[0].d).toBe(0);
    expect(restore(serialize(w))).toEqual(w);
  });
}

test("chemistry can open electrical topics from the start", () => {
  const w = createWorld("bridge", 1, true, true, [fields.indexOf("CHE")]);
  const v = projectView(w, 0);
  // The bridge (device 1) is the only electrical instrument in the kit.
  expect(w.labs[0].devices[1].model).toBe(79);
  const electrical = pilot.findIndex(
    (t, q) => t.key.startsWith("CHE") && t.mode === 1 && timeline.years[q] <= 1920,
  );
  expect(electrical).toBeGreaterThan(-1);
  expect(suitableDevices(v, electrical, 0)).toEqual([1]);
});
