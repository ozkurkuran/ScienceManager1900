import { useEffect, useSyncExternalStore } from "react";
import { useGame } from "./client";
import { careerKey, isOpen, LAST_STAGE, readCareers, stageOf, type CareerId, type Careers } from "./stageRules";

const KEY = "sm1900.stages";
const MAX_CAREERS = 30;
const NONE: Careers = {};
let careers: Careers | undefined;
const listeners = new Set<() => void>();

function snapshot(): Careers {
  if (careers) return careers;
  try {
    careers = readCareers(localStorage.getItem(KEY));
  } catch {
    careers = NONE;
  }
  return careers;
}
function store(next: Careers) {
  careers = Object.fromEntries(Object.entries(next).slice(-MAX_CAREERS));
  try {
    localStorage.setItem(KEY, JSON.stringify(careers));
  } catch {
    /* Without storage the choice lasts until the page closes. */
  }
  for (const listener of listeners) listener();
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Called when a career starts: tutorial careers are staged, free play is not. */
export function setStaged(seed: string, id: CareerId | undefined, staged: boolean) {
  const key = careerKey(seed, id);
  const { [key]: _, ...rest } = snapshot();
  store(staged ? { ...rest, [key]: [0, 0] } : rest);
}

export type Stages = {
  stage: number;
  /** Last stage whose opening the player has seen. */
  announced: number;
  shows: (path: string) => boolean;
  openAll: () => void;
  acknowledge: () => void;
};
const ALL_OPEN: Stages = {
  stage: LAST_STAGE,
  announced: LAST_STAGE,
  shows: () => true,
  openAll: () => {},
  acknowledge: () => {},
};

export function useStages(): Stages {
  const g = useGame();
  const known = useSyncExternalStore(subscribe, snapshot, () => NONE);
  const seed = g.opening?.seed;
  const id = g.view?.identity;
  const key = seed === undefined ? undefined : careerKey(seed, id);
  const progress = key === undefined ? undefined : known[key];
  const now = g.view && progress && !g.room ? Math.max(stageOf(g.view), progress[1]) : undefined;
  // A repaired device or a leaving researcher must not close what was already open.
  useEffect(() => {
    if (key === undefined || now === undefined) return;
    const saved = snapshot()[key];
    if (saved && saved[1] < now) store({ ...snapshot(), [key]: [saved[0], now] });
  }, [key, now]);
  if (seed === undefined || key === undefined || !progress || now === undefined) return ALL_OPEN;
  return {
    stage: now,
    announced: progress[0],
    shows: (path) => isOpen(path, now),
    openAll: () => setStaged(seed, id, false),
    acknowledge: () => store({ ...snapshot(), [key]: [now, now] }),
  };
}
