import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  createWorld,
  enableHistory,
  legalActions,
  projectView,
  setDifficulty,
  setScenario,
  step,
  type View,
} from "../packages/engine";
import type { World } from "../packages/contracts";
import { advanceTo } from "../apps/web/advance";
import { createI18n } from "../apps/web/src/i18n";
import { advanceTarget, nextStep } from "../apps/web/src/game/nextStep";
import { careerCard, careerText, challengeCard, challengeText, periods, topFinding, weekName } from "../apps/web/src/features/returning/card";
import {
  challengeEnds,
  challengeFor,
  challengeOf,
  currentChallenge,
  HORIZON,
  isoWeek,
  POINTS,
  scoreOf,
  weekNumber,
} from "../apps/web/src/features/returning/challenge";
import { parseLog, recordResult, streak, type Result } from "../apps/web/src/features/returning/challengeStore";
import { absence, ABSENCE, awayFor, parseSeen, recapOf } from "../apps/web/src/features/returning/recap";
import { admit, cuesBetween, MAX_CUES, SAME_GAP, SILENT, type Played } from "../apps/web/src/features/returning/soundRules";
import { questionsOf } from "../apps/web/src/game/selectors";
import { featurePhrases } from "../apps/web/src/features/text";

const utc = (text: string) => Date.parse(text + "Z");
const WEEK = 7 * 86400000;

/** A weekly career played the way the game's own advice suggests, up to week `until`. */
function play(id: string, until: number): World {
  const c = challengeOf(id)!;
  const w = createWorld(c.seed, 1, true, true, [c.field]);
  setDifficulty(w, c.difficulty);
  setScenario(w, c.scenario);
  enableHistory(w);
  while (w.t < until && !w.labs[0].dead) {
    const v = projectView(w, 0);
    const acts = legalActions(v);
    const next = nextStep(v, acts);
    const act =
      acts.find((a) => a.type === "repair" || a.type === "resume" || a.type === "revise" || a.type === "grant") ??
      (next?.kind === "submit" ? acts.find((a) => a.type === "submit" && a.q === next.q) : undefined) ??
      (next?.kind === "start" ? acts.find((a) => a.type === "open" && a.q === next.q) : undefined);
    if (act) step(w, act);
    else {
      const { goal, q } = advanceTarget(v);
      advanceTo(w, goal, q, until);
    }
  }
  return w;
}
const played = play("2027-W03", HORIZON);
const finished = projectView(played, 0);

describe("weekly challenge: the week", () => {
  test("ISO weeks at the turn of the year", () => {
    expect(isoWeek(utc("2026-12-24T12:00"))).toBe("2026-W52");
    expect(isoWeek(utc("2026-12-31T23:59"))).toBe("2026-W53");
    expect(isoWeek(utc("2027-01-03T23:59:59"))).toBe("2026-W53");
    expect(isoWeek(utc("2027-01-04T00:00"))).toBe("2027-W01");
    expect(isoWeek(utc("2024-12-30T00:00"))).toBe("2025-W01");
    expect(isoWeek(utc("2023-01-01T00:00"))).toBe("2022-W52");
  });

  test("consecutive weeks are numbered without a gap, and names round-trip", () => {
    let previous = weekNumber(isoWeek(utc("2024-01-01T00:00")))!;
    for (let i = 1; i < 300; i++) {
      const id = isoWeek(utc("2024-01-01T00:00") + i * WEEK);
      expect(weekNumber(id), id).toBe(previous + 1);
      previous++;
    }
    for (const bad of ["2025-W53", "2026-W54", "2026-W00", "2026-52", "x"]) expect(weekNumber(bad), bad).toBeNull();
  });

  test("everyone gets the same start within a week and another one next week", () => {
    const monday = utc("2026-12-21T00:00");
    const first = currentChallenge(monday);
    expect(first.seed).toBe("hafta-2026-W52");
    expect(currentChallenge(monday + WEEK - 1)).toEqual(first);
    expect(challengeEnds(monday)).toBe(monday + WEEK);
    const starts = new Set<string>();
    for (let i = 0; i < 35; i++) {
      const { field, scenario, difficulty } = currentChallenge(monday + i * WEEK);
      starts.add([field, scenario, difficulty].join());
    }
    expect(starts.size).toBe(35);
  });

  test("a changed start, a keepsake or another seed is not the challenge", () => {
    const c = challengeOf("2026-W52")!;
    const start = { seed: c.seed, departments: [c.field], scenario: c.scenario, difficulty: c.difficulty, historical: true };
    expect(challengeFor(start)).toEqual(c);
    expect(challengeFor({ ...start, seed: "1900" })).toBeNull();
    expect(challengeFor({ ...start, seed: "hafta-2026-W60" })).toBeNull();
    expect(challengeFor({ ...start, departments: [(c.field + 1) % 5] })).toBeNull();
    expect(challengeFor({ ...start, difficulty: 0 })).toBeNull();
    expect(challengeFor({ ...start, scenario: "rescue" })).toBeNull();
    expect(challengeFor({ ...start, historical: false })).toBeNull();
    expect(challengeFor({ ...start, legacy: { kind: "fund" } })).toBeNull();
  });
});

