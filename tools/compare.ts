import {
  createWorld,
  autoWeek,
  lastWeek,
  standings,
  yearAt,
  strategyNames,
} from "../packages/engine";
import { mkdirSync, writeFileSync } from "node:fs";
const runs = 100;
const results = strategyNames.map((strategy, index) => {
  const outcomes = Array.from({ length: runs }, (_, n) => {
    const seed = "study-" + n,
      w = createWorld(seed, 0, true, true);
    while (w.t < lastWeek && w.labs.some((l) => !l.dead)) autoWeek(w, index);
    const lab = w.labs[0],
      closed = lab.inbox.find((e) => e.kind === "bankrupt")?.t;
    const table = standings(
      w.papers.filter((p) => p.a === 0 || p.t + 2 <= w.t),
    );
    const rank = table.find((r) => r.lab === 0)!;
    return {
      seed,
      closure: closed === undefined ? null : yearAt(closed),
      wings: lab.institute!.level,
      papers: rank.papers,
      points: rank.points,
      leader: rank.points === table[0].points && !lab.dead,
      low: lab.inbox.some((e) => e.kind === "low"),
      prizes: lab.institute!.prizes.filter((r) => r.lab === 0).length,
      closing: lab.cash / 100,
    };
  });
  const alive = outcomes.filter((x) => x.closure === null);
  const summary = {
    strategy,
    failures: runs - alive.length,
    early: outcomes.filter((x) => x.closure !== null && x.closure < 1910)
      .length,
    low: outcomes.filter((x) => x.low).length,
    leaders: outcomes.filter((x) => x.leader).length,
    meanWings: outcomes.reduce((n, x) => n + x.wings, 0) / runs,
    survivingPapers: alive.length
      ? +(alive.reduce((n, x) => n + x.papers, 0) / alive.length).toFixed(2)
      : null,
    meanPoints: outcomes.reduce((n, x) => n + x.points, 0) / runs,
  };
  console.log(summary);
  return { summary, outcomes };
});
mkdirSync("scratch", { recursive: true });
writeFileSync(
  "scratch/strategy-2026.json",
  JSON.stringify({ runs, results }, null, 2) + "\n",
);
