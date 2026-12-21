import { describe, expect, test } from "vitest";
import { runwayTone } from "../apps/web/src/game/runwayTone";
import {
  chartLayout,
  counterText,
  journalGate,
  plain,
  spendShare,
  staircaseMove,
  staircaseStep,
} from "../apps/web/src/ui/grafik/projectModel";
import { evidenceLevel } from "../apps/web/src/game/selectors";

describe("evidence staircase", () => {
  test("maps every ladder level to its step, lowest first", () => {
    expect(staircaseStep("insufficient")).toBe(0);
    expect(staircaseStep("inconclusive")).toBe(1);
    expect(staircaseStep("preliminary")).toBe(2);
    expect(staircaseStep("strong")).toBe(3);
    expect(staircaseStep("reproducible")).toBe(4);
    expect(staircaseStep("verified")).toBe(5);
  });

  test("a contradicting result is off the stairs, not on a step", () => {
    expect(staircaseStep("contradicts")).toBeNull();
  });

  test("the pawn can move down as well as up", () => {
    expect(staircaseMove("strong", "preliminary")).toBe("down");
    expect(staircaseMove("preliminary", "contradicts")).toBe("down");
    expect(staircaseMove("insufficient", "preliminary")).toBe("up");
    expect(staircaseMove("contradicts", "insufficient")).toBe("up");
    expect(staircaseMove("strong", "strong")).toBe("same");
    expect(staircaseMove(null, "strong")).toBe("same");
  });

  test("a new reading can drop the level computed from the data", () => {
    const steady = [0.95, 1.05, 1.0, 0.98].map((y, i) => ({ t: i, y, s: 0.1, g: "own" }));
    const before = evidenceLevel(steady);
    const after = evidenceLevel([...steady, { t: 9, y: -3, s: 0.1, g: "own" }]);
    expect(staircaseStep(before)!).toBeGreaterThan(staircaseStep(after) ?? -1);
    expect(staircaseMove(before, after)).toBe("down");
  });
});

describe("runway colour thresholds", () => {
  test("red at two weeks or less", () => {
    expect(runwayTone(0)).toBe("danger");
    expect(runwayTone(1)).toBe("danger");
    expect(runwayTone(2)).toBe("danger");
  });
  test("amber from three to six weeks", () => {
    expect(runwayTone(3)).toBe("warn");
    expect(runwayTone(6)).toBe("warn");
  });
  test("green at seven weeks or more and when nothing is spent", () => {
    expect(runwayTone(7)).toBe("ok");
    expect(runwayTone(77)).toBe("ok");
    expect(runwayTone(null)).toBe("ok");
  });
});

describe("journal submission gate", () => {
  test("disabled with a reason before the first reading", () => {
    expect(journalGate({ status: "active", readings: 0, canSubmit: false })).toBe("noReadings");
  });
  test("other blocks and the open state", () => {
    expect(journalGate({ status: "active", readings: 2, canSubmit: false })).toBe("blocked");
    expect(journalGate({ status: "paused", readings: 2, canSubmit: false })).toBe("inactive");
    expect(journalGate({ status: "active", readings: 3, canSubmit: true })).toBeNull();
  });
});

describe("display helpers", () => {
  test("Grafik text drops circumflex letters", () => {
    expect(plain("1. Prizma tezgâhı")).toBe("1. Prizma tezgahı");
    expect(plain("Tarihî referans")).toBe("Tarihi referans");
    expect(plain("ÂÎÛÔ âîûô")).toBe("AIUO aiuo");
  });
  test("counters stop at 9+", () => {
    expect(counterText(6)).toBe("6");
    expect(counterText(12)).toBe("9+");
  });
  test("budget share is clamped", () => {
    expect(spendShare(50, 100)).toBe(0.5);
    expect(spendShare(150, 100)).toBe(1);
    expect(spendShare(undefined, 100)).toBe(0);
    expect(spendShare(10, null)).toBe(0);
  });
  test("chart keeps H1 above H0 and marks shared readings", () => {
    const { points, h1, h0 } = chartLayout(
      [
        { t: 1, y: 0.5, s: 0.2, g: "own" },
        { t: 2, y: 1.2, s: 0.3, g: "common" },
      ],
      660,
      220,
    );
    expect(h1).toBeLessThan(h0);
    expect(points).toHaveLength(2);
    expect(points[1].shared).toBe(true);
    expect(points[0].top).toBeLessThan(points[0].bottom);
    expect(points[0].x).toBeLessThan(points[1].x);
  });
});
