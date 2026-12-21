import { test, expect } from "vitest";
import type { Paper } from "../packages/contracts";
import { citationIndex } from "../apps/web/src/game/citationIndex";

test("citation links distinguish institutes, count each citing paper once and skip hidden papers", () => {
  const first: Paper = {
    a: 0,
    q: 1,
    t: 2,
    j: 0,
    p: 0.5,
    groups: 1,
    refs: [],
    verification: false,
  };
  const second = { ...first, a: 1, t: 3, refs: ["0/1", "0/1", "2/5"] };
  const third = { ...first, q: 2, t: 4, refs: ["0/1", "1/1"] };
  const index = citationIndex([third, second, first]);
  expect(index.get("0/1")?.citing).toEqual([third, second]);
  expect(index.get("1/1")?.sources).toEqual([first]);
  expect(index.get("1/1")?.citing).toEqual([third]);
  expect(index.get("0/2")?.sources).toEqual([first, second]);
  expect(index.has("2/5")).toBe(false);
});
