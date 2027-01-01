import type { Crop } from "@/features/photobooth/crop";
import type { Design } from "@/features/photobooth/styles";

/**
 * The guest draft lives in this browser only. Photo blobs are stored under their own keys so
 * that moving a slider rewrites a little JSON, not every photo.
 */
export type StoredPhoto = { id: string; w: number; h: number; crop: Crop; takenAt: number };
/** The saved project this strip came from. `dirty` means it has changes that aren't saved there. */
export type ProjectLink = { id: string; name: string; dirty: boolean };
export type StoredDraft = {
  version: 1;
  design: Design;
  photos: StoredPhoto[];
  /** Missing in drafts from before projects existed. */
  project?: ProjectLink | null;
  savedAt: number;
};

const DRAFT_KEY = "draft";
const STORE = "studio";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("photobooth", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => T): Promise<T> {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const result = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(result);
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function readDraft(): Promise<{ draft: StoredDraft; blobs: Map<string, Blob> } | null> {
  const request = await run("readonly", (store) => store.get(DRAFT_KEY) as IDBRequest<StoredDraft | undefined>);
  const draft = request.result;
  if (draft?.version !== 1) return null;
  const requests = await run("readonly", (store) =>
    draft.photos.map((p) => [p.id, store.get(p.id) as IDBRequest<Blob | undefined>] as const),
  );
  const blobs = new Map<string, Blob>();
  for (const [id, r] of requests) if (r.result) blobs.set(id, r.result);
  return { draft, blobs };
}

/** Saves the draft and any photo in `blobs` that is not stored yet, and drops removed photos. */
export async function writeDraft(draft: StoredDraft, blobs: Map<string, Blob>) {
  const keys = await run("readonly", (store) => store.getAllKeys());
  const stored = new Set(keys.result.map(String));
  await run("readwrite", (store) => {
    store.put(draft, DRAFT_KEY);
    for (const [id, blob] of blobs) if (!stored.has(id)) store.put(blob, id);
    for (const id of stored) if (id !== DRAFT_KEY && !blobs.has(id)) store.delete(id);
  });
}

export async function deleteDraft() {
  await run("readwrite", (store) => store.clear());
}
