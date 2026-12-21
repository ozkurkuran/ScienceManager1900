import { expect, test } from "vitest";
import { b, history, pilot } from "../packages/content";
import {
  annualSupport,
  biasFactor,
  createWorld,
  ethicsFactor,
  literatureLag,
  misconceptions,
  opinionFactor,
  patentFactor,
  paperPay,
  reviewWeeks,
  topicSetup,
  yearEnd,
} from "../packages/engine";

const blank = { data: [], q: 0 } as never;

test("JRN: review is slower in 1900 than in 2026 and classic careers keep it", () => {
  b.review.forEach((weeks, j) => {
    expect(reviewWeeks(j)).toBe(weeks);
    expect(reviewWeeks(j, true, 1900)).toBeGreaterThanOrEqual(weeks);
    expect(reviewWeeks(j, true, 2026)).toBeLessThanOrEqual(weeks);
    expect(reviewWeeks(j, true, 2026)).toBeGreaterThanOrEqual(1);
  });
});

test("INF: rivals' papers arrive faster as communication improves", () => {
  expect(literatureLag()).toBe(2);
  const lags = [1900, 1930, 1960, 1990, 2026].map((y) =>
    literatureLag(true, y),
  );
  expect(lags).toEqual([...lags].sort((x, y) => y - x));
  expect(lags[0]).toBe(8);
  expect(lags[4]).toBe(1);
});

test("ETH: only human and animal research pays the compliance load", () => {
  const bio = pilot.findIndex((t) => t.key.startsWith("BIO"));
  const phy = pilot.findIndex((t) => t.key.startsWith("PHY"));
  expect(ethicsFactor("PHY", true, 2020)).toBe(1);
  expect(ethicsFactor("MED", false, 2020)).toBe(1);
  expect(ethicsFactor("MED", true, 2020)).toBeGreaterThan(
    ethicsFactor("MED", true, 1900),
  );
  expect(topicSetup(true, phy, true, 2020)).toBe(pilot[phy].cost);
  expect(topicSetup(true, bio, true, 2020)).toBeGreaterThan(pilot[bio].cost);
  expect(topicSetup(true, bio, false, 2020)).toBe(pilot[bio].cost);
  expect(topicSetup(false, bio, true, 2020)).toBe(0);
});

test("SOC and PAT move support and royalties only for dated institutes", () => {
  expect(opinionFactor(false, 1986)).toBe(1);
  expect(opinionFactor(true, 1969)).toBeGreaterThan(1);
  expect(opinionFactor(true, 1986)).toBeLessThan(1);
  expect(patentFactor(false, 1980)).toBe(1);
  expect(patentFactor(true, 1980)).toBeGreaterThan(patentFactor(true, 1996));
  const w = createWorld("soc", 1, true, true, [0]);
  const lab = w.labs[0];
  const plain = { ...lab, standing: undefined };
  expect(annualSupport(lab, yearEnd(1969))).toBeGreaterThan(
    annualSupport(lab, yearEnd(1986)),
  );
  expect(annualSupport(plain, yearEnd(1969))).toBe(
    annualSupport(plain, yearEnd(1986)),
  );
  expect(paperPay(blank, 0, true, true, 1980)).toBeGreaterThan(
    paperPay(blank, 0, true, true, 1996),
  );
});

test("FAIL: a field's famous error raises its bias only while it runs", () => {
  // N-rays (1903-1904) misled physics; biology was untouched then.
  expect(misconceptions("PHY", 1903).length).toBeGreaterThan(0);
  expect(biasFactor("PHY", true, 1903)).toBeGreaterThan(1);
  expect(biasFactor("PHY", false, 1903)).toBe(1);
  expect(biasFactor("MAT", true, 1903)).toBe(1);
  for (const m of history.society.misconceptions) {
    expect(m.start).toBeLessThanOrEqual(m.end);
    expect(biasFactor(m.field, true, m.end + 30)).toBeGreaterThanOrEqual(1);
  }
});
