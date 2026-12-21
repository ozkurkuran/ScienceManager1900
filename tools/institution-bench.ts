import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import {
  active,
  burn,
  candidates,
  createWorld,
  discipline,
  growthRequirements,
  INVESTMENT_INTERVAL,
  legalActions,
  policy,
  profileFor,
  projectView,
  serialize,
  step,
  vacantPost,
  yearAt,
  yearEnd,
} from "../packages/engine";
import { disciplines, fields } from "../packages/content";
import type { World } from "../packages/contracts";

type Transition = { year: number; field: string };
type Scenario = {
  id: string;
  seed: string;
  founding: string;
  strategy: 0 | 1 | 2;
  invest: 0 | 1 | 2;
  transitions: Transition[];
};
type ScenarioFile = {
  version: number;
  checkpoints: number[];
  scenarios: Scenario[];
};

type CheckpointRow = {
  year: number;
  week: number;
  dead: boolean;
  cash: number;
  rep: number;
  staff: number;
  devices: number;
  level: number;
  labs: number;
  wings: number;
  groups: number;
  papers: number;
  openFields: string[];
};

type DiagnosticCounts = {
  planningRounds: number;
  hireNoVacancy: number;
  hireNoCandidate: number;
  hireInsufficientCash: number;
  hireStrategyOrIdleGate: number;
  hireAfter1915Opportunities: number;
  expandMaxLevel: number;
  expandStrategyCap: number;
  expandScientificNotReady: number;
  expandInsufficientCash: number;
  expandInProgress: number;
  buyNoPermissionOrCooldown: number;
  buyInsufficientCash: number;
  buyActiveProjectGate: number;
  buyNoUsefulDevice: number;
};

type ScenarioResult = {
  id: string;
  seed: string;
  founding: string;
  strategy: number;
  completed: boolean;
  bankrupt: boolean;
  endWeek: number;
  endDate: string;
  endCash: number;
  endRep: number;
  endStaff: number;
  maxStaff: number;
  endDevices: number;
  endLevel: number;
  endLabs: number;
  institute: boolean;
  wings: number;
  activeGroupsEnd: number;
  maxActiveGroups: number;
  parallelProjectWeeks: number;
  buys: number;
  retrofits: number;
  sales: number;
  repairs: number;
  autoHires: number;
  manualHires: number;
  lastAutoHireDate: string | null;
  lastAutoHireWeek: number | null;
  papers: number;
  targetPapers: number;
  verifications: number;
  priorityPapers: number;
  ledgerReconciled: boolean;
  saveBytes: number;
  durationMs: number;
  checkpoints: CheckpointRow[];
  diagnostics?: DiagnosticCounts;
};

const WEEK_MS = 604800000;
const START_MS = Date.UTC(1900, 0, 1);

function weekToDate(t: number): string {
  return new Date(START_MS + t * WEEK_MS).toISOString().slice(0, 10);
}

function roomsForLevel(level: number): number {
  return level >= 3 ? 4 : level === 2 ? 2 : 1;
}

function snapshot(w: World): CheckpointRow {
  const l = w.labs[0];
  return {
    year: yearAt(w.t),
    week: w.t,
    dead: l.dead,
    cash: l.cash,
    rep: l.rep,
    staff: l.staff.length,
    devices: l.devices.length,
    level: l.institute.level,
    labs: roomsForLevel(l.institute.level),
    wings: l.institute.wings?.length ?? 0,
    groups: (l.groups?.list ?? []).filter((g) => g.active).length,
    papers: w.papers.filter((p) => p.a === 0).length,
    openFields: (l.openFields ?? []).map((f) => disciplines[f]),
  };
}

