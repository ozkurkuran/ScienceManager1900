import { useEffect, useReducer } from "react";
import type { View } from "../../../../../packages/engine";

export type Panel = "rescue" | "budget" | "grow";
export const openPanel = (panel: Panel) => window.dispatchEvent(new Event("sm1900:" + panel));

export const quietEvent = "sm1900:trim-quiet";

/** The career on screen; the overlay names it, because a view does not know its seed. */
let career = "";
export function enterCareer(key: string) {
  if (key === career) return;
  career = key;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(quietEvent));
}
const place = (key: string) => "sm1900.rescue." + career + "." + key;

/** Small notes of one career for this browser tab: a release reloads the page. */
export function readNote(key: string): number | undefined {
  try {
    const raw = sessionStorage.getItem(place(key));
    return raw === null ? undefined : Number(raw);
  } catch {
    return undefined; // Storage can be disabled, and tests have none.
  }
}
export function writeNote(key: string, week: number) {
  try {
    sessionStorage.setItem(place(key), String(week));
  } catch {
    /* The dialog may then open again; nothing is lost. */
  }
}

/** Weeks an advice about the size of the team stays quiet after the player declines it. */
const QUIET_WEEKS = 52;
type Advice = "trim" | "grow";
export function decline(advice: Advice, v: View) {
  writeNote(advice, v.t);
  window.dispatchEvent(new Event(quietEvent));
}
export function declined(advice: Advice, v: View) {
  const since = readNote(advice);
  return since !== undefined && v.t >= since && v.t - since < QUIET_WEEKS;
}
export const keepTeam = (v: View) => decline("trim", v);
export const teamKept = (v: View) => declined("trim", v);

/** Renders again when a note changes or another career is opened. */
export function useNotes() {
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    window.addEventListener(quietEvent, refresh);
    refresh(); // The career may have been entered before this listener was there.
    return () => window.removeEventListener(quietEvent, refresh);
  }, []);
}
