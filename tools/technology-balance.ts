// Bundle once for all workers. See docs/TECHNOLOGY.md for the command.
import {
  Worker,
  isMainThread,
  workerData,
  parentPort,
} from "node:worker_threads";
import { createWorld, step, yearAt } from "../packages/engine";
import { setDifficulty, type Difficulty } from "../packages/engine/difficulty";
import { routeStart } from "../packages/content/routes";
import { fields } from "../packages/content";
if (isMainThread) {
  const n = Number(process.argv[2] ?? 100),
    threads = Number(process.argv[3] ?? 6);
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    !Number.isInteger(threads) ||
    threads < 1 ||
    threads > 32
  )
    throw Error("samples / concurrency");
  for (let i = 0; i < Math.min(n * 3, threads); i++) {
    const worker = new Worker(__filename, { workerData: { i, n, threads } });
    worker.on("message", (row) => console.log(JSON.stringify(row)));
    worker.on("exit", (code) => {
      if (code) process.exitCode = code;
    });
  }
} else {
  const { i, n, threads } = workerData;
  for (let j = i; j < n * 3; j += threads) {
    const seed = Math.floor(j / 3),
      field = seed % fields.length,
      difficulty = (j % 3) as Difficulty;
    const w = createWorld("study-" + seed, 1, true, true, [field]);
    setDifficulty(w, difficulty);
    step(w, { type: "delegate", m: 0, x: 1, i: 2026, invest: 2 });
    const l = w.labs[0],
      buys = l.ledger.filter((a) => a[1] === "buy");
    if (buys.some(([t], k) => k && t - buys[k - 1][0] < 52))
      throw Error("Purchase interval");
    parentPort!.postMessage({
      seed,
      field: fields[field],
      difficulty,
      year: yearAt(w.t),
      dead: l.dead,
      cash: l.cash,
      papers: w.papers.filter((p) => !p.a).length,
      buys: buys.length,
      expansion: l.projects.filter((p) => p.q >= routeStart).length,
      multi: l.projects.filter((p) => p.prepDevice !== undefined).length,
      shared: l.projects.filter((p) => p.accessWeek !== undefined).length,
      rivals: w.labs.slice(1).filter((l) => !l.dead).length,
    });
  }
}