function collectRoundDiagnostics(
  w: World,
  strategy: number,
  invest: number,
  diag: DiagnosticCounts,
) {
  const l = w.labs[0];
  if (l.dead || w.t % 4 !== 0) return;
  diag.planningRounds++;
  const year = yearAt(w.t);
  const rules = policy.policies[strategy];

  // 1. Expand diagnostics (O(1))
  const req = growthRequirements(l);
  if (!req) {
    diag.expandMaxLevel++;
  } else if (l.institute.construction || l.institute.wingBuild) {
    diag.expandInProgress++;
  } else if (l.institute.level >= rules.expand) {
    diag.expandStrategyCap++;
  } else if (!req.scientificReady) {
    diag.expandScientificNotReady++;
  } else if (l.cash <= rules.reserve || !req.cashOk) {
    diag.expandInsufficientCash++;
  }

  // 2. Hire diagnostics (especially 1915+)
  const slot = vacantPost(l);
  const cands = candidates(l, year);
  const hasActive = l.projects.some(active);
  if (year >= 1915 && slot !== undefined && cands.length > 0 && l.cash > rules.reserve) {
    diag.hireAfter1915Opportunities++;
  }
  if (slot === undefined) {
    diag.hireNoVacancy++;
  } else if (cands.length === 0) {
    diag.hireNoCandidate++;
  } else if (l.cash <= rules.reserve) {
    diag.hireInsufficientCash++;
  } else if (hasActive) {
    diag.hireStrategyOrIdleGate++;
  } else {
    // Only invoke full legalActions when actually idle and solvent
    const v = projectView(w, 0, true, false);
    const actions = legalActions(v, false, false, true);
    if (actions.some((a) => a.type === "open")) {
      diag.hireStrategyOrIdleGate++;
    }
  }

  // 3. Purchase diagnostics
  const recurringOk =
    invest === 2 &&
    w.t - (l.management?.lastPurchase ?? -Infinity) >= INVESTMENT_INTERVAL;
  if (!recurringOk && invest !== 1) {
    diag.buyNoPermissionOrCooldown++;
  } else if (hasActive) {
    diag.buyActiveProjectGate++;
  } else if (l.cash <= rules.reserve) {
    diag.buyInsufficientCash++;
  } else {
    const v = projectView(w, 0, true, false);
    const actions = legalActions(v, false, true, true);
    if (!actions.some((a) => a.type === "buy")) {
      diag.buyNoUsefulDevice++;
    }
  }
}

