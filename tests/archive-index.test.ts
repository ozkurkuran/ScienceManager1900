import { expect, test } from "vitest";
import catalog from "../packages/content/archive-index.json";
import audit from "../docs/archive-audit.json";
import files from "../packages/content/dossiers.json";
import { pilot } from "../packages/content";

test("every archive record has an explicit role and resolvable references", () => {
  const rows = catalog.records;
  expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  expect(rows.filter((r) => r.kind !== "physics")).toHaveLength(
    audit.tables.records + audit.tables.scenarios,
  );
  expect(rows.filter((r) => r.kind === "physics").map((r) => r.id)).toEqual(
    files.physics.map((r) => r.id),
  );
  expect(rows.filter((r) => r.kind !== "physics" && !r.refs.length)).toEqual(
    [],
  );
  expect(
    rows.filter(
      (r) => !r.title || r.refs.some((k) => !Object.hasOwn(catalog.sources, k)),
    ),
  ).toEqual([]);
  expect(Object.keys(catalog.sources)).toHaveLength(audit.tables.sources);
  expect(rows.filter((r) => r.kind === "candidate").map((r) => r.id)).toEqual(
    audit.candidates,
  );
  expect(
    rows
      .filter((r) => r.kind === "precursor")
      .every((r) => r.period === "1800-1899"),
  ).toBe(true);
  const keys = new Set(pilot.map((t) => t.key));
  expect(rows.filter((r) => r.topic && !keys.has(r.topic))).toEqual([]);
  expect(
    Object.fromEntries(
      rows.filter((r) => r.kind === "topic").map((r) => [r.topic, r.id]),
    ),
  ).toEqual(
    Object.fromEntries(
      Object.entries(files.dossiers).map(([key, value]) => [key, value.id]),
    ),
  );
  expect(Object.values(audit.files).filter((r) => !r.role)).toEqual([]);
});
