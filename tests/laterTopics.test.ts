import { createHash } from "node:crypto";
import { beforeAll, expect, test } from "vitest";
import { futureStart, laterStart, pilot } from "../packages/content";
import { futureTopics } from "../packages/content/future";
import { facilityFields, researchFacility } from "../packages/content/routes";
import { createWorld, projectView, restore, serialize, step, yearEnd } from "../packages/engine";
import { opportunities } from "../packages/engine/career";
import type { World } from "../packages/contracts";

/** Weeks played before the later topics existed. */
const PLAYED = 4;
const career = () => {
  const w = createWorld("later", 1, true, true, [0]);
  for (let i = 0; i < PLAYED; i++) step(w);
  return w;
};
let old: World;
beforeAll(() => {
  const saved = JSON.parse(serialize(career()));
  delete saved.topicsStart;
  old = restore(JSON.stringify(saved));
});

test("the later topics follow all earlier ones and thicken the years from 2050", () => {
  expect(laterStart - futureStart).toBe(528);
  expect(pilot.length - laterStart).toBe(528);
  for (const t of futureTopics.slice(528)) {
    expect(t.year).toBeGreaterThanOrEqual(2050);
    expect(t.year).toBeLessThanOrEqual(2098);
    if (t.requires >= 0) {
      const parent = pilot[t.requires] as { key: string; year?: number };
      expect(parent.key.slice(0, 3)).toBe(t.key.slice(0, 3));
      expect(parent.year).toBeLessThan(t.year);
    }
  }
});

test("the later topics give no instrument a new field, so played years keep their choices", () => {
  const before = new Map<number, Set<string>>();
  for (let q = 0; q < laterStart; q++) {
    const f = researchFacility(q);
    if (f) before.set(f.model, (before.get(f.model) ?? new Set()).add(pilot[q].key.slice(0, 3)));
  }
  for (const [model, fields] of before) expect(new Set(facilityFields(model, 2060))).toEqual(fields);
});

test("a new career has the later topics; commands logged before them do not", () => {
  const year = yearEnd(2098);
  const all = opportunities(year, [], true);
  const earlier = opportunities(year, [], true, true, true);
  expect(all.some((q) => q >= laterStart)).toBe(true);
  expect(earlier).toEqual(all.filter((q) => q < laterStart));
  expect(JSON.parse(serialize(career())).topicsStart).toBe(0);
  expect(projectView(career(), 0).lab.earlierTopics).toBeUndefined();
});

test("an older save opens the later topics from the week it is loaded", () => {
  expect(old.topicsStart).toBe(PLAYED);
  expect(old.labs.every((l) => l.earlierTopics === undefined)).toBe(true);
  const again = serialize(old);
  expect(serialize(restore(again))).toBe(again);
});

test("replay hides the later topics from every lab until the marker", () => {
  const w = createWorld("later", 1, true, true, [0]);
  w.topicsStart = 2;
  step(w);
  expect(w.labs.every((l) => l.earlierTopics)).toBe(true);
  step(w);
  step(w);
  expect(w.labs.some((l) => l.earlierTopics)).toBe(false);
});

test("the order of all invented topics is fixed", () => {
  // Saves point to these numbers. Add new topics at the end and extend this check.
  const keys = futureTopics.map((e) => e.key).join("\n");
  expect(createHash("sha256").update(keys).digest("hex").slice(0, 16)).toBe("d1ba030653d6dfec");
});
