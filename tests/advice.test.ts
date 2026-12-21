import { expect, test } from "vitest";
import { b, pilot, topics } from "../packages/content";
import {
  createWorld,
  deviceKind,
  deviceModels,
  deviceSigma,
  fits,
  legalActions,
  projectView,
  yearEnd,
} from "../packages/engine";
import {
  EXTRA_READINGS,
  deviceAdvice,
  fieldOf,
  hireAdvice,
  rankOffers,
  submitReady,
} from "../apps/web/src/game/advice";

const career = () => createWorld("advice", 1, true, true);
const view = (w: ReturnType<typeof career>) => projectView(w, 0);
const paper = (q: number, p: number) => ({
  a: 0,
  q,
  p,
  t: 10,
  j: 0,
  groups: 1,
});

test("offers rotate to disciplines without own work", () => {
  const v = view(career());
  const acts = legalActions(v);
  const first = rankOffers(v, acts)[0];
  expect(first).toBeDefined();
  const field = fieldOf(v, first.q!);
  v.papers.push(paper(first.q!, 0.9) as never);
  const next = rankOffers(v, acts).filter((c) => c.q !== first.q)[0];
  const others = rankOffers(v, acts).some((c) => fieldOf(v, c.q!) !== field);
  if (others) expect(fieldOf(v, next.q!)).not.toBe(field);
});

test("offers list each question once", () => {
  const v = view(career());
  const qs = rankOffers(v, legalActions(v)).map((c) => c.q);
  expect(new Set(qs).size).toBe(qs.length);
});

test("hiring is advised only while cash stays safe", () => {
  const w = career();
  const v = view(w);
  v.papers.push(paper(0, 0.9) as never);
  expect(hireAdvice(v, legalActions(v))?.type).toBe("hire");
  v.lab.cash = b.weekly * 10;
  expect(hireAdvice(v, legalActions(v))).toBeNull();
});

test("an inconclusive optical paper points to a more precise device", () => {
  const v = view(career());
  const qs = topics(true);
  const optical = qs.findIndex((t) => t.mode === 0);
  v.lab.devices = [{ model: 0, x: 0, y: 0, epoch: 0, broken: false }];
  v.lab.cash = b.cash;
  // Edition 2 sells the first better optical device from 1905.
  expect(deviceModels(v.lab, 1900).filter((i) => deviceKind(i) === 0)).toEqual([
    0,
  ]);
  v.t = yearEnd(1906);
  v.available = [optical];
  v.papers.push(paper(optical, 0.5) as never);
  const advice = deviceAdvice(v, legalActions(v));
  expect(advice?.reason).toBe("precision");
  expect(deviceKind(advice!.buy.i!)).toBe(0);
  expect(deviceSigma(v.lab, advice!.buy.i!)).toBeLessThan(
    deviceSigma(v.lab, 0),
  );
  v.available = [qs.findIndex((t) => t.mode === 1)];
  expect(deviceAdvice(v, legalActions(v))?.reason).toBe("missing");
  v.lab.cash = b.weekly * 5;
  expect(deviceAdvice(v, legalActions(v))).toBeNull();
});

test("unclear data wait for more readings before submission", () => {
  const flat = Array.from({ length: 2 }, (_, i) => ({
    g: "a" + i,
    y: 0,
    s: 1,
    t: i,
  }));
  expect(submitReady(flat.slice(0, 1), 2)).toBe("wait");
  const state = submitReady(flat, 2);
  expect(["ready", "unclear"]).toContain(state);
  const many = Array.from({ length: 2 + EXTRA_READINGS }, (_, i) => ({
    g: "a" + i,
    y: 0,
    s: 1,
    t: i,
  }));
  expect(submitReady(many, 2)).toBe("ready");
});

test("an inconclusive deviceless BIO paper points to a BIO instrument", () => {
  const v = view(career());
  const qs = topics(true);
  const bio = qs.findIndex(
    (t, q) => t.mode === 2 && pilot[q].key.startsWith("BIO"),
  );
  v.lab.devices = [];
  v.lab.cash = b.cash * 4;
  v.t = yearEnd(1930);
  v.available = [bio];
  v.papers.push(paper(bio, 0.5) as never);
  const advice = deviceAdvice(v, legalActions(v));
  expect(advice?.reason).toBe("missing");
  expect(fits(advice!.buy.i!, 2, "BIO", 0)).toBe(true);
});
