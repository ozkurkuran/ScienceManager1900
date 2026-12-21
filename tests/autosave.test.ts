import { expect, test } from "vitest";
import {
  ALL_PAUSES,
  crossed,
  shouldPause,
  stopReason,
} from "../apps/web/src/game/autosave";

test("critical news is grouped for the auto-pause settings", () => {
  expect(stopReason({ kind: "broken", source: 0 }, 0)).toBe("breakdown");
  expect(stopReason({ kind: "offer", source: 0 }, 0)).toBe("decision");
  expect(stopReason({ kind: "revision", source: 0 }, 0)).toBe("decision");
  expect(stopReason({ kind: "low", source: 0 }, 0)).toBe("cash");
  expect(stopReason({ kind: "published", source: 2 }, 0)).toBe("rival");
  expect(stopReason({ kind: "bankrupt", source: 0 }, 0)).toBe("other");
});

test("only the enabled groups pause time; unexplained stops always do", () => {
  const quiet = { ...ALL_PAUSES, rival: false, breakdown: false };
  expect(shouldPause(["rival"], quiet)).toBe(false);
  expect(shouldPause(["rival", "cash"], quiet)).toBe(true);
  expect(shouldPause(["other"], quiet)).toBe(true);
  expect(shouldPause([], quiet)).toBe(true);
  expect(shouldPause(undefined, quiet)).toBe(true);
});

test("backups fall on every n-th week, also across a skipped year", () => {
  expect(crossed(12, 13, 13)).toBe(true);
  expect(crossed(13, 14, 13)).toBe(false);
  expect(crossed(1, 53, 13)).toBe(true);
  expect(crossed(1, 53, 0)).toBe(false);
});
