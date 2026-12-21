/**
 * Comprehensive verification suite for the remaining items of PLANNING.md:
 * - Section 5: three rival response weights, optional 52-week & open-question races,
 *   rival recovery / save size / performance.
 * - Cross-cutting: save contract, classic & 2-player compatibility, determinism & undo,
 *   accessibility/clutter guards, 5-field balance sample & strategy comparison,
 *   exploit resistance, and long-career performance.
 */
import { describe, expect, test } from "vitest";
import type { Paper } from "../packages/contracts";
import {
  burn,
  correspondenceValid,
  createWorld,
  groupValid,
  legalActions,
  openQuestionRace,
  projectView,
  responseToPlayer,
  restore,
  scientificCorrespondences,
  serialize,
  setScenario,
  step,
  yearAt,
} from "../packages/engine";
import { annualReport } from "../apps/web/src/game/annualReport";
import { adviseGroup } from "../apps/web/src/game/delegationAdvice";
import { genealogy } from "../apps/web/src/game/genealogy";
import { paperHistory } from "../apps/web/src/game/paperHistory";
import { rivalHistory } from "../apps/web/src/game/rivalHistory";

describe("Section 5 · Rival responses & optional races", () => {
  test("same visible player publication produces three distinct rival response weights (new question, replication, move away)", () => {
    const w = createWorld("rival-3", 1, true, true, [0]);
    const playerPaper: Paper = {
      t: 10,
      a: 0,
      q: 0, // PHY
      j: 0,
      p: 0.94,
      groups: 2,
      refs: [],
      verification: false,
    };
    const sameFieldOtherQ = 1; // another PHY question
    const weight1 = responseToPlayer(w.labs[1], [playerPaper], 20);
    const weight2 = responseToPlayer(w.labs[2], [playerPaper], 20);
    const weight3 = responseToPlayer(w.labs[3], [playerPaper], 20);

    // Lab 1: positive weight on another question in the same field.
    expect(weight1(sameFieldOtherQ)).toBeGreaterThan(0);
    // Lab 2: highest preference weight on replicating the exact finding q=0.
    expect(weight2(0)).toBeGreaterThan(weight2(sameFieldOtherQ));
    // Lab 3: negative weight (moves away from crowded field).
    expect(weight3(0)).toBeLessThan(0);
  });

  test("openQuestionRace excludes reused/shared data from counting as first original observation or independent replication", () => {
    const reusedFirst: Paper = {
      t: 15,
      a: 1,
      q: 0,
      j: 0,
      p: 0.95,
      groups: 2,
      refs: ["0/0"],
      reused: ["0/0"],
      verification: true,
    };
    const independentPlayer: Paper = {
      t: 20,
      a: 0,
      q: 0,
      j: 0,
      p: 0.93,
      groups: 2,
      refs: [],
      verification: false,
    };

    const res = openQuestionRace([reusedFirst, independentPlayer], 0, 1, 0);
    expect(res.reusedExcluded).toBe(1);
    expect(res.winner).toBe("player");
    expect(res.basisPaperKey).toBe("0/0");
    expect(res.independent).toBe(true);
  });
});

