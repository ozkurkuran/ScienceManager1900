import { expect, test } from "vitest";
import { disciplines, fields, names, pilot } from "../packages/content";
import type { Project, Scientist } from "../packages/contracts";
import {
  affinity,
  createWorld,
  fieldPoints,
  jointField,
  kinship,
  kinshipNoise,
  kinshipSpeed,
  learningRate,
  nearbyBonus,
  neighbours,
  recordFieldWeek,
  relatedExperience,
  researchRate,
  researchScale,
  specialties,
  specializationPoints,
} from "../packages/engine";

const topic = (field: string) =>
  pilot.findIndex((t) => t.key.startsWith(field));
const project = (field: string, status = "published") =>
  ({ q: topic(field), status, data: [], team: [] }) as unknown as Project;
const career = (field: string) =>
  createWorld("kin", 1, true, true, [fields.indexOf(field)]).labs[0];
const person = (points: Record<string, number>): Scientist =>
  ({
    id: 3,
    skill: 10,
    trait: 0,
    fieldPoints: disciplines.map((code) => points[code] ?? 0),
  }) as unknown as Scientist;

test("22 fields: starting five first, every field named", () => {
  expect(disciplines).toHaveLength(22);
  expect(disciplines.slice(0, 5)).toEqual(fields);
  for (const code of disciplines) expect(names[code]).toMatch(/.+\|.+/);
});

test("affinity is symmetric and follows research paths", () => {
  for (const a of disciplines) {
    expect(affinity(a, a)).toBe(1);
    for (const b of disciplines) {
      expect(affinity(a, b)).toBe(affinity(b, a));
      expect(affinity(a, b)).toBeGreaterThan(0);
    }
  }
  // Physics leads to electronics and materials, then on to nanotechnology.
  expect(affinity("PHY", "EEE")).toBeGreaterThan(affinity("PHY", "MSE"));
  expect(affinity("MSE", "NAN")).toBeGreaterThan(affinity("PHY", "NAN"));
  expect(affinity("PHY", "NAN")).toBeGreaterThan(affinity("BIO", "EEE"));
  // Biology sits next to medicine; mathematics leads to computing and AI.
  expect(affinity("BIO", "MED")).toBeGreaterThanOrEqual(0.8);
  expect(neighbours("MAT")[0]).toBe("CSE");
  expect(affinity("CSE", "AIM")).toBeGreaterThan(affinity("MAT", "AIM"));
  expect(affinity("BIO", "EEE")).toBeLessThan(0.25);
});

test("a lab keeps its edge along a path and loses it when scattered", () => {
  const l = career("PHY");
  l.projects = [project("PHY")];
  expect(kinship(l, "PHY")).toBe(1);
  expect(kinshipSpeed(1)).toBeCloseTo(1.15);
  expect(kinshipNoise(1)).toBeCloseTo(0.9);
  // Close fields: biology and medicine fit, biology and mathematics do not.
  const bio = career("BIO");
  bio.projects = [project("BIO")];
  expect(kinship(bio, "MED")).toBeCloseTo(0.8);
  expect(kinship(bio, "MAT")).toBeLessThan(0.25);
  expect(kinshipSpeed(kinship(bio, "MED"))).toBeGreaterThan(1.05);
  expect(kinshipSpeed(kinship(bio, "MAT"))).toBeLessThan(0.97);
  // A detour into a distant field costs part of the edge, a return restores it.
  bio.projects = [project("BIO"), project("MAT"), project("MAT")];
  const detour = kinship(bio, "BIO");
  expect(detour).toBeLessThan(0.6);
  bio.projects.push(project("BIO"), project("BIO"), project("BIO"));
  expect(kinship(bio, "BIO")).toBeGreaterThan(detour + 0.2);
  // Moving to a close field keeps nearly all of it.
  bio.projects = [project("BIO"), project("BIO"), project("MED")];
  expect(kinship(bio, "BIO")).toBeGreaterThan(0.9);
});

test("published work carries experience into nearby fields only", () => {
  const l = career("BIO");
  l.projects = [project("BIO"), project("BIO"), project("BIO")];
  // Three biology papers: 3 × 0.8 × 0.5 = 1.2 → one level in medicine.
  expect(relatedExperience(l, "MED")).toBe(1);
  expect(relatedExperience(l, "MAT")).toBe(0);
  const med = researchRate(l, topic("MED"), []);
  const mat = researchRate(l, topic("MAT"), []);
  expect(med.related).toBe(1);
  expect(mat.related).toBe(0);
  expect(med.kinship).toBeGreaterThan(mat.kinship);
  // Unpublished work does not count.
  l.projects = [project("BIO", "review"), project("BIO", "review")];
  expect(relatedExperience(l, "MED")).toBe(0);
});

test("joint papers credit the nearby field and widen the institute", () => {
  const medic = person({ MED: specializationPoints });
  const coder = person({ CSE: specializationPoints });
  expect(jointField("BIO", [medic], specialties)).toBe("MED");
  // A distant specialist does not make a joint paper.
  expect(jointField("BIO", [coder], specialties)).toBe("");
  const l = career("BIO");
  const joint = { ...project("BIO"), joint: disciplines.indexOf("MED") };
  l.projects = [joint];
  expect(relatedExperience(l, "MED")).toBe(1);
  expect(researchScale(l)).toEqual({ teamLimit: 4, grantFactor: 1.1 });
});

test("specialists of nearby fields help a team, distant ones barely", () => {
  const medic = person({ MED: specializationPoints });
  const coder = person({ CSE: specializationPoints });
  const bio = fields.indexOf("BIO");
  expect(nearbyBonus(medic, bio)).toBeGreaterThanOrEqual(7);
  expect(nearbyBonus(coder, bio)).toBeLessThanOrEqual(1);
});

test("later fields learn and record progress without breaking old arrays", () => {
  const nano = disciplines.indexOf("NAN");
  const p = {
    ...person({}),
    fieldPoints: [0, 0, 0, 0, 0],
    fieldWeeks: [0, 0, 0, 0, 0],
    weeks: 0,
  } as Scientist;
  expect(learningRate(p, nano)).toBeGreaterThan(0);
  recordFieldWeek(p, nano);
  expect(fieldPoints(p, nano)).toBe(learningRate(p, nano));
  expect(p.fieldWeeks![nano]).toBe(1);
  expect(Number.isNaN(fieldPoints(p, nano))).toBe(false);
});