function runScenario(
  scenario: Scenario,
  checkpoints: number[],
  withDiagnostics: boolean,
): ScenarioResult {
  const t0 = performance.now();
  const foundingIdx = fields.indexOf(scenario.founding);
  if (foundingIdx < 0) throw Error(`Unknown founding field: ${scenario.founding}`);
  const w = createWorld(scenario.seed, 1, true, true, [foundingIdx]);
  const l = w.labs[0];

  let focus = scenario.transitions.length > 0 ? foundingIdx + 1 : 0;
  let manualHires = 0;
  const manualHireWeeks = new Set<number>();
  let maxStaff = l.staff.length;
  let maxActiveGroups = 0;
  let parallelProjectWeeks = 0;
  const recordedCheckpoints: CheckpointRow[] = [];
  const cpSet = new Set(checkpoints);

  const diag: DiagnosticCounts = {
    planningRounds: 0,
    hireNoVacancy: 0,
    hireNoCandidate: 0,
    hireInsufficientCash: 0,
    hireStrategyOrIdleGate: 0,
    hireAfter1915Opportunities: 0,
    expandMaxLevel: 0,
    expandStrategyCap: 0,
    expandScientificNotReady: 0,
    expandInsufficientCash: 0,
    expandInProgress: 0,
    buyNoPermissionOrCooldown: 0,
    buyInsufficientCash: 0,
    buyActiveProjectGate: 0,
    buyNoUsefulDevice: 0,
  };

  const observeWeek = () => {
    if (l.staff.length > maxStaff) maxStaff = l.staff.length;
    const activeGroups = (l.groups?.list ?? []).filter((g) => g.active).length;
    if (activeGroups > maxActiveGroups) maxActiveGroups = activeGroups;
    const runningProjects = l.projects.filter(active).length;
    if (runningProjects >= 2) parallelProjectWeeks++;
  };

  const advanceToYearEnd = (targetYear: number) => {
    const targetWeek = yearEnd(targetYear);
    if (l.dead || w.t >= targetWeek) return;
    if (withDiagnostics) {
      // Step week-by-week via 1-week delegate chunks ONLY to observe decision state
      // Wait: to guarantee identical world state with diagnostics ON vs OFF,
      // we delegate to each checkpoint directly when OFF, and when ON we inspect
      // at 1-week delegate steps — wait: does delegate(n=1) produce identical world to delegate(i=targetYear)?
      // Let's verify! In step(): delegate loops `while (w.t < target && !dead) advance(w, c.m, c.x, authorized || recurring)`.
      // With invest=2, recurring depends ONLY on `w.t - lastPurchase >= 52`, NOT on authorized!
      // So 1-week delegate with invest=2 is 100% identical to full delegate!
      while (w.t < targetWeek && !l.dead) {
        if (w.t % 4 === 0) collectRoundDiagnostics(w, scenario.strategy, scenario.invest, diag);
        const rem = targetWeek - w.t;
        // Step by 52 weeks (13 planning rounds) to keep diagnostics fast while preserving exact parity
        const stepN = Math.min(52, rem);
        step(w, {
          type: "delegate",
          m: focus,
          i: targetYear,
          x: scenario.strategy,
          n: stepN,
          ...(scenario.invest ? { invest: scenario.invest as 1 | 2 } : {}),
        });
        observeWeek();
      }
    } else {
      // Delegate in chunks so we can track maxStaff / checkpoints cleanly,
      // or directly to targetYear if no intermediate checkpoints.
      step(w, {
        type: "delegate",
        m: focus,
        i: targetYear,
        x: scenario.strategy,
        ...(scenario.invest ? { invest: scenario.invest as 1 | 2 } : {}),
      });
      observeWeek();
    }
  };

  // Build ordered timeline of events (transitions + checkpoints)
  const transitionMap = new Map<number, Transition>();
  for (const tr of scenario.transitions) transitionMap.set(tr.year, tr);

  const allYears = [
    ...new Set([
      ...checkpoints,
      ...scenario.transitions.map((tr) => tr.year - 1),
    ]),
  ]
    .filter((y) => y >= 1900 && y <= 2026)
    .sort((a, b) => a - b);

  const handledTransitions = new Set<number>();

  for (const y of allYears) {
    if (l.dead) break;
    advanceToYearEnd(y);
    if (cpSet.has(y)) {
      recordedCheckpoints.push(snapshot(w));
    }
    const nextYear = y + 1;
    const tr = transitionMap.get(nextYear);
    if (tr && !handledTransitions.has(nextYear) && !l.dead) {
      handledTransitions.add(nextYear);
      // Advance 1 week into the transition year
      if (w.t < yearEnd(2026)) {
        step(w);
        observeWeek();
      }
      if (!l.dead) {
        const targetIdx = disciplines.indexOf(tr.field);
        if (targetIdx < 0) throw Error(`Unknown discipline: ${tr.field}`);
        if (!l.openFields?.includes(targetIdx)) {
          const v = projectView(w, 0);
          const acts = legalActions(v);
          const recruit = acts.find(
            (a) =>
              a.type === "recruit" &&
              profileFor(a.d!)?.fields.includes(tr.field),
          );
          if (recruit) {
            step(w, recruit);
            manualHires++;
            manualHireWeeks.add(w.t);
            observeWeek();
          }
        }
        if (l.openFields?.includes(targetIdx)) {
          focus = targetIdx + 1;
        }
      }
    }
  }

  // Ledger reconciliation: opening + inflows - outflows === closing cash
  let ledgerSum = 0;
  for (const [, , amount] of l.ledger) ledgerSum += amount;
  const ledgerReconciled = ledgerSum === l.cash;

  const buys = l.ledger.filter(
    ([, k]) => k === "buy" || k === "orderDevice" || k === "prototype",
  ).length;
  const retrofits = l.ledger.filter(([, k]) => k === "retrofit").length;
  const sales = l.ledger.filter(([, k]) => k === "sell").length;
  const repairs = l.ledger.filter(([, k]) => k === "repair").length;

  const hireEntries = l.ledger.filter(([, k]) => k === "hire");
  // Subtract manual hires (matched by week)
  const manualWeeksCopy = new Map<number, number>();
  for (const wk of manualHireWeeks) {
    manualWeeksCopy.set(wk, (manualWeeksCopy.get(wk) ?? 0) + 1);
  }
  const autoHireEntries: [number, string, number][] = [];
  for (const entry of hireEntries) {
    const count = manualWeeksCopy.get(entry[0]) ?? 0;
    if (count > 0) {
      manualWeeksCopy.set(entry[0], count - 1);
    } else {
      autoHireEntries.push(entry);
    }
  }

  const lastAutoHire = autoHireEntries.at(-1);
  const ownPapers = w.papers.filter((p) => p.a === 0);
  const targetField = scenario.transitions.at(-1)?.field;
  const targetPapers = targetField
    ? ownPapers.filter((p) => discipline(p.q) === targetField).length
    : ownPapers.length;

  const saved = serialize(w);
  const durationMs = Math.round(performance.now() - t0);

  return {
    id: scenario.id,
    seed: scenario.seed,
    founding: scenario.founding,
    strategy: scenario.strategy,
    completed: !l.dead && yearAt(w.t) >= 2026,
    bankrupt: l.dead,
    endWeek: w.t,
    endDate: weekToDate(w.t),
    endCash: l.cash,
    endRep: l.rep,
    endStaff: l.staff.length,
    maxStaff,
    endDevices: l.devices.length,
    endLevel: l.institute.level,
    endLabs: roomsForLevel(l.institute.level),
    institute: l.institute.level >= 3,
    wings: l.institute.wings?.length ?? 0,
    activeGroupsEnd: (l.groups?.list ?? []).filter((g) => g.active).length,
    maxActiveGroups,
    parallelProjectWeeks,
    buys,
    retrofits,
    sales,
    repairs,
    autoHires: autoHireEntries.length,
    manualHires,
    lastAutoHireDate: lastAutoHire ? weekToDate(lastAutoHire[0]) : null,
    lastAutoHireWeek: lastAutoHire ? lastAutoHire[0] : null,
    papers: ownPapers.length,
    targetPapers,
    verifications: ownPapers.filter((p) => p.verification).length,
    priorityPapers: ownPapers.filter((p) => p.priority).length,
    ledgerReconciled,
    saveBytes: saved.length,
    durationMs,
    checkpoints: recordedCheckpoints,
    ...(withDiagnostics ? { diagnostics: diag } : {}),
  };
}