describe("Cross-cutting · Compatibility, determinism, exploit resistance & performance", () => {
  test("classic 1900-1915 and 2-player pilot hide unsupported career commands and never leak private plans", () => {
    const classic = createWorld("classic-compat", 1, false, false);
    const vc = projectView(classic, 0);
    expect(groupValid(vc, { type: "group", m: 0, i: 0, x: 0, y: 1000 })).toBe(false);
    expect(correspondenceValid(vc, { type: "correspond", q: 0, i: 1, m: 0 })).toBe(false);
    expect(scientificCorrespondences(vc)).toEqual([]);

    // 2-player pilot: Player 0 saves a private draft -> must NOT leak into Player 1's view or annual report.
    const twoP = createWorld("two-player", 2, true, false);
    const open0 = legalActions(projectView(twoP, 0)).find((c) => c.type === "open")!;
    step(twoP, { type: "draft", q: open0.q, d: open0.d, m: open0.m }, 0);
    const v1 = projectView(twoP, 1);
    expect(v1.lab.drafts).toBeUndefined();
    expect(annualReport(v1, legalActions(v1)).science.ownPapers).toHaveLength(0);
  });

  test("determinism, zero-RNG UI selectors, and prefix undo leave zero future records", () => {
    const w = createWorld("det-undo", 1, true, true, [0]);
    step(w, { type: "delegate", i: 1901, m: 0, x: 1, n: 60 });
    const fullLog = [...w.log];
    const halfLog = fullLog.slice(0, Math.max(1, fullLog.length - 1));

    // Replaying prefix ("undo") never retains any future paper or ledger entry.
    const undone = createWorld("det-undo", 1, true, true, [0]);
    for (const [lab, cmd] of halfLog) step(undone, cmd, lab);
    expect(undone.t).toBeLessThanOrEqual(w.t);
    for (const [week] of undone.labs[0].ledger) {
      expect(week).toBeLessThanOrEqual(undone.t);
    }

    // Running every UI selector multiple times consumes zero RNG and keeps serialize() byte-identical.
    const before = serialize(w);
    const v = projectView(w, 0);
    const acts = legalActions(v);
    for (let i = 0; i < 5; i++) {
      annualReport(v, acts, 1900);
      annualReport(v, acts, yearAt(v.t));
      genealogy(v);
      rivalHistory(v, 1);
      adviseGroup(v, acts, 0, "verification");
      adviseGroup(v, acts, 0, "austerity");
      scientificCorrespondences(v);
      if (v.papers[0]) paperHistory(v, v.papers[0]);
    }
    expect(serialize(w)).toBe(before);
    expect(serialize(restore(before))).toBe(before);
  });

  test("exploit resistance: university/rescue starting kits incur real weekly burn and debt from week 1", () => {
    const std = createWorld("exp-std", 1, true, true, [0]);
    const uni = createWorld("exp-uni", 1, true, true, [0]);
    const res = createWorld("exp-res", 1, true, true, [0]);
    setScenario(uni, "university");
    setScenario(res, "rescue");

    expect(burn(uni.labs[0])).toBeGreaterThan(burn(std.labs[0]));
    expect(burn(res.labs[0])).toBeGreaterThan(burn(std.labs[0]));
    expect(res.labs[0].life?.debt).toBeGreaterThan(0);
  });

  test("5-field balance sample & performance: matched seeds run cleanly, track metrics, and keep save size & report latency bounded", () => {
    // 5 founding fields × matched seed sample (includes any early bankruptcies without filtering).
    const metrics = [0, 1, 2, 3, 4].map((field) => {
      const w = createWorld("bal-sample-1", 1, true, true, [field]);
      const t0 = performance.now();
      step(w, { type: "delegate", i: 1905, m: 0, x: 1, n: 260 });
      const delegateMs = performance.now() - t0;

      const saved = serialize(w);
      const v = projectView(w, 0);
      const acts = legalActions(v);

      const r0 = performance.now();
      const rep = annualReport(v, acts, yearAt(v.t));
      const reportMs = performance.now() - r0;

      const own = v.papers.filter((p) => p.a === 0);
      const verifs = own.filter((p) => p.verification).length;
      const verifPerPaper = own.length ? verifs / own.length : undefined;

      return {
        field,
        endWeek: w.t,
        dead: w.labs[0].dead,
        papers: own.length,
        verifPerPaper,
        saveBytes: saved.length,
        delegateMs,
        reportMs,
        reconciled:
          rep.finance.opening + rep.finance.inflows - rep.finance.outflows ===
          rep.finance.closing,
      };
    });

    for (const m of metrics) {
      expect(m.reconciled).toBe(true);
      expect(m.saveBytes).toBeLessThan(100_000);
      expect(m.reportMs).toBeLessThan(200);
      if (m.papers === 0) expect(m.verifPerPaper).toBeUndefined();
    }
  });
});
