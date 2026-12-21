// Selectors for screens the design canvas shows. They read only the player's
// projection (View), like every other selector (brief rules 2 and 3).
import type { News } from "../../../../packages/contracts";
import { b, demo } from "../../../../packages/content";
import {
  active,
  burn,
  operatingCost,
  scientistName,
  upkeep,
  yearAt,
  yearEnd,
  type View,
} from "../../../../packages/engine";
import { channelOf, ownPapers, rivals } from "./selectors";

/** The founder's personal fame; only academy careers track it. */
export function founderFame(v: View): number | undefined {
  const s = v.lab.institute;
  return s ? s.people[s.generation * 7]?.fame : undefined;
}

export type Upcoming = {
  key: string;
  t: number;
  text: string;
  to: string;
  tone: "info" | "warning" | "neutral";
};

/** Dates the institute already knows about, nearest first. */
export function upcoming(
  v: View,
  pick: (s: string) => string,
  topic: (q: number) => string,
): Upcoming[] {
  const out: Upcoming[] = [];
  for (const p of v.lab.projects)
    if (p.status === "review" && p.due > v.t)
      out.push({
        key: "review-" + p.q,
        t: p.due,
        text:
          pick("Hakem kararı|Referee decision") +
          " · " +
          topic(p.q) +
          " · " +
          demo.journals[p.j],
        to: "/research/" + p.q,
        tone: "warning",
      });
  v.lab.grants.forEach((week, i) => {
    if (week > v.t && demo.funds[i])
      out.push({
        key: "grant-" + i,
        t: week,
        text:
          pick("Fon başvurusu yeniden açılır|Grant reopens") +
          " · " +
          pick(demo.funds[i]),
        to: "/finance/funds",
        tone: "info",
      });
  });
  if ((v.lab.nextCall ?? 0) > v.t && v.edition === 2 && v.lab.id === 0)
    out.push({
      key: "project-call",
      t: v.lab.nextCall!,
      text: pick("Proje fonu yeniden açılır|Project funding reopens"),
      to: "/finance/funds",
      tone: "info",
    });
  const s = v.lab.institute;
  if (s) {
    for (const e of s.events)
      if (e.due > v.t && !e.outcome)
        out.push({
          key: "event-" + e.kind + "-" + e.sent + "-" + e.person,
          t: e.due,
          text:
            e.kind === "letter"
              ? pick("Mektup yanıtı|Letter reply") +
                " · " +
                scientistName(e.person)
              : pick("Kongre|Congress") + " · " + scientistName(e.person),
          to: e.kind === "letter" ? "/network" : "/congress",
          tone: "info",
        });
    if (s.construction && s.construction > v.t)
      out.push({
        key: "construction",
        t: s.construction,
        text: pick("Kanat inşaatı tamamlanır|Wing construction completes"),
        to: "/campus",
        tone: "neutral",
      });
    const jury = yearEnd(yearAt(v.t));
    if (jury > v.t)
      out.push({
        key: "jury",
        t: jury,
        text: pick("Akademi ödülleri açıklanır|Academy prizes announced"),
        to: "/honors",
        tone: "neutral",
      });
  }
  return out.sort((a, z) => a.t - z.t || a.key.localeCompare(z.key));
}

export type InboxCategory =
  | "decision"
  | "research"
  | "funds"
  | "rivals"
  | "institute"
  | "world";

const DECISION_KINDS = new Set(["broken", "revision", "low", "bankrupt", "offer", "contract", "left"]);
const FUND_KINDS = new Set(["funded", "denied", "low", "bankrupt", "prize"]);
const INSTITUTE_KINDS = new Set([
  "trained",
  "installed",
  "broken",
  "accepted",
  "declined",
  "attended",
  "presented",
]);
const WORLD_KINDS = new Set(["era", "welcome", "prize"]);

/** Design's inbox tabs: an item can sit in more than one category. */
export function inboxCategories(v: View, n: News): Set<InboxCategory> {
  const out = new Set<InboxCategory>();
  const own = n.source === v.lab.id;
  if (own && DECISION_KINDS.has(n.kind)) out.add("decision");
  if (FUND_KINDS.has(n.kind)) out.add("funds");
  if (!own && channelOf(v, n) !== "internal") out.add("rivals");
  if (INSTITUTE_KINDS.has(n.kind)) out.add("institute");
  if (WORLD_KINDS.has(n.kind)) out.add("world");
  if (n.q >= 0 && own && !FUND_KINDS.has(n.kind)) out.add("research");
  return out;
}

export type PeriodRow = { kind: string; planned?: number; actual: number };

/**
 * Plan against actual for the last `weeks` weeks. The plan for recurring costs
 * is today's committed weekly amount times the period, so a change in staff or
 * projects shows up as a difference.
 */
export function periodReport(v: View, weeks: number) {
  const from = v.t - weeks;
  const totals = new Map<string, number>();
  for (const [w, k, n] of v.lab.ledger)
    if (w > from && w <= v.t) totals.set(k, (totals.get(k) ?? 0) + n);
  // Weekly costs are charged once per completed week (week 0 is the opening).
  const elapsed = Math.min(weeks, v.t);
  const recurring: [string, number][] = [
    ["overhead", operatingCost(v.lab)],
    ["upkeep", upkeep(v.lab)],
    ["pay", v.lab.staff.slice(1).reduce((s, i) => s + b.salary[i - 1], 0)],
    ["run", v.lab.projects.filter(active).length * b.run],
  ];
  const rows: PeriodRow[] = recurring.map(([kind, weekly]) => ({
    kind,
    planned: -weekly * elapsed,
    actual: totals.get(kind) ?? 0,
  }));
  for (const [kind, actual] of totals)
    if (!recurring.some(([k]) => k === kind)) rows.push({ kind, actual });
  const income = [...totals.values()].filter((n) => n > 0);
  const spend = [...totals.values()].filter((n) => n < 0);
  return {
    rows: rows.filter((r) => r.actual || r.planned),
    income: income.reduce((s, n) => s + n, 0),
    spend: spend.reduce((s, n) => s + n, 0),
    weekly: burn(v.lab),
  };
}

/** End-of-game standing against rivals, from public publication records. */
export function comparison(
  v: View,
  board: { lab: number; papers: number; citations: number; points: number }[],
) {
  const verified = (lab: number) =>
    v.papers.filter((p) => p.a === lab && p.verification).length;
  const known = new Set([v.lab.id, ...rivals(v).map((r) => r.id)]);
  return board
    .filter((row) => known.has(row.lab))
    .map((row, i) => ({ ...row, rank: i + 1, verified: verified(row.lab) }));
}

/** The player's own publications in order, for the contributions timeline. */
export const contributions = (v: View) =>
  [...ownPapers(v)].sort((a, z) => a.t - z.t);
