/**
 * IndexedDB-based offline cache for offline-first experience.
 * Caches Firestore data locally so the app works without network.
 */

const DB_NAME = 'medpulse-offline';
const DB_VERSION = 1;

interface CacheEntry {
  key: string;
  data: any;
  timestamp: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('cache')) {
        db.createObjectStore('cache', { keyPath: 'key' });
      }
    };
  });
}

/**
 * Cache a collection of data to IndexedDB
 */
export async function cacheCollection(collectionName: string, data: any[]): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction('cache', 'readwrite');
    const store = tx.objectStore('cache');

    const entry: CacheEntry = {
      key: collectionName,
      data,
      timestamp: Date.now(),
    };

    store.put(entry);

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // IndexedDB not available or errored — silently fail
  }
}

/**
 * Retrieve cached data from IndexedDB
 * Returns null if not found or stale (older than 24 hours)
 */
export async function getCachedCollection<T>(collectionName: string, maxAgeMs = 86400000): Promise<T[] | null> {
  try {
    const db = await openDB();
    const tx = db.transaction('cache', 'readonly');
    const store = tx.objectStore('cache');

    return new Promise((resolve) => {
      const request = store.get(collectionName);
      request.onsuccess = () => {
        db.close();
        const result = request.result as CacheEntry | undefined;
        if (!result) {
          resolve(null);
          return;
        }
        // Check if data is stale
        if (Date.now() - result.timestamp > maxAgeMs) {
          resolve(null);
          return;
        }
        resolve(result.data as T[]);
      };
      request.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

/**
 * Clear all cached data
 */
export async function clearCache(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction('cache', 'readwrite');
    const store = tx.objectStore('cache');
    store.clear();

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // silently fail
  }
}

/**
 * Check if we're currently offline
 */
export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && !navigator.onLine;
}

/**
 * Queue an action for sync when back online
 */
const SYNC_QUEUE_KEY = 'medpulse-sync-queue';

export interface SyncAction {
  id: string;
  type: 'add' | 'update' | 'delete';
  collection: string;
  documentId?: string;
  data?: any;
  timestamp: number;
}

export function queueSyncAction(action: Omit<SyncAction, 'id' | 'timestamp'>): void {
  try {
    const queue = getSyncQueue();
    queue.push({
      ...action,
      id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    });
    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // localStorage not available
  }
}

export function getSyncQueue(): SyncAction[] {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function clearSyncQueue(): void {
  try {
    localStorage.removeItem(SYNC_QUEUE_KEY);
  } catch {
    // ignore
  }
}
