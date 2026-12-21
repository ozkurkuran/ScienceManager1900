/**
 * Controlled share check (PLANNING.md B2): a physics institute that already
 * employs nanotechnology and materials specialists runs 104 delegated weeks
 * with a 60/25/15 plan. Prints target and realized researcher-week shares of
 * the last 52 weeks.
 *
 *   npx tsx tools/share-check.ts [seed] [year]
 */
import {
  createWorld,
  legalActions,
  profileFor,
  projectView,
  realized,
  signingCost,
  step,
  yearEnd,
} from "../packages/engine";
import { disciplines } from "../packages/content";
import type { World } from "../packages/contracts";

export function shareWorld(seed: string, year: number, codes: string[]) {
  const w = createWorld(seed, 1, true, true, [0]);
  step(w, { type: "delegate", i: year - 1, m: 1, x: 1, invest: 2 });
  for (const code of codes) hire(w, code);
  return w;
}

function hire(w: World, code: string) {
  const options = legalActions(projectView(w, 0)).filter(
    (c) => c.type === "recruit" && profileFor(c.d!)?.fields.includes(code),
  );
  if (!options.length) throw Error("No specialist for " + code);
  step(w, options.reduce((a, c) => (signingCost(c.i!, c.d!) < signingCost(a.i!, a.d!) ? c : a)));
}

export function runShares(w: World, shares: [string, number][], weeks = 104) {
  const plan = { v: 1 as const, shares: shares.map(([c, p]) => [disciplines.indexOf(c), p] as [number, number]) };
  const end = w.t + weeks;
  while (w.t < end && !w.labs[0].dead) step(w, { type: "delegate", i: 2026, m: 0, x: 1, invest: 2, n: Math.min(52, end - w.t), plan });
  const done = realized(w.labs[0], w.t);
  const total = done.reduce((a, b) => a + b, 0);
  return shares.map(([code, pct]) => ({ code, target: pct, realized: total ? +((100 * done[disciplines.indexOf(code)]) / total).toFixed(1) : 0 }));
}

if (process.argv[1]?.endsWith("share-check.ts")) {
  const seed = process.argv[2] ?? "1900";
  const year = Number(process.argv[3] ?? 1990);
  const w = shareWorld(seed, year, ["NAN", "MSE"]);
  console.log("staff", w.labs[0].staff.length, "open", w.labs[0].openFields?.map((f) => disciplines[f]).join(","), "week", w.t, yearEnd(year));
  console.log(JSON.stringify(runShares(w, [["NAN", 60], ["MSE", 25], ["PHY", 15]])));
}
