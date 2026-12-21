export const SAVE_STORE = "game";
export const CURRENT_SAVE = "current";

export function openSaveDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ScienceManager1900", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(SAVE_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function hasCurrentSave(): Promise<boolean> {
  try {
    const db = await openSaveDatabase();
    try {
      const request = db.transaction(SAVE_STORE).objectStore(SAVE_STORE).count(CURRENT_SAVE);
      return await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result > 0);
        request.onerror = () => reject(request.error);
      });
    } finally {
      db.close();
    }
  } catch {
    return false;
  }
}
