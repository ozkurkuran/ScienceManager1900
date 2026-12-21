import { expect, test } from "vitest";
import { fields, pilot } from "../packages/content";
import type { Paper, Project } from "../packages/contracts";
import {
  createWorld,
  fieldsInUse,
  overhead,
  standing,
} from "../packages/engine";

const topic = (field: string) =>
  pilot.findIndex((t) => t.key.startsWith(field));
const project = (q: number) =>
  ({ q, status: "published", data: [], team: [] }) as unknown as Project;
const paper = (q: number, t: number): Paper => ({
  a: 0,
  t,
  q,
  j: 0,
  p: 0.99,
  groups: 2,
  refs: [],
  verification: false,
});

test("an institute that expands into new fields pays and is judged for them", () => {
  const lab = createWorld("grow", 1, true, true, [fields.indexOf("BIO")])
    .labs[0];
  const single = overhead(lab);
  // Opening the other fields alone costs nothing; working in them does.
  lab.projects = [project(topic("BIO"))];
  expect(fieldsInUse(lab)).toBe(1);
  expect(overhead(lab)).toBe(single);
  lab.projects.push(project(topic("PHY")), project(topic("MED")));
  expect(fieldsInUse(lab)).toBe(3);
  expect(overhead(lab)).toBeGreaterThan(single);
  // Standing compares output with the fields it came from, not the founding count.
  const t = 600;
  const oneField = [1, 2, 3].map((n) => paper(topic("BIO"), t - n));
  const threeFields = ["BIO", "PHY", "MED"].map((f, n) =>
    paper(topic(f), t - n - 1),
  );
  expect(standing(0, threeFields, t, 1)).toBeLessThan(
    standing(0, oneField, t, 1),
  );
});