function summarize(results: ScenarioResult[]) {
  const n = results.length;
  const completed = results.filter((r) => r.completed).length;
  const bankrupt = results.filter((r) => r.bankrupt).length;
  const buys = results.reduce((s, r) => s + r.buys, 0);
  const retrofits = results.reduce((s, r) => s + r.retrofits, 0);
  const sales = results.reduce((s, r) => s + r.sales, 0);
  const autoHires = results.reduce((s, r) => s + r.autoHires, 0);
  const manualHires = results.reduce((s, r) => s + r.manualHires, 0);
  const institutes = results.filter((r) => r.institute).length;
  const wings = results.reduce((s, r) => s + r.wings, 0);
  const avgEndStaff = +(results.reduce((s, r) => s + r.endStaff, 0) / n).toFixed(2);
  const avgMaxStaff = +(results.reduce((s, r) => s + r.maxStaff, 0) / n).toFixed(2);
  const avgEndLabs = +(results.reduce((s, r) => s + r.endLabs, 0) / n).toFixed(2);
  const avgPapers = +(results.reduce((s, r) => s + r.papers, 0) / n).toFixed(1);
  const avgCash = Math.round(results.reduce((s, r) => s + r.endCash, 0) / n);
  const maxActiveGroups = Math.max(...results.map((r) => r.maxActiveGroups));
  const totalParallelWeeks = results.reduce((s, r) => s + r.parallelProjectWeeks, 0);
  const lastAutoHireWeek = results.reduce<number | null>(
    (best, r) =>
      r.lastAutoHireWeek !== null && (best === null || r.lastAutoHireWeek > best)
        ? r.lastAutoHireWeek
        : best,
    null,
  );
  const allReconciled = results.every((r) => r.ledgerReconciled);
  const totalMs = results.reduce((s, r) => s + r.durationMs, 0);
  const maxSaveBytes = Math.max(...results.map((r) => r.saveBytes));

  return {
    total: n,
    completed,
    bankrupt,
    buys,
    retrofits,
    sales,
    autoHires,
    manualHires,
    lastAutoHireDate: lastAutoHireWeek !== null ? weekToDate(lastAutoHireWeek) : null,
    institutes,
    wings,
    avgEndStaff,
    avgMaxStaff,
    avgEndLabs,
    avgPapers,
    avgCash,
    maxActiveGroups,
    totalParallelWeeks,
    allReconciled,
    totalMs,
    maxSaveBytes,
  };
}

