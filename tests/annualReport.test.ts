import { describe, expect, test } from "vitest";
import type { Paper } from "../packages/contracts";
import {
  createWorld,
  lastWeek,
  legalActions,
  literatureLag,
  projectView,
  serialize,
  step,
  yearAt,
  yearEnd,
  type View,
} from "../packages/engine";
import {
  annualReport,
  paperKnownWeek,
  yearWeekBounds,
} from "../apps/web/src/game/annualReport";

describe("annualReport (Phase A · Annual Science Report)", () => {
  test("year boundaries partition weeks with zero gaps and zero overlaps", () => {
    for (let year = 1900; year <= 1915; year++) {
      const b = yearWeekBounds(year, lastWeek, false);
      expect(yearAt(b.start)).toBe(year);
      expect(yearAt(b.end)).toBe(year);
      if (year > 1900) {
        const prev = yearWeekBounds(year - 1, lastWeek, false);
        expect(prev.end + 1).toBe(b.start);
      }
    }
  });

  test("reconciles opening, inflows, outflows and closing cash across years without leaking forecast", () => {
    const w = createWorld("ar-finance", 1, true, true, [0]);
    step(w, { type: "delegate", i: 1902, m: 0, x: 1, n: 120 });
    const v = projectView(w, 0);
    const acts = legalActions(v);
    const currentYear = yearAt(v.t);

    let prevClosing: number | null = null;
    for (let y = 1900; y <= currentYear; y++) {
      const r = annualReport(v, acts, y);
      expect(r.finance.opening + r.finance.inflows - r.finance.outflows).toBe(
        r.finance.closing,
      );
      if (prevClosing !== null) {
        expect(r.finance.opening).toBe(prevClosing);
      }
      prevClosing = r.finance.closing;
      if (y === 1900) {
        expect(r.previousYear).toBeNull();
      } else {
        expect(r.previousYear?.year).toBe(y - 1);
      }
      if (y < currentYear) {
        expect(r.bounds.isArchive).toBe(true);
        expect(r.risk).toBeNull();
        expect(r.nextDecisions).toEqual([]);
      }
    }
    expect(prevClosing).toBe(v.lab.cash);
  });

  test("week-by-week advance and bulk advance produce identical annual reports and zero state mutation", () => {
    const w1 = createWorld("ar-parity", 1, true, true, [0]);
    const w2 = createWorld("ar-parity", 1, true, true, [0]);
    const target = yearEnd(1901) + 5;
    for (let i = 0; i < target; i++) step(w1);
    for (let i = 0; i < target; i++) step(w2);

    const v1 = projectView(w1, 0);
    const v2 = projectView(w2, 0);
    const acts1 = legalActions(v1);
    const acts2 = legalActions(v2);

    const before = serialize(w2);
    // Open report 10 times on w2, 0 times before comparing on w1
    for (let i = 0; i < 10; i++) {
      annualReport(v2, acts2, 1900);
      annualReport(v2, acts2, 1901);
    }
    expect(serialize(w2)).toBe(before);
    expect(annualReport(v1, acts1, 1900)).toEqual(annualReport(v2, acts2, 1900));
    expect(annualReport(v1, acts1, 1901)).toEqual(annualReport(v2, acts2, 1901));
  });

  test("prior-year paper verified this year counts as this year's verification without recounting new papers", () => {
    const w = createWorld("ar-verif", 1, true, true, [0]);
    const end1901 = yearEnd(1901);
    while (w.t < end1901) step(w);
    const v = projectView(w, 0);
    const acts = legalActions(v);

    const own1900: Paper = {
      t: 20,
      a: 0,
      q: 0,
      j: 0,
      p: 0.92,
      groups: 1,
      refs: [],
      verification: false,
    };
    const rivalVerif1901: Paper = {
      t: yearEnd(1900) + 10,
      a: 1,
      q: 0,
      j: 1,
      p: 0.96,
      groups: 2,
      refs: ["0/0"],
      verification: true,
    };
    const view: View = { ...v, papers: [own1900, rivalVerif1901] };

    const r1900 = annualReport(view, acts, 1900);
    const r1901 = annualReport(view, acts, 1901);

    expect(r1900.science.ownPapers).toHaveLength(1);
    expect(r1900.science.externalVerifications).toHaveLength(0);

    // In 1901: 0 new own papers, 1 external verification flagged as priorYear.
    expect(r1901.science.ownPapers).toHaveLength(0);
    expect(r1901.science.externalVerifications).toHaveLength(1);
    expect(r1901.science.externalVerifications[0].priorYear).toBe(true);
  });

  test("rival paper arriving after year-end does not leak into the earlier archive year", () => {
    const w = createWorld("ar-lag", 1, true, true, [0]);
    const target = yearEnd(1901);
    while (w.t < target) step(w);
    const v = projectView(w, 0);
    const acts = legalActions(v);

    const lag = literatureLag(v.edition === 2, 1900);
    // Published on the final week of 1900, so it arrives in 1901.
    const lateRival: Paper = {
      t: yearEnd(1900),
      a: 1,
      q: 0,
      j: 0,
      p: 0.9,
      groups: 2,
      refs: [],
      verification: false,
    };
    expect(lag).toBeGreaterThan(0);
    expect(yearAt(paperKnownWeek(v, lateRival))).toBe(1901);

    const view: View = { ...v, papers: [lateRival] };
    expect(annualReport(view, acts, 1900).people.rivalPapers).toHaveLength(0);
    expect(annualReport(view, acts, 1901).people.rivalPapers).toHaveLength(1);
  });

  test("2026 closing year marks isClosing and keeps report read-only", () => {
    const w = createWorld("ar-2026", 1, true, true, [0]);
    // Simulate a finished career at the final week of 2026.
    const v = projectView(w, 0);
    const closingView: View = { ...v, t: lastWeek, over: true };
    const r = annualReport(closingView, [], 2026);
    expect(r.bounds.year).toBe(2026);
    expect(r.bounds.isClosing).toBe(true);
    expect(r.bounds.end).toBe(lastWeek);
    expect(r.risk).toBeNull();
    expect(r.nextDecisions).toEqual([]);
  });
});
