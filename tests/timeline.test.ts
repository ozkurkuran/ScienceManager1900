import { test, expect } from "vitest";
import {
  b,
  catalog,
  expansionStart,
  fields,
  history,
  pilot,
  timeline,
} from "../packages/content";
import {
  breakRate,
  createWorld,
  DEVICELESS_SIGMA,
  fits,
  deviceCost,
  deviceModels,
  opportunities,
  parentOf,
  unlockYear,
  yearEnd,
} from "../packages/engine";

test("report timeline covers every topic and keeps prerequisites earlier", () => {
  // The timeline dates program and era topics; expansion topics carry their own.
  expect(timeline.years).toHaveLength(expansionStart);
  expect(timeline.requires).toHaveLength(expansionStart);
  pilot.forEach((_, q) => {
    const p = parentOf(q, true);
    expect(Number.isInteger(unlockYear(q, true))).toBe(true);
    if (p < 0) return;
    expect(p).toBeLessThan(pilot.length);
    expect(p).not.toBe(q);
    expect(unlockYear(p, true)).toBeLessThanOrEqual(unlockYear(q, true));
  });
});

test("dated opportunities open by report year, newest first", () => {
  const year = 1935;
  const open = opportunities(yearEnd(year), [], true);
  expect(open.every((q) => unlockYear(q, true) <= year)).toBe(true);
  const years = open.map((q) => unlockYear(q, true));
  expect(years).toEqual([...years].sort((a, b) => b - a));
  // Without a published parent a topic waits two years for the alternative path.
  for (const q of open)
    if (parentOf(q, true) >= 0)
      expect(unlockYear(q, true) + 2).toBeLessThanOrEqual(year);
});

test("EQU dates devices and upkeep, COM supplier growth lowers prices", () => {
  const lab = createWorld("equ", 1, true, true).labs[0];
  const classic = createWorld("equ").labs[0];
  expect(history.devices.since).toHaveLength(catalog.cost.length);
  // Field instruments of 1900: light microscope (BIO) and X-ray tube (MED).
  expect(deviceModels(lab, 1900)).toEqual([0, 1, 8, 12]);
  expect(deviceModels(lab, 2026)).toHaveLength(catalog.cost.length);
  expect(deviceModels(classic, 1900)).toEqual([0, 1, 2, 3, 4, 5]);
  expect(deviceCost(2, lab, 2020)).toBeLessThan(deviceCost(2, lab, 1902));
  expect(deviceCost(2, classic, 2020)).toBe(catalog.cost[2]);
  // The prism bench needs more upkeep than the late differential meter.
  expect(breakRate(lab, 0)).toBeGreaterThan(breakRate(lab, 5));
  expect(breakRate(classic, 0)).toBe(b.breakRate);
});

test("field instruments serve only their own field's deviceless topics", () => {
  // Light microscope (8) is a BIO instrument; models 0 and 2 are optical.
  expect(fits(8, 2, "BIO", 0)).toBe(true);
  expect(fits(8, 2, "MED", 0)).toBe(false);
  expect(fits(8, 2, "BIO", 1)).toBe(false);
  expect(fits(8, 0, "BIO", 0)).toBe(false);
  expect(fits(0, 2, "BIO", 0)).toBe(false);
  // General devices keep the optical/electrical rule; comparative needs a versatile one.
  expect(fits(0, 0, "PHY", 0)).toBe(true);
  expect(fits(0, 1, "PHY", 1)).toBe(false);
  expect(fits(2, 1, "PHY", 1)).toBe(true);
  // A chemistry spectrophotometer works on chemistry optics only.
  expect(fits(21, 0, "CHE", 0)).toBe(true);
  expect(fits(21, 0, "PHY", 0)).toBe(false);
  // Every field instrument is more precise than analysis without one.
  catalog.kind.forEach((k, i) => {
    if (k === 2) expect(catalog.sigma[i]).toBeLessThan(DEVICELESS_SIGMA);
  });
});

test("single-field BIO and MED careers start with their field instrument", () => {
  const start = (field: string) => {
    const w = createWorld("kit", 1, true, true, [fields.indexOf(field)]);
    return w.labs[0].devices.map((z) => z.model);
  };
  expect(start("BIO")).toContain(8);
  expect(start("MED")).toEqual([78]);
  expect(start("PHY").some((m) => catalog.kind[m] === 2)).toBe(false);
});

test("every field gets a newer, more precise instrument within a generation", () => {
  const groups = new Map<string, number[]>();
  catalog.kind.forEach((k, i) => {
    const key = catalog.field[i] || String(k);
    groups.set(key, [...(groups.get(key) ?? []), i]);
  });
  for (const [key, models] of groups) {
    const ordered = [...models].sort(
      (a, c) => history.devices.since[a] - history.devices.since[c],
    );
    const years = ordered.map((i) => history.devices.since[i]);
    for (let n = 1; n < ordered.length; n++) {
      // Longest wait between two instruments of one field stays within 22 years.
      expect(years[n] - years[n - 1], key).toBeLessThanOrEqual(22);
      // Within a measurement kind, a later instrument is never less precise.
      const earlier = ordered
        .slice(0, n)
        .filter((i) => catalog.kind[i] === catalog.kind[ordered[n]]);
      if (earlier.length)
        expect(
          catalog.sigma[ordered[n]],
          key + " " + ordered[n],
        ).toBeLessThanOrEqual(
          Math.min(...earlier.map((i) => catalog.sigma[i])),
        );
    }
    expect(years[years.length - 1], key).toBeGreaterThanOrEqual(2015);
  }
});
