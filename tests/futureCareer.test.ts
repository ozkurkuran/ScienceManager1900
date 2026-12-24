import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { futureTopics } from "../packages/content/future";
import { futureStart, pilot } from "../packages/content";
import {
  candidates,
  canGoOn,
  CAREER_LOG_LIMIT,
  careerRoutes,
  chapterCount,
  createWorld,
  endWeek,
  futureWeek,
  HISTORY_CHAPTERS,
  isFuturePerson,
  lastWeek,
  legalActions,
  marketInventory,
  projectView,
  step,
  subspecialtyCounts,
  yearAt,
} from "../packages/engine";
import type { View } from "../packages/engine";
import type { World } from "../packages/contracts";
import { disciplines } from "../packages/content";
import { isInventedDevice, isInventedPool, offersFuture } from "../apps/web/src/features/chapters/future";
import { chapterStanding, roomYear } from "../apps/web/src/features/chapters/model";
import { nextStep } from "../apps/web/src/game/nextStep";
import { upcomingTopics } from "../apps/web/src/game/nextTopics";
import { careerEnd } from "../apps/web/src/game/selectors";
import { roomLook } from "../apps/web/src/components/roomLook";

const FIRST_PAPER_LIMIT = 120;

/** A solvent career with its first paper, set down in week `t`. */
function careerAt(t: number): World {
  const w = createWorld("future-ui", 1, true, true, [0]);
  for (let i = 0; i < FIRST_PAPER_LIMIT && !w.labs[0].features?.chapters; i++) {
    const view = projectView(w, 0);
    const acts = legalActions(view);
    const n = nextStep(view, acts);
    const type = n?.kind === "start" ? "open" : n?.kind === "submit" ? "submit" : undefined;
    step(w, acts.find((c) => c.type === "revise") ?? (type && acts.find((c) => c.type === type && n && "q" in n && c.q === n.q)));
  }
  w.t = t;
  const now = w.labs[0].features?.chapters?.now;
  if (!now) throw Error("No chapter");
  Object.assign(now, { i: HISTORY_CHAPTERS - 1, end: lastWeek });
  w.labs[0].cash = 1e9;
  return w;
}
const viewOf = (w: World): View => projectView(w, 0);

test("the choice appears in the last week of 2026 and nowhere else", () => {
  const w = careerAt(lastWeek - 1);
  expect(offersFuture(viewOf(w), undefined)).toBe(false);
  step(w);
  const v = viewOf(w);
  expect(v.over).toBe(true);
  expect(offersFuture(v, undefined)).toBe(true);
  expect(offersFuture(v, "room")).toBe(false);
  expect(offersFuture({ ...v, lab: { ...v.lab, dead: true } }, undefined)).toBe(false);
  expect(offersFuture({ ...v, campaign: undefined }, undefined)).toBe(false);
  expect(careerEnd(v)).toBe(lastWeek);
});

test("going on returns to play and opens the next chapter in the first week", () => {
  const w = careerAt(lastWeek - 1);
  step(w);
  const before = viewOf(w);
  step(w, { type: "future" });
  const v = viewOf(w);
  expect(v.over).toBe(false);
  expect(offersFuture(v, undefined)).toBe(false);
  expect(v.lab.staff).toEqual(before.lab.staff);
  expect(v.lab.institute.level).toBe(before.lab.institute.level);
  expect(careerEnd(v)).toBe(futureWeek);
  step(w);
  const s = chapterStanding(viewOf(w));
  expect(s).toMatchObject({ index: HISTORY_CHAPTERS, from: 2027, to: 2040 });
  expect(roomLook(roomYear(viewOf(w))).year).toBe(2027);
});

test("the career ends for good in the last week of 2100", () => {
  const w = careerAt(lastWeek - 1);
  step(w);
  step(w, { type: "future" });
  w.t = futureWeek - 1;
  step(w);
  const v = viewOf(w);
  expect(yearAt(v.t)).toBe(2100);
  expect(v.over).toBe(true);
  expect(canGoOn(v)).toBe(false);
  expect(offersFuture(v, undefined)).toBe(false);
  expect(endWeek(v)).toBe(v.t);
});

test("nothing invented shows before the choice", () => {
  const w = careerAt(lastWeek - 1);
  step(w);
  const v = viewOf(w);
  expect(v.available.every((q) => q < futureStart)).toBe(true);
  expect(upcomingTopics(v, 20, 50)).toEqual([]);
  expect(isInventedPool(candidates(v.lab, 2026))).toBe(false);
  const now = marketInventory(v.lab, 2026, true);
  expect(marketInventory(v.lab, 2090, true).some((model) => !now.includes(model))).toBe(true);
  expect(chapterCount(v)).toBe(HISTORY_CHAPTERS);
  const topicsIn = (future: boolean) => subspecialtyCounts(undefined, future).reduce((sum, s) => sum + s.topics, 0);
  expect(topicsIn(false)).toBeLessThan(topicsIn(true));
  for (const code of disciplines)
    for (const t of [0, Math.round(lastWeek / 2), lastWeek])
      for (const route of careerRoutes(v.lab, t, v.papers, code))
        for (const s of route.steps) {
          expect(s.specialistYear ?? 0).toBeLessThanOrEqual(2026);
          expect(s.firstTopic?.q ?? 0).toBeLessThan(futureStart);
          expect(s.specialist && isFuturePerson(s.specialist.id)).toBeFalsy();
        }
});

test("after the choice the map and the archive reach the invented years", () => {
  const w = careerAt(lastWeek - 1);
  step(w);
  step(w, { type: "future" });
  w.t += 260;
  const v = viewOf(w);
  expect(isInventedPool(candidates(v.lab, yearAt(v.t)))).toBe(true);
  expect(upcomingTopics(v, 8, 50).every((u) => u.year <= 2100)).toBe(true);
  const topics = disciplines.flatMap((code) =>
    careerRoutes(v.lab, v.t, v.papers, code).flatMap((r) => r.steps.map((s) => s.firstTopic?.q)),
  );
  expect(topics.some((q) => q !== undefined)).toBe(true);
  expect(pilot.length).toBeGreaterThan(futureStart);
});

test("the order of the invented topics never changes, because saves point to their numbers", () => {
  // Add new topics at the end and extend this check; do not replace the value.
  const keys = futureTopics.slice(0, 528).map((e) => e.key).join("\n");
  expect(createHash("sha256").update(keys).digest("hex").slice(0, 16)).toBe("a8475263a54d32db");
});

test("a career played week by week to 2100 fits in a save", () => {
  expect(CAREER_LOG_LIMIT).toBeGreaterThan(futureWeek * 3);
});

test("instruments first sold after 2026 are marked as invented", () => {
  const models = marketInventory(viewOf(careerAt(lastWeek - 1)).lab, 2026, true);
  expect(models.some(isInventedDevice)).toBe(false);
  expect(isInventedDevice(10050)).toBe(true);
  expect(isInventedDevice(0)).toBe(false);
});
