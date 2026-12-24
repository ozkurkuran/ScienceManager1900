import { fields, pilot } from "../../../../packages/content";
import { endYear, fieldOf, opportunities, yearAt, yearEnd } from "../../../../packages/engine";
import type { View } from "../../../../packages/engine";
import type { Command } from "../../../../packages/contracts";

/** Topics the institute can still start now: available and without a project. */
export const openTopics = (v: View) =>
  v.available.filter((q) => !v.lab.projects.some((p) => p.q === q));

/** First topic the institute can start this week with its own staff and instruments. */
export const startableTopic = (v: View, acts: Command[]) =>
  openTopics(v).find((q) => acts.some((c) => c.type === "open" && c.q === q));

/** Topic list of the "new research" picker: startable first, started apart. */
export function topicGroups(v: View, field = ""): [started: boolean, list: number[]][] {
  const shown = v.available.filter((q) => !field || pilot[q].key.slice(0, 3) === field);
  const open = new Set(openTopics(v));
  return [
    [false, shown.filter((q) => open.has(q))],
    [true, shown.filter((q) => !open.has(q))],
  ];
}

export type UpcomingTopic = { q: number; year: number };

/**
 * Career topics that open in the coming years with the papers known today.
 * New papers can only open a topic earlier, so `year` is the latest year.
 */
export function upcomingTopics(v: View, horizon = 8, limit = 3): UpcomingTopic[] {
  if (!v.campaign) return [];
  const now = yearAt(v.t);
  const dated = v.edition === 2;
  const expanded = v.departments?.some((d) => d >= fields.length) ?? false;
  const own = (q: number) => !v.departments || v.departments.includes(fieldOf(q, true));
  const seen = new Set([...v.available, ...v.lab.projects.map((p) => p.q)]);
  const out: UpcomingTopic[] = [];
  for (let year = now + 1; year <= Math.min(now + horizon, endYear(v)) && out.length < limit; year++) {
    for (const q of opportunities(yearEnd(year - 1) + 1, v.papers, dated, expanded)) {
      if (seen.has(q) || !own(q)) continue;
      seen.add(q);
      out.push({ q, year });
    }
  }
  return out.slice(0, limit);
}
