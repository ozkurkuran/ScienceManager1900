/**
 * Small JSON records in browser storage. Blocked, full or damaged storage must
 * never break the game: reads fall back to null and writes to memory.
 */
const memory = new Map<string, string>();
/** Records whose last write failed: the copy in memory is newer than the stored one. */
const unsaved = new Set<string>();
type Area = "local" | "session";
const area = (kind: Area) => (kind === "local" ? localStorage : sessionStorage);
const memoryKey = (key: string, kind: Area) => kind + ":" + key;

export function readRecord(key: string, kind: Area = "local"): unknown {
  let raw = memory.get(memoryKey(key, kind)) ?? null;
  if (!unsaved.has(memoryKey(key, kind)))
    try {
      raw = area(kind).getItem(key) ?? raw;
    } catch {
      /* blocked storage: use the copy in memory */
    }
  try {
    return raw === null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/** Returns false when the record only lives until the page closes. */
export function writeRecord(key: string, value: unknown, kind: Area = "local"): boolean {
  const raw = JSON.stringify(value);
  memory.set(memoryKey(key, kind), raw);
  try {
    area(kind).setItem(key, raw);
    unsaved.delete(memoryKey(key, kind));
    return true;
  } catch {
    unsaved.add(memoryKey(key, kind));
    return false;
  }
}

export function dropRecord(key: string, kind: Area = "local"): void {
  memory.delete(memoryKey(key, kind));
  unsaved.delete(memoryKey(key, kind));
  try {
    area(kind).removeItem(key);
  } catch {
    /* nothing was stored */
  }
}