describe("weekly challenge: the score", () => {
  test("time stops exactly at the horizon", () => {
    expect(played.t).toBe(HORIZON);
  });

  test("adds up papers, evidence, reputation and cash", () => {
    const s = scoreOf(finished);
    const own = finished.papers.filter((p) => p.a === 0);
    expect(own.length).toBeGreaterThan(3);
    expect(s.papers).toBe(own.length * POINTS.paper);
    expect(s.reputation).toBe(finished.lab.rep * POINTS.reputation);
    expect(s.years.reduce((a, b) => a + b, 0)).toBe(own.length);
    expect(s.cash).toBeLessThanOrEqual(POINTS.cashWeek * POINTS.cashWeeks);
    expect(s.total).toBe(s.papers + s.evidence + s.reputation + s.cash);
    expect(s.bankrupt).toBe(false);
  });

  test("the ledger gives the cash of the horizon, and later weeks add no papers or money", () => {
    const { ledger, cash } = finished.lab;
    expect(ledger.reduce((sum, [, , n]) => sum + n, 0)).toBe(cash);
    const own = finished.papers.find((p) => p.a === 0)!;
    const later = {
      ...finished,
      t: HORIZON + 30,
      papers: [...finished.papers, { ...own, t: HORIZON + 5 }],
      lab: { ...finished.lab, ledger: [...ledger, [HORIZON + 5, "grant", 900000] as [number, string, number]] },
    };
    expect(scoreOf(later)).toEqual(scoreOf(finished));
  });

  test("bankruptcy keeps the papers but earns nothing for cash", () => {
    const s = scoreOf({ ...finished, lab: { ...finished.lab, dead: true } });
    expect(s.cash).toBe(0);
    expect(s.papers).toBe(scoreOf(finished).papers);
    expect(s.bankrupt).toBe(true);
  });
});

describe("weekly challenge: results in this browser", () => {
  const result = (total: number): Result => ({ total, papers: 100, evidence: 0, reputation: 0, cash: 0, years: [1, 0, 0, 0], bankrupt: false, lab: "A" });
  test("keeps the best result of a week and survives damage", () => {
    let log = recordResult({ best: {} }, "2026-W52", "a", result(500));
    log = recordResult(log, "2026-W52", "b", result(300));
    expect(log.best["2026-W52"].total).toBe(500);
    expect(log.shown).toMatchObject({ career: "b", result: { total: 300 } });
    expect(parseLog(JSON.parse(JSON.stringify(log)))).toEqual(log);
    expect(parseLog(null)).toEqual({ best: {} });
    expect(parseLog({ best: { "2026-W52": { total: "x" }, junk: result(1), "2026-W51": result(2) } })).toEqual({
      best: { "2026-W51": result(2) },
    });
  });
  test("a streak crosses New Year and is not broken by a week still running", () => {
    const best = Object.fromEntries(["2026-W51", "2026-W52", "2026-W53", "2027-W01"].map((id) => [id, result(1)]));
    expect(streak({ best }, "2027-W01")).toBe(4);
    expect(streak({ best }, "2027-W02")).toBe(4);
    expect(streak({ best }, "2027-W03")).toBe(0);
  });
});

describe("recap", () => {
  const now = 1e12;
  test("only the same career after a real break", () => {
    const seen = { at: now - ABSENCE, career: "a" };
    expect(absence(seen, "a", now)).toBe(ABSENCE);
    expect(absence(seen, "b", now)).toBeNull();
    expect(absence(null, "a", now)).toBeNull();
    // A reload for a new release happens seconds after the last sign of life.
    expect(absence({ at: now - 5000, career: "a" }, "a", now)).toBeNull();
    // A clock set back must not look like an absence.
    expect(absence({ at: now + ABSENCE, career: "a" }, "a", now)).toBeNull();
    expect(parseSeen({ at: "x", career: "a" })).toBeNull();
    expect(parseSeen(null)).toBeNull();
  });
  test("names the break in whole units", () => {
    expect(awayFor(5 * 3600000)).toEqual({ n: 5, unit: "hour" });
    expect(awayFor(3.5 * 86400000)).toEqual({ n: 3, unit: "day" });
    expect(awayFor(90 * 86400000)).toEqual({ n: 3, unit: "month" });
  });
  test("lists running work, own news and the next step", () => {
    const v = projectView(play("2027-W03", 60), 0);
    const recap = recapOf(v, legalActions(v));
    expect(recap.projects.length + recap.papers).toBeGreaterThan(0);
    for (const p of recap.projects) expect(p.done).toBeLessThanOrEqual(p.needed);
    expect(recap.news.length).toBeGreaterThan(0);
    expect(recap.news.length).toBeLessThanOrEqual(3);
    expect(recap.news.every((n) => n.source === 0 && n.kind !== "reading")).toBe(true);
    expect(recap.step).not.toBeNull();
  });
});

