/**
 * Scientific career map and route runner (PLANNING.md B0, B1, B7, B8).
 *
 *   npx tsx tools/career-map.ts static            static field profiles (markdown)
 *   npx tsx tools/career-map.ts routes [out.json] route, main-career and free runs
 *
 * Runs use only legal commands: yearly delegation with recurring purchase
 * permission, and at a transition the cheapest legal specialist recruit.
 * Nothing here depends on a particular seed.
 */
import fs from "node:fs";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import {
  affinity,
  createWorld,
  discipline,
  fieldProfile,
  legalActions,
  profileFor,
  projectView,
  signingCost,
  step,
  yearAt,
  yearEnd,
  CAREER_PERIODS,
  periodIndex,
} from "../packages/engine";
import { disciplines, fields, names } from "../packages/content";
import type { World, Lab } from "../packages/contracts";

type Transition = { year: number; field: string };
export type Scenario = {
  id: string;
  seed: string;
  founding: string;
  strategy: number;
  transitions: Transition[];
  /** Optional research shares (field code → percent), B2. */
  shares?: Record<string, number>;
};

const tr = (code: string) => names[code].split("|")[0];

export function mainScenarios(): Scenario[] {
  const lab = createWorld("map", 1, true, true, [0]).labs[0];
  return disciplines.map((code, i) => {
    if (fields.includes(code))
      return { id: "main-" + code.toLowerCase(), seed: String(1900 + (i % 3)), founding: code, strategy: 1, transitions: [] };
    const founding = fields.reduce((a, c) => (affinity(c, code) > affinity(a, code) ? c : a));
    const p = fieldProfile(lab, code);
    const year = Math.max(1901, p.firstSpecialist?.year ?? 2026, p.firstRunnable?.year ?? 2026);
    return {
      id: "main-" + code.toLowerCase(),
      seed: String(1900 + (i % 3)),
      founding,
      strategy: 1,
      transitions: [{ year: Math.min(2020, year), field: code }],
    };
  });
}

export function routeScenarios(): Scenario[] {
  const file = JSON.parse(fs.readFileSync(new URL("./career-routes.json", import.meta.url), "utf8"));
  const out: Scenario[] = [];
  for (const r of file.routes)
    for (const seed of file.seeds)
      for (const strategy of file.strategies)
        out.push({ id: `${r.id}-${seed}-s${strategy}`, seed, founding: r.founding, strategy, transitions: r.transitions });
  return out;
}

const researcherWeeks = (l: Lab) => {
  const out = disciplines.map(() => 0);
  const people = [...l.institute.people, ...Object.values(l.institute.historical ?? {})];
  for (const p of people) p.fieldWeeks?.forEach((n, f) => (out[f] += n));
  return out;
};

function recruitFor(w: World, code: string) {
  const v = projectView(w, 0);
  const options = legalActions(v).filter(
    (c) => c.type === "recruit" && profileFor(c.d!)?.fields.includes(code),
  );
  if (!options.length) {
    const vacancy = legalActions({ ...v, departments: undefined }).some((c) => c.type === "recruit");
    return { command: undefined, reason: vacancy ? "noSpecialist" : "noPost" };
  }
  const command = options.reduce((a, c) => (signingCost(c.i!, c.d!) < signingCost(a.i!, a.d!) ? c : a));
  return { command, reason: "" };
}

export type YearRow = {
  year: number;
  cash: number;
  staff: number;
  devices: number;
  open: string[];
  papers: Record<string, number>;
  weeks: Record<string, number>;
  active: number;
  breakdowns: number;
  repairCost: number;
};

