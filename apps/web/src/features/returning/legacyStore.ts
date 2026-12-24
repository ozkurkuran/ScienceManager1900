import { useSyncExternalStore } from "react";
import { readLegacy, yearAt, type Keepsake, type Legacy, type View } from "../../../../../packages/engine";
import { labName } from "../../game/identity";
import { ownPapers } from "../../game/selectors";
import { readRecord, writeRecord } from "./storage";

const KEY = "sm1900.keepsake";
/** Papers a running career needs before the player may retire it with a keepsake. */
export const RETIRE_PAPERS = 10;
const LAB_MAX = 40;

let cache: Legacy | null | undefined;
const listeners = new Set<() => void>();
function snapshot(): Legacy | null {
  if (cache === undefined)
    try {
      cache = readLegacy(readRecord(KEY));
    } catch {
      cache = null; // nothing chosen yet, or a damaged entry
    }
  return cache;
}

/** Only one keepsake is kept; a new choice replaces the old one. */
export function chooseKeepsake(legacy: Legacy | null) {
  cache = legacy && readLegacy(legacy);
  writeRecord(KEY, cache);
  for (const listener of listeners) listener();
}
export const useKeepsake = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot,
    () => null,
  );

/** A career that is over, or long enough to retire, may leave something behind. */
export const canLeaveKeepsake = (v: View) =>
  !!v.campaign && ownPapers(v).length >= (v.over ? 1 : RETIRE_PAPERS);

export const keepsakeFrom = (v: View, kind: Keepsake): Legacy => ({
  kind,
  lab: labName(v, v.lab.id).split("|")[0].slice(0, LAB_MAX).trim(),
  year: yearAt(v.t),
});

export function isKeepsakeOf(legacy: Legacy | null, v: View): boolean {
  if (!legacy) return false;
  const own = keepsakeFrom(v, legacy.kind);
  return own.lab === legacy.lab && own.year === legacy.year;
}
