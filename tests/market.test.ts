import { expect, test } from "vitest";
import { marketModels, suitableDevices } from "../apps/web/src/game/selectors";
import { fields } from "../packages/content";
import {
  instrument,
  mirrorGalvanometer,
  stringGalvanometer,
  kymograph,
} from "../packages/content/instruments";
import {
  createWorld,
  legalActions,
  projectView,
  step,
  serialize,
  restore,
  yearEnd,
} from "../packages/engine";

test("medical careers offer both measurement and analysis tools before general equipment", () => {
  const w = createWorld("clinical", 1, true, true, [
    fields.indexOf("MED"),
  ]);
  const v = projectView(w, 0);
  expect(marketModels(v).filter(i => i < 100)).toEqual([
    mirrorGalvanometer,
    instrument.MED,
    kymograph,
    12,
    0,
    1,
  ]);
  expect(marketModels({ ...v, t: yearEnd(1903) })).toContain(
    stringGalvanometer,
  );
  expect(legalActions(v)).toContainEqual({ type: "prototype", i: kymograph });
  step(w, { type: "buy", i: mirrorGalvanometer });
  expect(suitableDevices(projectView(w, 0), 8, 0)).toContain(1);
  expect(restore(serialize(w))).toEqual(w);
});

test("short fictional games can use medical instruments for direct electrical research", () => {
  const w = createWorld("short");
  const v = projectView(w, 0);
  expect(marketModels(v)).toContain(stringGalvanometer);
  expect(marketModels(v)).not.toContain(kymograph);
  step(w, { type: "buy", i: mirrorGalvanometer });
  const d = w.labs[0].devices.length - 1;
  expect(legalActions(projectView(w, 0))).toContainEqual({
    type: "open",
    q: 1,
    d,
    m: 0,
  });
  expect(restore(serialize(w))).toEqual(w);
});
