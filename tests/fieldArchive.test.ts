import { expect, test } from "vitest";
import scientists from "../packages/content/scientists.json";
import education from "../packages/content/education.json";
import { fields } from "../packages/content";

test("SCI and EDU have unique references, translated labels and valid field links", () => {
  const rows = [...scientists, ...education];
  expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  expect(scientists.length).toBeGreaterThanOrEqual(223);
  expect(education.length).toBeGreaterThanOrEqual(16);
  expect(new Set(scientists.map((p) => p.source)).size).toBe(12);
  for (const row of rows) {
    expect(row.fields.length).toBeGreaterThan(0);
    expect(row.fields.every((f) => fields.includes(f))).toBe(true);
    expect(
      ("title" in row ? row.title : row.subject).split("|").filter(Boolean),
    ).toHaveLength(2);
    for (const n of "speed" in row
      ? [row.speed, row.cost, row.quality]
      : [row.collaboration])
      expect(n >= 0 && n <= 100).toBe(true);
  }
});
test("all five fields have researchers in every period and relevant education", () => {
  const starts = new Set(scientists.map((p) => p.start));
  expect(starts.size).toBe(11);
  for (const f of fields) {
    for (const start of starts)
      expect(
        scientists.some((p) => p.fields.includes(f) && p.start === start),
      ).toBe(true);
    expect(education.some((e) => e.year <= 1900 && e.fields.includes(f))).toBe(
      true,
    );
  }
  expect(education.find((e) => e.id === "EDU-02")?.fields).toEqual(["MED"]);
  expect(scientists.find((p) => p.name === "Aziz Sancar")?.fields).toEqual([
    "BIO",
    "CHE",
  ]);
});
