import type { News } from "../../../../packages/contracts";
const key =
  "sm1900.read.v2." +
  (new URLSearchParams(location.search).get("room") || "solo");
export const menuKey = key + ".menu";
export const seenEvent = "sm1900:seen";
export function seenNews(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) ?? "[]"));
  } catch {
    return new Set();
  }
}
function saveSeen(seen: Set<number>) {
  try {
    localStorage.setItem(key, JSON.stringify([...seen]));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(seenEvent));
}
export function markNewsSeen(id: number) {
  const seen = seenNews();
  if (!seen.has(id)) saveSeen(seen.add(id));
}
/** Marks every given report read at once ("mark all read"). */
export function markAllNewsSeen(ids: readonly number[]) {
  const seen = seenNews();
  const before = seen.size;
  for (const id of ids) seen.add(id);
  if (seen.size !== before) saveSeen(seen);
}
export function resetSeen(retain?: News[]) {
  if (!retain) {
    try {
      localStorage.removeItem(menuKey);
    } catch {
      // Storage can be disabled.
    }
  }
  const previous = seenNews();
  saveSeen(new Set(retain?.filter((n) => previous.has(n.id)).map((n) => n.id)));
}