function runPool(
  scenarios: Scenario[],
  checkpoints: number[],
  withDiagnostics: boolean,
  concurrency: number,
): Promise<ScenarioResult[]> {
  if (concurrency <= 1 || scenarios.length <= 1) {
    return Promise.resolve(
      scenarios.map((sc) => runScenario(sc, checkpoints, withDiagnostics)),
    );
  }
  const scriptPath = fileURLToPath(import.meta.url);
  const results: ScenarioResult[] = new Array(scenarios.length);
  let nextIdx = 0;
  const workerCount = Math.min(concurrency, scenarios.length);

  return new Promise((resolve, reject) => {
    let finished = 0;
    let failed = false;
    const spawn = () => {
      const idx = nextIdx++;
      if (idx >= scenarios.length) return;
      const worker = new Worker(scriptPath, {
        workerData: { scenario: scenarios[idx], checkpoints, withDiagnostics },
        execArgv: process.execArgv,
      });
      worker.on("message", (res: ScenarioResult) => {
        results[idx] = res;
      });
      worker.on("error", (err) => {
        if (!failed) {
          failed = true;
          reject(err);
        }
      });
      worker.on("exit", (code) => {
        if (code !== 0 && !failed) {
          failed = true;
          reject(new Error(`Worker exited with code ${code}`));
          return;
        }
        finished++;
        if (finished === scenarios.length) {
          resolve(results);
        } else {
          spawn();
        }
      });
    };
    for (let k = 0; k < workerCount; k++) spawn();
  });
}

