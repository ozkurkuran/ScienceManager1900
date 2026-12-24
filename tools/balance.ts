import {
  autoWeek,
  lastWeek,
  parentOf,
  yearAt,
  createWorld,
  step,
  random,
  projectView,
  legalActions,
  deviceCost,
} from "../packages/engine";
import { b as rules } from "../packages/content";
import type { World } from "../packages/contracts";
// Five founding fields, same seeds, one founder-led study and two grant
// applications. Extra staff and devices are deliberately left idle.
// Insolvency opens a rescue instead of closing the lab, so both count as failed.
const failed = (l: World["labs"][number]) => l.dead || !!l.features?.rescue?.open;
const samples = Number(process.argv[2] ?? 100);
const cohort = process.argv[3] ?? "balance";
for (const strategy of ["lean", "devices", "staff", "mixed"]) {
  let insolvent = 0,
    dead = 0,
    spent = 0;
  for (let i = 0; i < samples; i++) {
    const seed = cohort + "-" + i;
    const w = createWorld(seed, 1, true, true, [i % 5]);
    const l = w.labs[0];
    const actions = () => legalActions(projectView(w, 0));
    const n = 2 + Math.floor(random(seed, "size") * 3);
    step(
      w,
      actions().find((a) => a.type === "grant")!,
    );
    step(
      w,
      actions().find((a) => a.type === "open")!,
    );
    const models = actions().filter(
      (a) =>
        a.type === "buy" &&
        deviceCost(a.i!, l, 1900) >= 18000 &&
        deviceCost(a.i!, l, 1900) <= 35000,
    );
    const model = models[Math.floor(random(seed, "model") * models.length)];
    const slots = actions()
      .filter((a) => a.type === "hire")
      .sort(
        (a, b) => random(seed, "staff", a.i!) - random(seed, "staff", b.i!),
      );
    for (let j = 0; j < n; j++) {
      if (strategy === "lean") break;
      const a =
        strategy === "staff" || (strategy === "mixed" && j % 2 === 1)
          ? slots.pop()
          : model;
      if (a && actions().some((c) => c.type === a.type && c.i === a.i)) {
        step(w, a);
        spent++;
      }
    }
    while (!failed(l) && w.t < 52) {
      if (
        w.t === 32 ||
        l.devices.some((z) => z.broken) ||
        l.projects[0].status === "revision" ||
        (l.projects[0].status === "active" && l.projects[0].data.length >= 3)
      ) {
        for (const a of actions())
          if (
            (a.type === "grant" && a.i === 0) ||
            a.type === "repair" ||
            a.type === "revise" ||
            (a.type === "submit" && a.i === 0)
          )
            step(w, a);
      }
      step(w);
    }
    dead += Number(l.dead);
    insolvent += Number(failed(l));
  }
  const rate = insolvent / samples;
  console.log(strategy, {
    insolvent,
    dead,
    samples,
    orders: spent,
    percent: (100 * rate).toFixed(1),
  });
  if (
    process.argv.includes("--check") &&
    (strategy === "lean" ? rate > 0.05 : Math.abs(rate - 0.3) > 0.05)
  ) {
    console.error("Outside the first-year balance range", strategy);
    process.exitCode = 1;
  }
}

// Whole careers to 2026 with four AI labs. The first-year check above cannot
// see topics that unlock later, so it missed the v1.32-v1.36 regression where
// labs started topics without a published prerequisite and went bankrupt early.
const CAREER_RUNS = 12;
const MAX_MISSING_FOUNDATION = 0.25;
const MIN_MEAN_END_YEAR = 1930;
let starts = 0,
  missing = 0,
  endYears = 0;
for (let i = 0; i < CAREER_RUNS; i++) {
  const w = createWorld(cohort + "-career-" + i, 0, true, true);
  const seen = new Set<string>();
  while (w.t < lastWeek && w.labs.some((l) => !l.dead)) {
    autoWeek(w);
    for (const l of w.labs)
      for (const p of l.projects) {
        const key = l.id + "/" + p.q;
        if (seen.has(key)) continue;
        seen.add(key);
        starts++;
        const parent = parentOf(p.q, true);
        if (parent >= 0 && !w.papers.some((r) => r.q === parent && r.p >= rules.pre))
          missing++;
      }
  }
  endYears += yearAt(w.t);
}
const missingShare = missing / starts,
  meanEnd = endYears / CAREER_RUNS;
console.log("careers", {
  runs: CAREER_RUNS,
  starts,
  missingFoundation: (100 * missingShare).toFixed(1) + "%",
  meanEndYear: meanEnd.toFixed(1),
});
if (
  process.argv.includes("--check") &&
  (missingShare > MAX_MISSING_FOUNDATION || meanEnd < MIN_MEAN_END_YEAR)
) {
  console.error("Outside the career balance range");
  process.exitCode = 1;
}
