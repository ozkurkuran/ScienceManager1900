import type { ChapterGoal } from "../../../../../packages/engine";
import { useGame } from "../../game/client";
import { chapterTrophies, roomYear } from "./model";

export type Room = { year: number; trophies: readonly ChapterGoal[] };
const NO_TROPHIES: readonly ChapterGoal[] = [];

/** Which chapter the laboratory is furnished for, and what stands on its shelf. */
export function useRoom(fallbackYear = 1900): Room {
  const { view } = useGame();
  return view ? { year: roomYear(view), trophies: chapterTrophies(view) } : { year: fallbackYear, trophies: NO_TROPHIES };
}
