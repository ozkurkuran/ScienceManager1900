/**
 * One tab plays the career at a time. Two would overwrite each other's saves:
 * both write the same record, and the last one wins.
 */
const LOCK = "sm1900:career";
/** Set before a reload that takes the career over from another tab. */
const TAKE_OVER = "sm1900:take-over";
/** This tab was told that another one plays. */
const WAITING = "sm1900:elsewhere";
/** A page that is just being reloaded still holds the lock for a moment. */
const WAIT_MS = 1500;
/** A new release reloads all tabs at once: the one that was playing asks first. */
const GIVE_WAY_MS = 1000;

/** Reads a note of this tab and removes it. */
function take(note: string): boolean {
  try {
    const found = sessionStorage.getItem(note) !== null;
    sessionStorage.removeItem(note);
    return found;
  } catch {
    return false;
  }
}
function leave(note: string): void {
  try {
    sessionStorage.setItem(note, "1");
  } catch {
    // Without the note the page simply asks again after a reload.
  }
}

/**
 * Resolves to true once this tab may play, to false when another tab does.
 * `onLost` runs when another tab takes the career over later.
 */
export async function claimCareer(onLost: () => void): Promise<boolean> {
  // Without the Web Locks API (old browsers, plain http) play as before.
  if (!navigator.locks) return true;
  const steal = take(TAKE_OVER);
  if (take(WAITING) && !steal) await new Promise((done) => setTimeout(done, GIVE_WAY_MS));
  // Not AbortSignal.timeout: Safari 15 has locks but lacks it.
  const patience = new AbortController();
  if (!steal) setTimeout(() => patience.abort(), WAIT_MS);
  return new Promise((resolve) => {
    let held = false;
    const hold = () => {
      held = true;
      resolve(true);
      return new Promise<void>(() => {}); // Until the page closes or another tab takes over.
    };
    const options: LockOptions = steal ? { steal: true } : { signal: patience.signal };
    navigator.locks.request(LOCK, options, hold).catch((e: unknown) => {
      // Only an AbortError means another tab; a browser that forbids locks plays as before.
      if ((e as Error)?.name !== "AbortError") return resolve(true);
      leave(WAITING);
      if (held) onLost();
      else resolve(false);
    });
  });
}

/** Continues here; the other tab stops and says so. */
export function takeOverCareer(): void {
  leave(TAKE_OVER);
  location.reload();
}
