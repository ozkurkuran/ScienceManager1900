import { expect, test } from "vitest";
import { createWorld, legalActions, projectView, step, yearAt } from "../packages/engine";
import { openTopics, startableTopic, topicGroups, upcomingTopics } from "../apps/web/src/game/nextTopics";

const startFirst = (field: number) => {
  const w = createWorld("next-topics-" + field, 1, true, true, [field]);
  const open = legalActions(projectView(w, 0)).find((c) => c.type === "open")!;
  step(w, open);
  return { w, q: open.q! };
};

test("started topics move to their own group and leave the open list", () => {
  const { w, q } = startFirst(0);
  const v = projectView(w, 0);
  expect(openTopics(v)).not.toContain(q);
  const [[startedFirst, open], [startedSecond, started]] = topicGroups(v);
  expect([startedFirst, startedSecond]).toEqual([false, true]);
  expect(started).toEqual([q]);
  expect([...open, ...started].sort()).toEqual([...v.available].sort());
});

test("upcoming topics name the latest year they open", () => {
  const { w } = startFirst(4);
  const v = projectView(w, 0);
  const next = upcomingTopics(v);
  expect(next.length).toBeGreaterThan(0);
  for (const u of next) {
    expect(u.year).toBeGreaterThan(yearAt(v.t));
    expect(v.available).not.toContain(u.q);
  }
  // The promise holds: by that year the topic is on offer with no new papers.
  const first = next[0];
  while (yearAt(w.t) < first.year) step(w, { type: "week" });
  expect(projectView(w, 0).available).toContain(first.q);
});

test("a new career's default topic can be started with the lab it has", () => {
  // Biology lists a light-intensity topic first, which the starting microscope cannot measure.
  for (const field of [0, 1, 2, 3, 4]) {
    const w = createWorld("startable-" + field, 1, true, true, [field]);
    const v = projectView(w, 0);
    const acts = legalActions(v);
    const q = startableTopic(v, acts);
    expect(q, "field " + field).toBeDefined();
    expect(openTopics(v)).toContain(q);
    expect(acts.some((c) => c.type === "open" && c.q === q)).toBe(true);
  }
});
