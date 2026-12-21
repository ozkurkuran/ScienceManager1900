import { expect, test } from "vitest";
import { createWorld, projectView, step } from "../packages/engine";
import {
  comparison,
  contributions,
  inboxCategories,
  periodReport,
  upcoming,
} from "../apps/web/src/game/design";
import { standings } from "../packages/engine";

const pick = (s: string) => s.split("|")[0];
const topic = (q: number) => "Q" + q;
const academy = () => createWorld("1900", 1, true, true, [0]);

test("upcoming dates are in the future, sorted, and include the prize jury", () => {
  const w = academy();
  for (let i = 0; i < 3; i++) step(w);
  const v = projectView(w, 0);
  const items = upcoming(v, pick, topic);
  expect(items.length).toBeGreaterThan(0);
  expect(items.every((u) => u.t > v.t)).toBe(true);
  expect(items.map((u) => u.t)).toEqual([...items.map((u) => u.t)].sort((a, z) => a - z));
  expect(items.some((u) => u.key === "jury")).toBe(true);
});

test("every inbox item falls in at least one category or is plain research", () => {
  const w = academy();
  for (let i = 0; i < 20; i++) step(w);
  const v = projectView(w, 0);
  for (const n of v.lab.inbox) {
    const c = inboxCategories(v, n);
    if (n.source !== v.lab.id) expect(c.has("rivals")).toBe(true);
    if (n.kind === "broken") expect(c.has("decision")).toBe(true);
  }
});

test("plan against actual reconciles with the ledger", () => {
  const w = academy();
  for (let i = 0; i < 10; i++) step(w);
  const v = projectView(w, 0);
  const r = periodReport(v, 4);
  const ledger = v.lab.ledger
    .filter(([t]) => t > v.t - 4 && t <= v.t)
    .reduce((s, [, , n]) => s + n, 0);
  expect(r.income + r.spend).toBe(ledger);
  for (const weeks of [4, 13, 52]) {
    const overhead = periodReport(v, weeks).rows.find((x) => x.kind === "overhead")!;
    expect(overhead.planned).toBeLessThan(0);
    expect(overhead.actual).toBe(overhead.planned);
  }
});

test("end comparison ranks every known institute from public papers only", () => {
  const v = projectView(academy(), 0);
  const rows = comparison(v, standings(v.papers));
  expect(rows.map((r) => r.rank)).toEqual(rows.map((_, i) => i + 1));
  expect(rows.some((r) => r.lab === v.lab.id)).toBe(true);
  expect(contributions(v)).toEqual([]);
});