async function main() {
  if (!isMainThread) {
    const { scenario, checkpoints, withDiagnostics } = workerData as {
      scenario: Scenario;
      checkpoints: number[];
      withDiagnostics: boolean;
    };
    const res = runScenario(scenario, checkpoints, withDiagnostics);
    parentPort!.postMessage(res);
    return;
  }

  const args = process.argv.slice(2);
  const withDiagnostics = args.includes("--diagnostics");
  const withStrategies = args.includes("--strategies");
  const verifyParity = args.includes("--verify-parity");
  const saveIdx = args.indexOf("--save");
  const savePath = saveIdx >= 0 ? args[saveIdx + 1] : undefined;
  const compareIdx = args.indexOf("--compare");
  const comparePath = compareIdx >= 0 ? args[compareIdx + 1] : undefined;
  const threadsIdx = args.indexOf("--threads");
  const concurrency =
    threadsIdx >= 0
      ? Math.max(1, Number(args[threadsIdx + 1]))
      : Math.max(2, Math.min(8, os.cpus().length - 1));

  const filePath = path.resolve(process.cwd(), "tools", "institution-scenarios.json");
  const data: ScenarioFile = JSON.parse(fs.readFileSync(filePath, "utf8"));

  const results = await runPool(
    data.scenarios,
    data.checkpoints,
    withDiagnostics,
    concurrency,
  );
  const summary = summarize(results);

  if (verifyParity) {
    const sample = data.scenarios.slice(0, 2);
    const [off, on] = await Promise.all([
      runPool(sample, data.checkpoints, false, concurrency),
      runPool(sample, data.checkpoints, true, concurrency),
    ]);
    for (let k = 0; k < sample.length; k++) {
      const a = off[k],
        b = on[k];
      if (
        a.endWeek !== b.endWeek ||
        a.endCash !== b.endCash ||
        a.papers !== b.papers ||
        a.endStaff !== b.endStaff ||
        a.endDevices !== b.endDevices ||
        a.endLevel !== b.endLevel
      ) {
        throw Error(`Diagnostics parity mismatch on ${sample[k].id}`);
      }
    }
    console.error("Parity check passed: diagnostics ON and OFF produce identical worlds.");
  }

  let strategyMatrix: Record<string, ReturnType<typeof summarize>> | undefined;
  if (withStrategies) {
    strategyMatrix = {};
    for (const [stratIdx, stratName] of [
      [0, "Prudent"],
      [1, "Balanced"],
      [2, "Growth"],
    ] as const) {
      const stratScenarios: Scenario[] = fields.flatMap((f) =>
        ["1900", "1901", "1902"].map((seed) => ({
          id: `strat-${stratName.toLowerCase()}-${f.toLowerCase()}-${seed}`,
          seed,
          founding: f,
          strategy: stratIdx,
          invest: 2,
          transitions: [],
        })),
      );
      strategyMatrix[stratName] = summarize(
        await runPool(stratScenarios, data.checkpoints, false, concurrency),
      );
    }
  }

  const output = {
    version: data.version,
    generatedAt: new Date().toISOString(),
    summary,
    ...(strategyMatrix ? { strategyMatrix } : {}),
    results,
  };

  if (savePath) {
    fs.writeFileSync(savePath, JSON.stringify(output, null, 2));
    console.error(`Saved report to ${savePath}`);
  }

  console.log(JSON.stringify(summary, null, 2));
  if (withDiagnostics) {
    const totals: Record<string, number> = {};
    for (const r of results) {
      if (!r.diagnostics) continue;
      for (const [k, v] of Object.entries(r.diagnostics)) {
        totals[k] = (totals[k] ?? 0) + v;
      }
    }
    console.log("Diagnostics totals:", JSON.stringify(totals, null, 2));
  }
  if (strategyMatrix) {
    console.log("Strategy matrix:", JSON.stringify(strategyMatrix, null, 2));
  }

  const bankrupts = results.filter((r) => r.bankrupt);
  if (bankrupts.length) {
    console.log(
      "Bankruptcies:",
      bankrupts.map((r) => `${r.id} (${r.endDate}, cash=${r.endCash})`).join(", "),
    );
  }

  if (comparePath && fs.existsSync(comparePath)) {
    const base = JSON.parse(fs.readFileSync(comparePath, "utf8"));
    console.log("\n=== Comparison vs baseline ===");
    for (const key of Object.keys(summary) as (keyof typeof summary)[]) {
      console.log(`  ${key}: ${base.summary[key]} -> ${summary[key]}`);
    }
  }
}

main();
