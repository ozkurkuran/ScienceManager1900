import { useState } from "react";
import { useView } from "../../game/client";
import { careerKey } from "../../game/stageRules";

const KEY = "sm1900:stories:read";
/** Careers remembered; the oldest is dropped first. */
const CAREERS = 12;

function read(): [string, number][] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    return Array.isArray(saved) ? saved.filter((x) => Array.isArray(x) && typeof x[1] === "number") : [];
  } catch {
    return []; // Private mode or a damaged value: the last slip is shown again.
  }
}

/** Last week whose news the player has put away, per career on this device. */
export function useStoryRead(): [number, (week: number) => void] {
  const g = useView();
  const key = careerKey(g.opening?.seed ?? "", g.view.identity);
  const [, refresh] = useState(0);
  const saved = read().find(([k]) => k === key)?.[1] ?? -1;
  // A mark from the future belongs to an earlier career with the same names and seed.
  const week = saved > g.view.t ? -1 : saved;
  return [
    week,
    (to) => {
      try {
        const others = read().filter(([k]) => k !== key);
        localStorage.setItem(KEY, JSON.stringify([...others, [key, to]].slice(-CAREERS)));
      } catch {
        // Storage may be full or blocked; the slip then stays until the next one.
      }
      refresh((n) => n + 1);
    },
  ];
}