describe("sound rules", () => {
  const at = (t: number, kinds: string[] = [], source = 0): View => {
    const base = projectView(createWorld("sound", 1, true, true, [0]), 0);
    const inbox = kinds.map((kind, i) => ({ id: 100 + i, t, arrival: t, source, kind, q: -1, score: 90 }));
    return { ...base, t, lab: { ...base.lab, inbox: [...base.lab.inbox, ...inbox] } };
  };
  test("a quiet week ticks; news replace the tick", () => {
    expect(cuesBetween(at(3), at(4))).toEqual(["week"]);
    expect(cuesBetween(at(3), at(4, ["published"]))).toEqual(["accepted"]);
    expect(cuesBetween(at(3), at(4, ["published"], 2))).toEqual(["week"]);
    expect(cuesBetween(at(3), at(3))).toEqual([]);
    expect(cuesBetween(at(9), at(3))).toEqual([]);
  });
  test("a skipped year plays at most two sounds, the most important first", () => {
    const year = at(55, ["letter", "broken", "published", "rejected", "prize", "published", "offer"]);
    expect(cuesBetween(at(3), year)).toEqual(["prize", "warning"]);
    expect(cuesBetween(at(3), year).length).toBeLessThanOrEqual(MAX_CUES);
  });
  test("sending a paper sounds once", () => {
    const before = at(3);
    const review = { q: 1, status: "review" } as View["lab"]["projects"][number];
    const after = { ...before, lab: { ...before.lab, projects: [review] } };
    expect(cuesBetween(before, after)).toEqual(["submit"]);
    expect(cuesBetween(after, after)).toEqual([]);
  });
  test("fast time cannot turn into a machine gun", () => {
    let state: Played = SILENT;
    let ticks = 0;
    for (let now = 0; now < 7000; now += 94) {
      const next = admit(state, "week", now);
      if (next) {
        state = next;
        ticks++;
      }
    }
    expect(ticks).toBeLessThanOrEqual(Math.ceil(7000 / SAME_GAP.week));
    expect(admit(admit(SILENT, "week", 0)!, "prize", 50)).toBeNull();
    expect(admit(admit(SILENT, "week", 0)!, "prize", 500)).not.toBeNull();
  });
});

describe("cards and texts", () => {
  const tr = createI18n("tr");
  const c = challengeOf("2027-W03")!;
  const result: Result = { ...scoreOf(finished), lab: "Deneme" };
  test("the weekly text and card give no topic away", () => {
    const text = challengeText(c, result, tr, "example.org");
    const card = challengeCard(c, result, tr);
    expect(text).toContain("2027, 3. hafta");
    expect(text).toContain(tr.num(result.total) + " puan");
    expect(text.split("\n")).toHaveLength(7);
    expect(text.endsWith("example.org")).toBe(true);
    const all = text + JSON.stringify(card);
    for (const p of finished.papers.filter((p) => p.a === 0))
      expect(all).not.toContain(tr.pick(questionsOf(finished)[p.q].property));
  });
  test("the career card names the lab but not the founder", () => {
    const v = { ...finished, identity: { lab: "Boğaz Laboratuvarı", founder: "Gizli Kişi" } };
    const card = careerCard(v, [c.field], tr);
    const text = careerText(card, "example.org");
    expect(card.title).toBe("Boğaz Laboratuvarı");
    expect(card.line).toContain(tr.pick(questionsOf(v)[topFinding(v)!.q].property));
    expect(text + JSON.stringify(card)).not.toContain("Gizli");
    expect(weekName("2027-W03", createI18n("en").pick)).toBe("2027, week 3");
  });
  test("a long career is grouped into few bars without losing papers", () => {
    const weeks = Array.from({ length: 6600 }, (_, t) => t);
    const bars = periods(weeks, 1900, 2026);
    expect(bars.length).toBeLessThanOrEqual(14);
    expect(bars.reduce((n, bar) => n + bar.value, 0)).toBe(6600);
    expect(periods([], 1900, 1900)).toEqual([{ label: "1900", value: 0 }]);
  });
  test("every text exists in all five extra languages with the same placeholders", () => {
    const dir = new URL("../apps/web/src/features/returning/", import.meta.url);
    const english = new Set<string>();
    for (const file of readdirSync(dir).filter((name) => /\.tsx?$/.test(name) && name !== "text.ts"))
      for (const [, body] of readFileSync(new URL(file, dir), "utf8").matchAll(/"((?:[^"\\\n]|\\.)*\|(?:[^"\\\n]|\\.)*)"/g)) {
        const parts = body.split("|");
        if (parts[1]?.trim()) {
          expect(parts, body).toHaveLength(2);
          english.add(parts[1]);
        }
      }
    expect(english.size).toBeGreaterThan(80);
    const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    // Steps shared with other features are translated in their tables.
    for (const lang of ["de", "fr", "es", "nl", "it"] as const) {
      const table = featurePhrases(lang);
      for (const key of english) {
        expect(table[key], `${lang}: ${key}`).toBeTruthy();
        expect(holes(table[key]), `${lang}: ${key}`).toEqual(holes(key));
      }
    }
  });
});
