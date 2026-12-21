'use client';

/*
 * The finished video, kept in this browser (IndexedDB) so a refresh or a later
 * visit doesn't mean making it again. Only on this device; nothing is uploaded.
 * Each invite keeps its latest video, with a fingerprint of what it was made
 * from, so the page can tell when the invite has changed since.
 */
import type { InviteData } from '@/lib/types';

const DB = 'nimantran-video', STORE = 'videos';
export type SavedVideo = { blob: Blob; key: string; at: number };

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = work(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

/** What the video is made from: any change to these means the video is out of date. */
const NOT_IN_VIDEO = new Set(['published', 'updatedAt', 'createdAt', 'rsvpCount']);
export function videoKey(inv: InviteData, sample: boolean): string {
  return JSON.stringify({ ...Object.fromEntries(Object.entries(inv).filter(([k]) => !NOT_IN_VIDEO.has(k))), sample });
}

// Private browsing or full storage: the video just isn't kept, nothing breaks.
export const saveVideo = (inviteId: string, video: SavedVideo) => run('readwrite', (s) => s.put(video, inviteId)).catch(() => undefined);
export const loadVideo = (inviteId: string) => run<SavedVideo | undefined>('readonly', (s) => s.get(inviteId)).then((v) => v ?? null).catch(() => null);
