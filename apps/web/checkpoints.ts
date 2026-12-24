import type { World } from "../../packages/contracts";
import { restore } from "../../packages/engine";
import { resume } from "../../packages/engine/checkpoint";
import { SAVE_STORE } from "./src/game/saveDatabase";

/** The world as it was after some command. The save itself stays the command list. */
type Checkpoint = { rules: string; world: World };

const RULES = typeof __RULES__ === "string" ? __RULES__ : "";
/** Two take turns, so that one from before the last undo step is always there. */
const KEYS = ["checkpoint:0", "checkpoint:1"] as const;
/** Shorter careers replay fast enough. */
const MIN_COMMANDS = 300;
/** Commands between two checkpoints; at most this many are replayed. */
const EVERY = 40;

const NONE = { seed: "", length: -EVERY };
let last: Pick<World, "seed"> & { length: number } = NONE;
let next = 0;
/** Off for the rest of the session once the browser ran out of room. */
let isOff = false;

function read(db: IDBDatabase, key: string): Promise<Checkpoint | undefined> {
  return new Promise((resolve) => {
    try {
      const request = db.transaction(SAVE_STORE).objectStore(SAVE_STORE).get(key);
      request.onsuccess = () => resolve(request.result as Checkpoint | undefined);
      request.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined); // The connection is gone; replaying needs no database.
    }
  });
}

/** Opens a saved career, from a checkpoint if one fits, otherwise by replaying it. */
export async function openCareer(
  db: IDBDatabase | undefined,
  save: string,
  onProgress?: (done: number) => void,
): Promise<World> {
  const found = db && RULES ? await Promise.all(KEYS.map((key) => read(db, key))) : [];
  const usable = found
    .flatMap((x, key) => (x?.rules === RULES && x.world?.log ? [{ key, world: x.world, length: x.world.log.length }] : []))
    .sort((a, b) => b.length - a.length);
  for (const { key, world, length } of usable) {
    try {
      const career = resume(world, save);
      if (!career) continue;
      // The next checkpoint must replace the other one, not this.
      last = { seed: career.seed, length };
      next = 1 - key;
      return career;
    } catch {
      break; // Not a career at all: restore() reports why.
    }
  }
  last = NONE; // What is stored belongs to another career or another branch.
  return restore(save, onProgress);
}

/** Stores the world now and then. Failing is harmless: the career is replayed next time. */
export function keepCheckpoint(db: IDBDatabase | undefined, w: World): Promise<void> {
  const length = w.log.length;
  const near = last.seed === w.seed && Math.abs(length - last.length) < EVERY;
  if (isOff || !db || !RULES || !w.campaign || length < MIN_COMMANDS || near) return Promise.resolve();
  last = { seed: w.seed, length };
  const key = KEYS[next];
  next = 1 - next;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SAVE_STORE, "readwrite");
      tx.objectStore(SAVE_STORE).put({ rules: RULES, world: w } satisfies Checkpoint, key);
      tx.oncomplete = tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** Makes room for the save itself, which matters more, and stores no more worlds in this session. */
export function dropCheckpoints(db: IDBDatabase): Promise<void> {
  isOff = true;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SAVE_STORE, "readwrite");
    for (const key of KEYS) tx.objectStore(SAVE_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
