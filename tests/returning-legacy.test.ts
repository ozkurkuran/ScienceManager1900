import { describe, expect, test } from "vitest";
import {
  createWorld,
  enableHistory,
  keepsakes,
  LEGACY,
  legacyFund,
  readLegacy,
  restore,
  serialize,
  setLegacy,
  setScenario,
  step,
  STUDENT_POST,
  studentFee,
} from "../packages/engine";

const legacy = (kind: (typeof keepsakes)[number]) => ({ kind, lab: "Eski Kurum", year: 1937 });
function career(kind?: (typeof keepsakes)[number]) {
  const w = createWorld("legacy", 1, true, true, [0]);
  setScenario(w, "standard");
  enableHistory(w);
  if (kind) setLegacy(w, legacy(kind));
  return w;
}

describe("legacy", () => {
  test("each keepsake changes only its own small thing", () => {
    const plain = career().labs[0];
    for (const kind of keepsakes) {
      const l = career(kind).labs[0];
      expect(l.institute.people[0].skill - plain.institute.people[0].skill).toBe(kind === "notebook" ? LEGACY.notebook : 0);
      expect(l.rep - plain.rep).toBe(kind === "letter" ? LEGACY.letter : 0);
      expect(l.institute.people[STUDENT_POST].skill - plain.institute.people[STUDENT_POST].skill).toBe(
        kind === "student" ? LEGACY.student : 0,
      );
      expect(l.cash - plain.cash).toBe(kind === "fund" ? legacyFund : kind === "student" ? studentFee : 0);
      expect(l.ledger).toEqual([[0, "opening", l.cash]]);
      expect(l.staff).toEqual(plain.staff);
    }
    expect(legacyFund).toBeLessThan(plain.cash * 0.1);
  });

  test("survives saving and loading, week by week", () => {
    for (const kind of keepsakes) {
      const w = career(kind);
      for (let i = 0; i < 6; i++) step(w);
      const saved = serialize(w);
      const again = restore(saved);
      expect(again.legacy).toEqual(legacy(kind));
      expect(again.labs[0]).toEqual(w.labs[0]);
      expect(serialize(again)).toBe(saved);
    }
  });

  test("malformed inheritances are refused, also inside a save", () => {
    const good = legacy("fund");
    const bad: unknown[] = [
      null,
      {},
      "fund",
      { ...good, kind: "gold" },
      { ...good, lab: "" },
      { ...good, lab: " x" },
      { ...good, lab: "x".repeat(41) },
      { ...good, lab: "a\nb" },
      { ...good, year: 1899 },
      { ...good, year: 1950.5 },
      { ...good, extra: 1 },
      { kind: "fund", lab: "x" },
    ];
    for (const value of bad) expect(() => readLegacy(value), JSON.stringify(value)).toThrow("Legacy");
    const saved = JSON.parse(serialize(career("fund")));
    expect(() => restore(JSON.stringify({ ...saved, legacy: { ...saved.legacy, kind: "gold" } }))).toThrow();
  });

  test("only one, only before the first week, only in a solo career", () => {
    expect(() => setLegacy(career("fund"), legacy("letter"))).toThrow("Legacy");
    const started = career();
    step(started);
    expect(() => setLegacy(started, legacy("letter"))).toThrow("Legacy");
    expect(() => setLegacy(createWorld("two", 2, true), legacy("letter"))).toThrow("Legacy");
  });
});
