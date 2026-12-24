import { advanceTo } from "./advance";
import type { Halt } from "./src/game/advance";
import {
  CAREER_LOG_LIMIT,
  createWorld,
  projectView,
  researchFields,
  step,
  serialize,
  skippedOnRestore,
  identity,
  setDifficulty, setScenario, enableHistory, setLegacy,
} from "../../packages/engine";
import { dropCheckpoints, keepCheckpoint, openCareer } from "./checkpoints";
import releases from "./src/releases.json";
import { pausesTime, stopReason, crossed, type StopReason } from "./src/game/autosave";
import { challengeFor, HORIZON } from "./src/features/returning/challenge";
import { CURRENT_SAVE, SAVE_STORE, openSaveDatabase } from "./src/game/saveDatabase";
const version = releases[0].version;
let w = createWorld(),
  db: IDBDatabase;
/** No career has been saved yet: the world in memory is only a placeholder. */
let unsaved = false;
async function init() {
  db = await openSaveDatabase();
  await Promise.all(
    slots.map(async (_, i) => {
      const v = await read("slot:" + i);
      slots[i] = v ? { ...JSON.parse(v), corrupt: !readable(await read("save:" + i)) } : null;
    }),
  );
  const auto = await read("slot:auto");
  backupSlot = auto ? { ...JSON.parse(auto), corrupt: !readable(await read("auto")) } : null;
  const current = await read(CURRENT_SAVE);
  if (current) w = await single(current);
  unsaved = !current;
}
/** Cheap integrity check: a save must parse and carry a pack and its history. */
function readable(s: string | undefined) {
  try {
    const o = JSON.parse(s ?? "");
    return typeof o?.pack === "string" && (Array.isArray(o.commands) || !!o.snapshot);
  } catch {
    return false;
  }
}
/** Opens a saved career and tells the page how far a long replay has come. */
const open = (s: string) => openCareer(db, s, (done) => postMessage({ loading: done }));
async function single(s: string) {
  const world = await open(s);
  if (world.human !== 1) throw Error();
  return world;
}
function read(key: string) {
  return new Promise<string>((resolve, reject) => {
    const r = db.transaction(SAVE_STORE).objectStore(SAVE_STORE).get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = reject;
  });
}
/** `previous` is the single undo step; a command that decides nothing leaves it alone. */
function write(last: string, undoable = true) {
  return new Promise<void>((resolve, reject) => {
    const t = db.transaction(SAVE_STORE, "readwrite"),
      s = t.objectStore(SAVE_STORE);
    if (undoable) s.put(last, "previous");
    s.put(serialize(w), CURRENT_SAVE);
    t.oncomplete = () => resolve();
    t.onabort = reject;
  });
}
import type { Slot } from "../../packages/contracts";
const slots: (Slot | null)[] = Array(10).fill(null);
let backupSlot: Slot | null = null;
/** Weeks between automatic backups (0 = off); set by the client's settings. */
let backupEvery = 13;
const slotEntry = (name: string): Slot => ({
  version,
  name: name.trim().slice(0, 40),
  t: w.t,
  science: !!w.science,
  departments: researchFields(w.labs[0], w.departments),
  papers: w.papers.filter((p) => !p.a).length,
  cash: w.labs[0].cash,
});
function backup() {
  const entry = slotEntry("");
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SAVE_STORE, "readwrite"),
      store = tx.objectStore(SAVE_STORE);
    store.put(serialize(w), "auto");
    store.put(JSON.stringify(entry), "slot:auto");
    tx.oncomplete = () => {
      backupSlot = entry;
      resolve();
    };
    tx.onabort = reject;
  });
}
async function slotAction(i: number, name: string, remove = false) {
  const entry = slotEntry(name);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SAVE_STORE, "readwrite"),
      store = tx.objectStore(SAVE_STORE);
    if (remove) {
      store.delete("save:" + i);
      store.delete("slot:" + i);
    } else {
      store.put(serialize(w), "save:" + i);
      store.put(JSON.stringify(entry), "slot:" + i);
    }
    tx.oncomplete = () => resolve();
    tx.onabort = reject;
  });
  slots[i] = remove ? null : entry;
}
/** How the career began: what the client needs to replay it or to recognise a weekly challenge. */
const openingOf = () => ({
  historical: !!w.labs[0].history,
  seed: w.seed,
  departments: w.departments,
  legacy: w.legacy,
});
/** Week a running challenge is scored; time must stop there. */
const challengeEnd = () =>
  w.t < HORIZON &&
  challengeFor({ ...openingOf(), scenario: w.labs[0].life?.start, difficulty: w.difficulty })
    ? HORIZON
    : undefined;
