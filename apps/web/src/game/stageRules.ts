import type { View } from "../../../../packages/engine";
import { ownPapers } from "./selectors";

/**
 * Tutorial careers meet the institute's sections one group at a time, so the first
 * weeks are about research, funding and publishing. Only menus are held back:
 * every page and action still works when something leads to it. Free play, older
 * saves and rooms always show everything.
 */
export const STAGES = [
  { papers: 0, weeks: 0, paths: [] },
  {
    papers: 1,
    weeks: 104,
    paths: ["/staff", "/staff/hiring", "/scientists", "/devices/market", "/devices/workshop", "/labs", "/rivals", "/reports"],
  },
  { papers: 3, weeks: 208, paths: ["/campus", "/congress", "/network", "/knowledge", "/honors"] },
  { papers: 5, weeks: 312, paths: ["/council"] },
] as const satisfies readonly { papers: number; weeks: number; paths: readonly string[] }[];
export const LAST_STAGE = STAGES.length - 1;

type StageView = Pick<View, "t" | "papers" | "campaign"> & { lab: Pick<View["lab"], "id" | "staff" | "devices"> };

/** Highest stage reached by papers, or by time when papers are slow to come. */
export function stageOf(v: StageView): number {
  if (!v.campaign) return LAST_STAGE;
  const papers = ownPapers(v as View).length;
  const reached = STAGES.filter((s) => papers >= s.papers || v.t >= s.weeks).length - 1;
  // A team or a broken device needs its pages now.
  const needed = v.lab.staff.length > 1 || v.lab.devices.some((d) => d.broken) ? 1 : 0;
  return Math.max(reached, needed);
}

/** Papers still missing for the next stage. */
export const papersToNext = (v: StageView, stage: number) =>
  stage >= LAST_STAGE ? 0 : STAGES[stage + 1].papers - ownPapers(v as View).length;

export const isOpen = (path: string, stage: number) =>
  !STAGES.some((s, i) => i > stage && (s.paths as readonly string[]).includes(path));

/** Per staged career: the last announced stage and the highest stage reached, which never closes again. */
export type Progress = readonly [announced: number, reached: number];
export type Careers = Record<string, Progress>;
const isProgress = (p: unknown): p is Progress =>
  Array.isArray(p) && p.length === 2 && p.every(Number.isInteger);

export type CareerId = { lab?: string; founder?: string };
/** The default seed is shared by many careers, so the names chosen at the start are part of the key. */
export const careerKey = (seed: string, id: CareerId | undefined) =>
  JSON.stringify([seed, id?.lab ?? "", id?.founder ?? ""]);
export function readCareers(raw: string | null): Careers {
  try {
    const saved: unknown = JSON.parse(raw ?? "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, Progress] => isProgress(entry[1])));
  } catch {
    return {};
  }
}
