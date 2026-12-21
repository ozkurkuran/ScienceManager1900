import {
  instituteVersion,
  autoWeek,
  lastWeek,
  createWorld,
  truth,
  date,
  priority,
  pack,
} from "../packages/engine";
import {
  careerKey,
  originalCount,
  topics,
  scienceKey,
  b,
  demo,
} from "../packages/content";
import { mkdirSync, writeFileSync } from "node:fs";
const extended = process.argv.includes("--2026");
const science = extended || process.argv.includes("--science");
const end = extended ? lastWeek : b.end;
const questions = topics(science).slice(
  0,
  science && !extended ? originalCount : undefined,
);
const index = process.argv.indexOf("--runs");
const runs = index < 0 ? 100 : Number(process.argv[index + 1]);
if (!Number.isInteger(runs) || runs < 1) throw Error("runs");
const results = Array.from({ length: runs }, (_, i) => {
  const w = createWorld("study-" + i, 0, science, extended);
  while (w.t < end && w.labs.some((l) => !l.dead)) autoWeek(w);
  const discoveries = questions.map((_, q) => {
    const found = w.papers.filter(
      (r) => r.q === q && r.p >= b.pre && truth(w.seed, q, science),
    );
    return {
      week: found[0]?.t ?? null,
      leaders: found.length ? priority(w.papers, q) : [],
    };
  });
  return {
    ...(extended
      ? {
          last: w.t,
          prizes: w.labs[0].institute?.prizes.length ?? 0,
          meetings: w.labs.reduce(
            (n, l) =>
              n +
              (l.institute?.events.filter(
                (e) => e.kind === "meeting" && e.outcome,
              ).length ?? 0),
            0,
          ),
          collaborations: w.labs.reduce(
            (n, l) =>
              n +
              (l.institute?.events.filter((e) => e.outcome === "accepted")
                .length ?? 0),
            0,
          ),
          byDecade: w.papers.reduce<Record<string, number>>((r, p) => {
            const k = date(p.t).slice(0, 3) + "0";
            r[k] = (r[k] ?? 0) + 1;
            return r;
          }, {}),
        }
      : {}),
    seed: w.seed,
    discoveries,
    papers: w.papers.length,
    verified: w.papers.filter((r) => r.verification).length,
    falseReports: w.papers.filter(
      (r) => !truth(w.seed, r.q, science) && r.p >= b.pre,
    ).length,
    labs: w.labs.map((l) => ({
      cash: l.cash,
      dead: l.dead,
      ...(extended
        ? {
            closed: l.inbox.find((e) => e.kind === "bankrupt")?.t ?? null,
            denials: l.inbox.filter((e) => e.kind === "denied").length,
            rejections: l.inbox.filter((e) => e.kind === "rejected").length,
            projectsPublished: l.projects.filter(
              (p) => p.status === "published",
            ).length,
            wings: l.institute?.level,
          }
        : {}),
      income: l.ledger.reduce(
        (a, [, k, n]) => a + (k !== "opening" && n > 0 ? n : 0),
        0,
      ),
      cost: l.ledger.reduce((a, [, , n]) => a - Math.min(0, n), 0),
      choices: l.inbox.filter((e) => e.score >= 90).length,
    })),
  };
});
const labs = results.flatMap((r) => r.labs);
const mean = (xs: number[]) =>
  +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2);
const money = (k: "cash" | "income" | "cost") =>
  mean(labs.map((l) => l[k] / 100));
const summary = {
  pack:
    (science
      ? pack + "/" + scienceKey + (extended ? "/" + careerKey : "")
      : pack) +
    "/" +
    instituteVersion,
  runs,
  weeks: end,
  until: date(end),
  institutions: labs.length,
  bankrupt: labs.filter((l) => l.dead).length,
  meanClosingCash: money("cash"),
  meanIncome: money("income"),
  meanCost: money("cost"),
  criticalPerLab: mean(labs.map((l) => l.choices)),
  papers: results.reduce((s, r) => s + r.papers, 0),
  verified: results.reduce((s, r) => s + r.verified, 0),
  falseReports: results.reduce((s, r) => s + r.falseReports, 0),
  discoveries: questions.map((q, i) => {
    const entries = results.map((r) => r.discoveries[i]);
    const weeks = entries.map((e) => e.week ?? Infinity).sort((a, b) => a - b);
    const percentile = (x: number) => {
      const w = weeks[Math.ceil(x * runs) - 1];
      return isFinite(w) ? date(w) : null;
    };
    return {
      question: q.property.split("|")[0],
      missing: weeks.filter((x) => !isFinite(x)).length,
      p10: percentile(0.1),
      median: percentile(0.5),
      p90: percentile(0.9),
      first: demo.labs.map(
        (_, j) => entries.filter((e) => e.leaders.includes(j)).length,
      ),
    };
  }),
};
console.log(
  JSON.stringify(
    extended
      ? { ...summary, discoveries: summary.discoveries.length }
      : summary,
    null,
    2,
  ),
);
mkdirSync("scratch", { recursive: true });
writeFileSync(
  extended
    ? "scratch/simulation-2026.json"
    : science
      ? "scratch/simulation-science.json"
      : "scratch/simulation.json",
  JSON.stringify({ summary, results }, null, 2) + "\n",
);
