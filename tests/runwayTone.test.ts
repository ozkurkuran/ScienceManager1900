import { describe, expect, test } from "vitest";
import { runwayTone } from "../apps/web/src/game/runwayTone";

describe("runwayTone", () => {
  test("two weeks or less is danger", () => {
    for (const w of [0, 1, 2]) expect(runwayTone(w)).toBe("danger");
  });
  test("three to six weeks is a warning", () => {
    for (const w of [3, 4, 5, 6]) expect(runwayTone(w)).toBe("warn");
  });
  test("seven weeks or more is fine", () => {
    for (const w of [7, 13, 200]) expect(runwayTone(w)).toBe("ok");
  });
  test("no burn means an unlimited runway", () => {
    expect(runwayTone(null)).toBe("ok");
  });
});
