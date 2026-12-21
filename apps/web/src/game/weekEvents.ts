import {
  burn,
  planRate,
  plannedWeeks,
  type View,
} from "../../../../packages/engine";
import type { News, Reading } from "../../../../packages/contracts";
import { ready } from "./advance";
import { stopReason } from "./autosave";
import {
  EVIDENCE_LADDER,
  evidenceLevel,
  questionsOf,
  runway,
  type EvidenceLevel,
} from "./selectors";
import type { WeeklyProgress } from "./weeklyProgress";

/** Where an event's link leads in the Grafik week summary. */
export type EventTarget = "notebook" | "publish" | "inbox" | "workshop";

/**
 * Route of an event's link. Project events open the project page on the tab
 * the link names (`?tab=publish`); the notebook is the desktop page itself and
 * a separate tab only on phones.
 */
export function eventRoute(e: WeekEvent, phone: boolean): string {
  if (e.target === "inbox") return "/inbox";
  if (e.target === "workshop") return "/devices/workshop";
  const q = "q" in e ? e.q : e.type === "news" ? e.item.q : -1;
  if (q < 0) return "/inbox";
  const path = "/research/" + q;
  if (e.target === "publish") return path + "?tab=publish";
  return phone ? path + "?tab=notebook" : path;
}

type Base = { key: string; week: number; target: EventTarget | null; action: boolean };
export type WeekEvent = Base &
  (
    | {
        type: "readings";
        q: number;
        analysis: boolean;
        values: Reading[];
        /** Readings the project had before this group (0 = first result). */
        prior: number;
        before: EvidenceLevel;
        after: EvidenceLevel;
      }
    | { type: "status"; q: number; status: string }
    | { type: "progress"; q: number; from: number; to: number }
    | { type: "stalled"; q: number; reason: "broken" | "audit" | "idle" }
    | { type: "review"; q: number; remaining: number }
    | { type: "news"; item: News }
    | { type: "paid"; ledger: string; amount: number }
  );

/** Combines consecutive weekly reports (×4/×16 play) into one period. */
export function mergeReports(reports: WeeklyProgress[]): WeeklyProgress | undefined {
  if (!reports.length) return undefined;
  const projects = new Map<number, WeeklyProgress["projects"][number]>();
  const news = new Map<number, News>();
  for (const report of reports) {
    for (const p of report.projects) {
      const prior = projects.get(p.q);
      projects.set(
        p.q,
        prior
          ? {
              ...p,
              results: prior.results + p.results,
              statusChanged: prior.statusChanged || p.statusChanged,
              previousEffort: prior.previousEffort,
            }
          : p,
      );
    }
    for (const item of report.news) news.set(item.id, item);
  }
  const last = reports[reports.length - 1];
  return {
    cashChange: reports.reduce((sum, r) => sum + r.cashChange, 0),
    from: Math.min(...reports.map((r) => r.from)),
    to: Math.max(...reports.map((r) => r.to)),
    projects: [...projects.values()],
    news: [...news.values()],
    paidWork: reports.flatMap((r) => r.paidWork),
    audit: last.audit,
  };
}

const rank = (level: EvidenceLevel) => EVIDENCE_LADDER.indexOf(level);