export function runScenario(s: Scenario) {
  const founding = fields.indexOf(s.founding);
  const w = createWorld(s.seed, 1, true, true, [founding]);
  const l = w.labs[0];
  let focus = founding;
  const pending = [...s.transitions];
  const events: { year: number; field: string; kind: string; detail?: string }[] = [];
  const rows: YearRow[] = [];
  let lastWeeks = researcherWeeks(l);
  let inboxSeen = 0;
  for (let year = 1900; year <= 2026 && !l.dead; year++) {
    while (pending.length && pending[0].year <= year) {
      const next = pending[0];
      const index = disciplines.indexOf(next.field);
      if (l.openFields?.includes(index)) {
        focus = index;
        pending.shift();
        events.push({ year, field: next.field, kind: "focus" });
        continue;
      }
      const { command, reason } = recruitFor(w, next.field);
      if (!command) {
        events.push({ year, field: next.field, kind: "blocked", detail: reason });
        break;
      }
      step(w, command);
      events.push({ year, field: next.field, kind: "hired", detail: profileFor(command.d!)?.name });
      focus = index;
      pending.shift();
    }
    if (w.t < yearEnd(year))
      step(w, { type: "delegate", i: year, m: focus + 1, x: s.strategy, invest: 2 });
    const weeks = researcherWeeks(l);
    const papers: Record<string, number> = {};
    for (const p of w.papers)
      if (p.a === 0 && yearAt(p.t) === year) papers[discipline(p.q)] = (papers[discipline(p.q)] ?? 0) + 1;
    const delta: Record<string, number> = {};
    weeks.forEach((n, f) => {
      if (n - lastWeeks[f]) delta[disciplines[f]] = n - lastWeeks[f];
    });
    lastWeeks = weeks;
    const news = l.inbox.slice(inboxSeen);
    inboxSeen = l.inbox.length;
    rows.push({
      year,
      cash: l.cash,
      staff: l.staff.length,
      devices: l.devices.length,
      open: (l.openFields ?? []).map((f) => disciplines[f]),
      papers,
      weeks: delta,
      active: l.projects.filter((p) => p.status === "active").length,
      breakdowns: news.filter((n) => n.kind === "broken").length,
      repairCost: -l.ledger.filter(([t, k]) => yearAt(t) === year && (k === "repair" || k === "replace")).reduce((a, r) => a + r[2], 0),
    });
  }
  return { scenario: s, dead: l.dead, endYear: yearAt(w.t), events, rows, summary: summarize(s, rows, l) };
}

function summarize(s: Scenario, rows: YearRow[], l: Lab) {
  const target = s.transitions.at(-1)?.field ?? s.founding;
  const totalPapers = (r: YearRow) => Object.values(r.papers).reduce((a, b) => a + b, 0);
  const targetYears = rows.filter((r) => r.papers[target]);
  const after = rows.filter((r) => r.year >= (s.transitions.at(-1)?.year ?? 1900));
  const sum = (list: YearRow[], key: "papers" | "weeks", f?: string) =>
    list.reduce((a, r) => a + (f ? r[key][f] ?? 0 : Object.values(r[key]).reduce((x, y) => x + y, 0)), 0);
  // Leading decade: a ten-year window where the target leads both effort and papers.
  let leads = false;
  for (let i = 0; i + 10 <= rows.length && !leads; i++) {
    const win = rows.slice(i, i + 10);
    const total = (key: "papers" | "weeks") => {
      const m: Record<string, number> = {};
      for (const r of win) for (const [f, n] of Object.entries(r[key])) m[f] = (m[f] ?? 0) + n;
      return m;
    };
    const lead = (m: Record<string, number>) => {
      const best = Math.max(0, ...Object.values(m));
      return best > 0 && (m[target] ?? 0) === best;
    };
    leads = lead(total("weeks")) && lead(total("papers"));
  }
  let gap = 0;
  if (targetYears.length) {
    const ys = [...targetYears.map((r) => r.year), rows.at(-1)!.year];
    for (let i = 1; i < ys.length; i++) gap = Math.max(gap, ys[i] - ys[i - 1]);
  }
  const periods = CAREER_PERIODS.map(([a, b]) => {
    const list = rows.filter((r) => r.year >= a && r.year <= b);
    const weeks = sum(list, "weeks");
    const papers = list.reduce((x, r) => x + totalPapers(r), 0);
    return {
      years: list.length,
      papers,
      perYear: list.length ? +(papers / list.length).toFixed(2) : 0,
      per100Weeks: weeks ? +((100 * papers) / weeks).toFixed(2) : 0,
      staff: list.length ? +(list.reduce((x, r) => x + r.staff, 0) / list.length).toFixed(1) : 0,
      active: list.length ? +(list.reduce((x, r) => x + r.active, 0) / list.length).toFixed(2) : 0,
      breakdowns: list.reduce((x, r) => x + r.breakdowns, 0),
      deviceWeeks: list.reduce((x, r) => x + 52 * r.devices, 0),
    };
  });
  return {
    target,
    targetName: tr(target),
    opened: rows.at(-1)?.open ?? [],
    firstTargetPaper: targetYears[0]?.year,
    lastTargetPaper: targetYears.at(-1)?.year,
    targetPapers: sum(rows, "papers", target),
    totalPapers: sum(rows, "papers"),
    targetShareAfter: sum(after, "weeks") ? +(sum(after, "weeks", target) / sum(after, "weeks")).toFixed(3) : 0,
    longestTargetGap: gap,
    leadingDecade: leads,
    finalCash: l.cash,
    staff: l.staff.length,
    devices: l.devices.length,
    level: l.institute.level,
    breakdowns: rows.reduce((a, r) => a + r.breakdowns, 0),
    periods,
    dominant: periodDominant(rows),
  };
}