/** Opening a letter only marks it as read. */
const isReading = (c: { type: string; n?: number }) => c.type === "bond" && c.n === 0;
let blocked = false;
let queue = Promise.resolve();
self.onmessage = ({ data: c }) => {
  queue = queue.then(async () => {
    let stop = false,
      error = false;
    let halt:Halt|undefined;
    const reasons = new Set<StopReason>();
    const last = serialize(w);
    try {
      if (
        ["saveSlot", "loadSlot", "deleteSlot"].includes(c.type) &&
        (!Number.isInteger(c.i) || c.i < 0 || c.i >= 10)
      )
        throw Error("Slot");
      if (
        blocked &&
        !["export", "undo", "new", "import", "loadSlot", "loadAuto", "config"].includes(c.type)
      )
        throw Error("Restore previous or import");
      if (c.type === "init") await init();
      else if (c.type === "config") {
        if ([0, 4, 13, 52].includes(c.backup)) backupEvery = c.backup;
      }
      else if (c.type === "saveSlot" || c.type === "deleteSlot") {
        if (c.type === "saveSlot" && slots[c.i] && !c.replace)
          throw Error("Slot occupied");
        await slotAction(c.i, c.name ?? "", c.type === "deleteSlot");
        stop = true;
      } else if (c.type === "export") {
        postMessage({ file: blocked ? (await read(CURRENT_SAVE)) || last : last });
        return;
      } else {
        if (c.type === "loadSlot" || c.type === "loadAuto") {
          try {
            w = await single(await read(c.type === "loadAuto" ? "auto" : "save:" + c.i));
          } catch (e) {
            const slot = c.type === "loadAuto" ? backupSlot : slots[c.i];
            if (slot) slot.corrupt = true;
            throw e;
          }
          stop = true;
        } else if (c.type === "import") w = await single(c.file);
        else if (c.type === "undo") w = await single(await read("previous"));
        else if (c.type === "new") {
          if (c.science && c.departments?.length !== 1)
            throw Error("departments");
          w = createWorld(c.seed, 1, c.science, c.science, c.departments);
          if (c.identity !== undefined) w.identity = identity(c.identity);
          if (w.campaign && (c.difficulty === 0 || c.difficulty === 2))
            setDifficulty(w, c.difficulty);
          if(w.campaign && c.scenario!==undefined){
            setScenario(w,c.scenario);
            if(c.historical!==false) enableHistory(w);
          }
          if (w.campaign && c.legacy !== undefined) setLegacy(w, c.legacy);
        } else {
          const seq = w.seq;
          const from = w.t;
          const until = challengeEnd();
          const wasLow = w.timeline?.[0]?.lowSince !== undefined;
          if (c.type === "delegate") stop = true;
          if (c.type==="skip") {
            const result=advanceTo(w,c.goal??"event",c.q,until);
            halt=result.halt;
            for(const reason of result.reasons)reasons.add(reason);
            stop=true;
          } else {
            step(w, c.type === "delegate" && until !== undefined
              ? { ...c, n: Math.min(c.n ?? Infinity, until - from) }
              : c);
            const v = projectView(w, 0);
            const critical = v.lab.inbox.filter(
              (e) =>
                (e.id > seq || (e.arrival === v.t && e.t < v.t)) &&
                pausesTime(e, v),
            );
            for (const e of critical) reasons.add(stopReason(e, v.lab.id));
            if (!wasLow && v.timeline?.lowSince !== undefined) reasons.add("cash");
            if (v.over) reasons.add("other");
            if (reasons.size) stop = true;
          }
          if (backupEvery && w.human === 1 && crossed(from, w.t, backupEvery))
            await backup();
        }
        if (
          w.log.length > (w.campaign ? CAREER_LOG_LIMIT : 10000) ||
          new Blob([serialize(w)]).size > 5000000
        )
          throw Error("Save limits");
        try {
          await write(last, !isReading(c));
        } catch {
          await dropCheckpoints(db); // Perhaps the storage is full.
          await write(last, !isReading(c));
        }
        unsaved = false;
        blocked = false;
      }
    } catch {
      if (c.type === "init") blocked = true;
      w = await open(last);
      error = true;
      stop = true;
    }
    postMessage({
      slots,
      backup: backupSlot,
      view: projectView(w, 0),
      opening:openingOf(),
      halt:error?undefined:halt,
      stop,
      reasons: [...reasons],
      error,
      blocked,
      unsaved,
      adapted:
        !error && ["init", "import", "undo", "loadSlot", "loadAuto"].includes(c.type)
          ? skippedOnRestore(w)
          : undefined,
      reset:
        !error && ["new", "import", "undo", "loadSlot", "loadAuto"].includes(c.type)
          ? c.type
          : undefined,
    });
    // After the reply, so that nobody waits for it.
    await keepCheckpoint(db, w);
  });
};