/** Builds the summary's event list from the real weekly report data. */
export function weekEvents(report: WeeklyProgress, view: View): WeekEvent[] {
  const questions = questionsOf(view);
  const events: WeekEvent[] = [];
  for (const row of report.projects) {
    const project = view.lab.projects.find((p) => p.q === row.q);
    const analysis = questions[row.q]?.mode === 2;
    const fresh = project?.data.filter((r) => r.t >= report.from) ?? [];
    if (row.results && project) {
      const weeks = [...new Set(fresh.map((r) => r.t))].sort((a, b) => a - b);
      weeks.forEach((week, index) => {
        const before = project.data.filter((r) => r.t < week);
        const upTo = project.data.filter((r) => r.t <= week);
        const after = evidenceLevel(upTo);
        const last = index === weeks.length - 1;
        const publish = last && project.status === "active" && ready(view, project);
        events.push({
          type: "readings",
          key: `r${row.q}-${week}`,
          week,
          q: row.q,
          analysis,
          values: upTo.filter((r) => r.t === week),
          prior: before.length,
          before: evidenceLevel(before),
          after,
          target: publish ? "publish" : "notebook",
          action: publish,
        });
      });
    } else if (row.status === "active" && row.effort > row.previousEffort)
      events.push({
        type: "progress",
        key: `p${row.q}`,
        week: report.to,
        q: row.q,
        from: row.previousEffort,
        to: row.effort,
        target: "notebook",
        action: false,
      });
    else if (row.status === "active") {
      const reason = row.blocked ? "broken" : report.audit ? "audit" : "idle";
      events.push({
        type: "stalled",
        key: `s${row.q}`,
        week: report.to,
        q: row.q,
        reason,
        target: reason === "broken" ? "workshop" : "notebook",
        action: reason === "broken",
      });
    }
    if (row.status === "review")
      events.push({
        type: "review",
        key: `v${row.q}`,
        week: report.to,
        q: row.q,
        remaining: row.remainingReview,
        target: "notebook",
        action: false,
      });
    if (row.statusChanged && row.status !== "active" && row.status !== "review")
      events.push({
        type: "status",
        key: `c${row.q}`,
        week: report.to,
        q: row.q,
        status: row.status,
        target: row.status === "revision" ? "publish" : "notebook",
        action: row.status === "revision",
      });
  }
  for (const item of report.news) {
    const reason = stopReason(item, view.lab.id);
    const target: EventTarget =
      item.kind === "broken" ? "workshop" : reason !== "decision" && item.q >= 0 ? "notebook" : "inbox";
    events.push({
      type: "news",
      key: `n${item.id}`,
      week: item.t,
      item,
      target,
      action: reason === "decision" || reason === "breakdown",
    });
  }
  for (const [week, ledger, amount] of report.paidWork)
    events.push({ type: "paid", key: `w${ledger}${week}`, week, ledger, amount, target: null, action: false });
  return events;
}

/** True when something happened beyond routine progress or a review countdown. */
export const eventful = (events: WeekEvent[]) =>
  events.some((e) => e.type !== "progress" && e.type !== "review" && !(e.type === "stalled" && e.reason === "idle"));

/** Events grouped by date, newest first; a group keeps the list order. */
export function byDate(events: WeekEvent[]): { week: number; events: WeekEvent[] }[] {
  const groups = new Map<number, WeekEvent[]>();
  for (const e of events) groups.set(e.week, [...(groups.get(e.week) ?? []), e]);
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([week, list]) => ({ week, events: list }));
}

/** The first event that asks the player to act, for the primary button. */
export const firstAction = (events: WeekEvent[]) =>
  [...events].sort((a, b) => b.week - a.week).find((e) => e.action && e.target);

/** Real cash movement per week, from the ledger (every cash change is booked there). */
export function weeklyCash(view: View, from: number, to: number): { week: number; amount: number }[] {
  const weeks = new Map<number, number>();
  for (let week = from; week <= to; week++) weeks.set(week, 0);
  for (const [week, , amount] of view.lab.ledger)
    if (weeks.has(week)) weeks.set(week, weeks.get(week)! + amount);
  return [...weeks.entries()].map(([week, amount]) => ({ week, amount }));
}

/**
 * Cash and runway before and after the period. The report keeps only the
 * change, so "before" is cash − change and both runways use today's burn.
 */
export function cashSpan(view: View, report: Pick<WeeklyProgress, "cashChange">) {
  const weekly = burn(view.lab);
  const before = view.lab.cash - report.cashChange;
  return {
    before,
    after: view.lab.cash,
    runwayBefore: runway(before, weekly),
    runwayAfter: runway(view.lab.cash, weekly),
  };
}

export type NextEvent = { q: number; kind: "reading" | "analysis" | "review"; weeks: number };

/** Soonest expected project result, with the same plan the research screens show. */
export function nextExpected(view: View): NextEvent | null {
  const questions = questionsOf(view);
  const delay = Number(view.lab.auditWeek === view.t + 1);
  const options: NextEvent[] = view.lab.projects.flatMap((p): NextEvent[] => {
    if (p.status === "review") return [{ q: p.q, kind: "review", weeks: Math.max(0, p.due - view.t) }];
    if (p.status !== "active" || view.over || view.lab.devices[p.d]?.broken || !p.team.length) return [];
    const rate = planRate(view, view.lab, p, view.papers);
    const weeks = delay + plannedWeeks(view.science, p.q, p.m, p.team, rate, 1, p.effort);
    return [{ q: p.q, kind: questions[p.q]?.mode === 2 ? "analysis" : "reading", weeks }];
  });
  return options.sort((a, b) => a.weeks - b.weeks)[0] ?? null;
}

export const evidenceRose = (e: Extract<WeekEvent, { type: "readings" }>) =>
  e.prior > 0 && rank(e.after) > rank(e.before) && e.after !== "contradicts";
