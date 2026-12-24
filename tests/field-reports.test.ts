import { routeStart } from "../packages/content/routes";
import { expect, test } from "vitest";
import {
  createWorld,
  fieldOf,
  historicalProfiles,
  legalActions,
  parentOf,
  projectView,
  restore,
  serialize,
  step,
  unlockYear,
  yearEnd,
} from "../packages/engine";
import {
  disciplines,
  expansionStart,
  pilot,
  researchQuestions,
} from "../packages/content";

const NAN = disciplines.indexOf("NAN");
const career = (seed = "expansion") => createWorld(seed, 1, true, true, [0]);
// Available from the first week, so a hire replays from a fresh save.
const nanoResearcher = historicalProfiles.find(
  (p) => p.source === "NAN" && p.start === 1900,
)!;

function hire(id: number, seed?: string) {
  const w = career(seed);
  const recruit = legalActions(projectView(w, 0)).find(
    (c) => c.type === "recruit" && c.d === id,
  );
  expect(recruit).toBeDefined();
  step(w, recruit!);
  return w;
}

test("expansion topics are complete, dated and ordered after their parents", () => {
  const added = pilot.slice(expansionStart,routeStart);
  const expansionOnly = added.filter((_, i) => fieldOf(expansionStart + i, true) >= 5);
  const foundingAdded = added.filter((_, i) => fieldOf(expansionStart + i, true) < 5);
  expect(expansionOnly.length).toBeGreaterThan(300);
  expect(foundingAdded).toHaveLength(497);
  expect(new Set(pilot.map((p) => p.key)).size).toBe(pilot.length);
  const codes = new Set(
    added
      .map((_, i) => fieldOf(expansionStart + i, true))
      .filter((f) => f >= 5),
  );
  expect(codes.size).toBe(disciplines.length - 5);
  // Existing expansion topics keep their original contiguous block at expansionStart.
  for (let i = 0; i < expansionOnly.length; i++) {
    expect(fieldOf(expansionStart + i, true)).toBeGreaterThanOrEqual(5);
  }
  // Founding topics are appended at the very end, preserving every earlier index.
  for (let i = expansionOnly.length; i < added.length; i++) {
    expect(fieldOf(expansionStart + i, true)).toBeLessThan(5);
  }
  added.forEach((topic, i) => {
    const q = expansionStart + i;
    expect(researchQuestions[topic.key].split("|")).toHaveLength(2);
    const year = unlockYear(q, true);
    expect(year).toBeGreaterThanOrEqual(1900);
    expect(year).toBeLessThanOrEqual(2026);
    const parent = parentOf(q, true);
    if (parent >= 0) expect(unlockYear(parent, true)).toBeLessThanOrEqual(year);
  });
});

test("every expansion field has researchers who can open it", () => {
  for (const code of disciplines.slice(5))
    expect(
      historicalProfiles.filter((p) => p.fields.includes(code)).length,
    ).toBeGreaterThanOrEqual(5);
  expect(new Set(historicalProfiles.map((p) => p.id)).size).toBe(
    historicalProfiles.length,
  );
});

test("an expansion field opens only when its specialist is hired", () => {
  const before = career();
  expect(
    projectView(before, 0).available.some((q) => fieldOf(q, true) === NAN),
  ).toBe(false);
  const w = hire(nanoResearcher.id);
  expect(w.labs[0].openFields).toContain(NAN);
  const open = projectView(w, 0).available.filter(
    (q) => fieldOf(q, true) === NAN,
  );
  expect(open.length).toBeGreaterThan(0);
  expect(open.every((q) => q >= expansionStart)).toBe(true);
  const copy = restore(serialize(w));
  expect(copy.labs[0].openFields).toEqual(w.labs[0].openFields);
  expect(projectView(copy, 0).available).toEqual(projectView(w, 0).available);
});

test("rivals need an open field and classic careers retain the original candidate pool", () => {
  // Only some careers see a rival take up such a topic by 1905; this seed does.
  const w = hire(nanoResearcher.id, "expansion-c");
  step(w, { type: "delegate", i: 1905, m: 0 });
  const rivals = w.labs.slice(1);
  for(const rival of rivals) {
    for(const p of rival.projects) expect(rival.openFields).toContain(fieldOf(p.q,true));
  }
  expect(rivals.some(l=>l.projects.some(p=>p.q>=routeStart))).toBe(true);
  for(const p of w.papers.filter(p=>p.a!==0)) expect(w.labs[p.a].openFields).toContain(fieldOf(p.q,true));
  // A career without specialist hiring never sees field-report researchers.
  const classic = createWorld("classic", 1, true, true);
  classic.t = yearEnd(1990) + 1;
  expect(
    legalActions(projectView(classic, 0)).some(
      (c) => c.type === "recruit" && (c.d ?? 0) >= 600000,
    ),
  ).toBe(false);
});
