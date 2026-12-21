import { test, expect } from "vitest";
import {
  createWorld,
  step,
  member,
  projectView,
  legalActions,
  floorTiles,
  route,
  distance,
  serialize,
  restore,
  floorRate,
  validateCommand,
  staffWeek,
} from "../packages/engine";

test("walking routes go around instruments and reject sealed destinations", () => {
  const a = { x: 0, y: 0 },
    b = { x: 2, y: 0 };
  expect(route([a, b], a, b)).toEqual([]);
  const path = route(
    [a, b, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    a,
    b,
  );
  expect(path).toHaveLength(5);
  expect(path.slice(1).every((p, i) => distance(p, path[i]) === 1)).toBe(true);
});
test("orders, named project leads and desk efficiency survive career replay", () => {
  const w = createWorld("floor", 1, true, true),
    l = w.labs[0];
  const view = () => projectView(w, 0);
  const action = legalActions(view()).find(
    (a) => a.type === "open" && a.d! >= 0,
  )!;
  const tile = floorTiles(l).find(
    (a) => distance(a, l.devices[action.d!]) === 1,
  )!;
  const i = l.staff[0],
    desk = { type: "desk", i, ...tile };
  expect(validateCommand(view(), { ...desk, x: -1 })).toBe(false);
  expect(validateCommand(view(), { ...desk, i: 987 })).toBe(false);
  step(w, desk);
  step(w, { ...action, i });
  expect(floorRate(l, l.projects[0])).toBe(1.05);
  expect(validateCommand(view(), { ...action, i })).toBe(false);
  step(w, { type: "walk", i, ...floorTiles(l).at(-1)! });
  expect(floorRate(l, l.projects[0])).toBeLessThan(1.05);
  expect(serialize(restore(serialize(w)))).toBe(serialize(w));
  step(w);
  expect(member(l.institute, i).waypoint).toBeUndefined();
  expect(member(restore(serialize(w)).labs[0].institute, i).desk).toEqual(tile);
});
test("tired staff recover at personal desks", () => {
  const w = createWorld("rest", 1, true, true),
    l = w.labs[0],
    s = member(l.institute, 0);
  s.fatigue = 32;
  s.motivation = 50;
  step(w, { type: "desk", i: 0, ...floorTiles(l)[0] });
  staffWeek(w, l, new Set(), () => {});
  expect([s.fatigue, s.motivation]).toEqual([20, 51]);
});
test("crew sharing one instrument exchange notes at adjacent desks", () => {
  const w = createWorld("floor", 1, true, true),
    l = w.labs[0];
  const actions = () => legalActions(projectView(w, 0));
  const open = actions().find((a) => a.type === "open" && a.d! >= 0)!;
  step(w, { ...open, i: 0 });
  if (l.staff.length < 2)
    step(
      w,
      actions().find((a) => a.type === "hire" || a.type === "recruit")!,
    );
  const i = l.staff[1];
  step(
    w,
    actions().find((a) => a.type === "assign" && a.i === i)!,
  );
  const a = floorTiles(l)[0],
    b = floorTiles(l).find((t) => distance(a, t) === 1)!;
  step(w, { type: "desk", i: 0, ...a });
  expect(validateCommand(projectView(w, 0), { type: "desk", i, ...a })).toBe(
    false,
  );
  step(w, { type: "desk", i, ...b });
  w.t = 1;
  const s = member(l.institute, 0);
  s.motivation = 60;
  staffWeek(w, l, new Set([0, i]), () => {});
  expect(s.motivation).toBe(61);
});
