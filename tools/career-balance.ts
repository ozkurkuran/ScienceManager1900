import {
  createWorld,
  step,
  yearAt,
} from "../packages/engine";
import { routeStart } from "../packages/content/routes";
import { fields } from "../packages/content";

// Matched long careers. Mode 0 forbids purchases, 1 allows one, 2 renews after 52 weeks.
const samples = Number(process.argv[2] ?? 1);
const mode = Number(process.argv[3] ?? 2);

if (
  !Number.isInteger(samples) ||
  samples < 1 ||
  ![0, 1, 2].includes(mode) || process.argv.length > 4
) throw Error("Expected samples and purchase mode (0/1/2)");
for (let i = 0; i < samples * fields.length; i++) {
  const field = i % fields.length;
  const w = createWorld("study-" + i, 1, true, true, [field]);
  step(w, {
    type: "delegate",
    m: 0,
    i: 2026,
    x: 1,
    ...(mode ? { invest: mode as 1 | 2 } : {}),
  });
  const l = w.labs[0];
  const buys = l.ledger.filter((row) => row[1] === "buy");
  if (
    (mode < 2 && buys.length > mode) ||
    buys.some(([t], j) => j && t - buys[j - 1][0] < 52)
  )
    throw Error("Purchase permission");
  console.log(
    JSON.stringify({
      field: fields[field],
      seed: w.seed,
      mode,
      year: yearAt(w.t),
      dead: l.dead,
      cash: l.cash,
      papers: w.papers.filter((p) => p.a === 0).length,
      buys: buys.length,
      newProjects: l.projects.filter(p => p.q >= routeStart).length,
      rivalNewProjects: w.labs.slice(1).map(r => r.projects.filter(p => p.q >= routeStart).length),
      rivalNewPapers: w.papers.filter(p => p.a && p.q >= routeStart).length,
      counters: -l.ledger.reduce(
        (sum, [, k, n]) => (k === "counter" ? sum + n : sum),
        0,
      ),
      rivalsAlive: w.labs.slice(1).filter((r) => !r.dead).length,
    }),
  );
}