/** Field with most researcher-weeks per period. */
function periodDominant(rows: YearRow[]) {
  return CAREER_PERIODS.map(([a, b]) => {
    const m: Record<string, number> = {};
    for (const r of rows) if (r.year >= a && r.year <= b) for (const [f, n] of Object.entries(r.weeks)) m[f] = (m[f] ?? 0) + n;
    const best = Object.entries(m).sort((x, y) => y[1] - x[1])[0];
    return best?.[0] ?? "-";
  });
}

function staticReport() {
  const lab = createWorld("map", 1, true, true, [0]).labs[0];
  const out: string[] = [];
  out.push("| Dal | Konu | 1900–29 | 1930–60 | 1961–90 | 1991–2010 | 2011–26 | İlk konu | İlk uzman | İlk başlatılabilir | En uzun boşluk | Erişilemeyen | Zincir | Dallar arası önkoşul |");
  out.push("|---|---:|---:|---:|---:|---:|---:|---:|---|---|---|---:|---:|---:|");
  for (const code of disciplines) {
    const p = fieldProfile(lab, code);
    out.push(
      `| ${tr(code)} | ${p.topics} | ${p.byPeriod.join(" | ")} | ${p.firstYear ?? "-"} | ${p.firstSpecialist ? p.firstSpecialist.year + " " + p.firstSpecialist.name : "-"} | ${p.firstRunnable ? p.firstRunnable.year + " (" + (p.firstRunnable.access.kind === "none" ? "cihazsız" : "cihaz " + p.firstRunnable.access.model) + ")" : "-"} | ${p.longestGap.from}–${p.longestGap.to} (${p.longestGap.years}) | ${p.unreachable.length} | ${p.chainDepth} | ${p.crossPrerequisites} |`,
    );
  }
  out.push("");
  out.push("| Dal | Uzman sayısı 1900–29 | 1930–60 | 1961–90 | 1991–2010 | 2011–26 | Doğrudan bağlar |");
  out.push("|---|---:|---:|---:|---:|---:|---|");
  for (const code of disciplines) {
    const p = fieldProfile(lab, code);
    out.push(`| ${tr(code)} | ${p.specialistsByPeriod.join(" | ")} | ${p.neighbours.map((n) => tr(n.code) + " " + n.weight).join(", ")} |`);
  }
  return out.join("\n");
}

async function runAll(list: Scenario[]) {
  const size = Math.max(1, Math.min(list.length, os.cpus().length - 1));
  const results: ReturnType<typeof runScenario>[] = new Array(list.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, () =>
      new Promise<void>((resolve, reject) => {
        const worker = new Worker(fileURLToPath(import.meta.url), { workerData: true, execArgv: ["--import", "tsx"] });
        const feed = () => {
          if (next >= list.length) return void worker.terminate().then(() => resolve());
          const i = next++;
          worker.postMessage({ i, s: list[i] });
        };
        worker.on("message", (m: { i: number; r: ReturnType<typeof runScenario> }) => {
          results[m.i] = m.r;
          process.stderr.write(`${m.r.scenario.id} ${m.r.endYear}${m.r.dead ? " iflas" : ""}\n`);
          feed();
        });
        worker.on("error", reject);
        feed();
      }),
    ),
  );
  return results;
}

if (!isMainThread && workerData) {
  parentPort!.on("message", ({ i, s }: { i: number; s: Scenario }) => parentPort!.postMessage({ i, r: runScenario(s) }));
} else if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const mode = process.argv[2] ?? "static";
  if (mode === "static") console.log(staticReport());
  else if (mode === "routes" || mode === "main" || mode === "all") {
    const list = mode === "routes" ? routeScenarios() : mode === "main" ? mainScenarios() : [...mainScenarios(), ...routeScenarios()];
    const filter = process.argv[4];
    const chosen = filter ? list.filter((s) => s.id.includes(filter)) : list;
    const results = await runAll(chosen);
    const out = process.argv[3] ?? "career-map-results.json";
    fs.writeFileSync(out, JSON.stringify(results.map((r) => ({ ...r, rows: r.rows })), null, 0));
    for (const r of results) {
      const s = r.summary;
      console.log(
        [r.scenario.id, s.targetName, r.dead ? "iflas " + r.endYear : "2026", "ilk " + (s.firstTargetPaper ?? "-"), "son " + (s.lastTargetPaper ?? "-"), "yayın " + s.targetPapers + "/" + s.totalPapers, "pay " + s.targetShareAfter, "boşluk " + s.longestTargetGap, s.leadingDecade ? "önde" : "geride", "kadro " + s.staff, "cihaz " + s.devices, "arıza " + s.breakdowns].join(" · "),
      );
    }
  } else throw Error("Unknown mode " + mode);
}
export { periodIndex };
