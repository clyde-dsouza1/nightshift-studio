// Storage adapter boundary. IndexedDB today; SQLite (desktop bridge) or cloud later
// can implement the same interface without touching UI code.
import { STORES, emptySnapshot, type Snapshot, type StoreName } from "./model";

export interface StorageAdapter {
  kind: string;
  location: string;
  loadAll(): Promise<Snapshot>;
  put(store: StoreName, record: { id: string }): Promise<void>;
  replaceAll(s: Snapshot): Promise<void>;
}

export const DB_NAME = "nightshift-studio";
export const DB_VERSION = 2;

export function createDesktopAdapter(): StorageAdapter {
  if (!window.nightshift) throw new Error('Open Nightshift Studio as the Windows app.');
  return { kind: 'Local SQLite', location: 'Your PC · Settings shows the exact folder', loadAll: () => window.nightshift.load(), put: (store, record) => window.nightshift.put(store, record), replaceAll: s => window.nightshift.replace(s) };
}

function req<T>(r: IDBRequest<T>) {
  return new Promise<T>((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export function createIndexedDbAdapter(factory: IDBFactory = indexedDB, name = DB_NAME): StorageAdapter {
  let dbp: Promise<IDBDatabase> | null = null;
  const open = () =>
    (dbp ??= new Promise((res, rej) => {
      const r = factory.open(name, DB_VERSION);
      r.onupgradeneeded = () => {
        for (const s of STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: "id" });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  const tx = async (stores: StoreName[] | StoreName, mode: IDBTransactionMode, fn: (t: IDBTransaction) => void) => {
    const db = await open();
    return new Promise<void>((res, rej) => {
      const t = db.transaction(stores, mode);
      t.oncomplete = () => res();
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error ?? new Error("Transaction aborted"));
      fn(t);
    });
  };
  return {
    kind: "IndexedDB",
    location: `This browser's IndexedDB database “${name}” on this device`,
    async loadAll() {
      const db = await open();
      const s = emptySnapshot();
      const t = db.transaction([...STORES], "readonly");
      await Promise.all(
        STORES.map(async (st) => {
          (s as unknown as Record<string, unknown[]>)[st] = await req(t.objectStore(st).getAll());
        }),
      );
      return s;
    },
    put: (store, record) => tx(store, "readwrite", (t) => t.objectStore(store).put(structuredClone(record))),
    replaceAll: (snap) =>
      tx([...STORES], "readwrite", (t) => {
        for (const st of STORES) {
          const os = t.objectStore(st);
          os.clear();
          for (const r of snap[st] as { id: string }[]) os.put(structuredClone(r));
        }
      }),
  };
}

/** In-memory adapter for tests and as a fallback; clearly not durable. */
export function createMemoryAdapter(initial = emptySnapshot()): StorageAdapter & { data: Snapshot } {
  const data = structuredClone(initial);
  return {
    kind: "Memory (not durable)",
    location: "RAM only — lost on reload",
    data,
    async loadAll() {
      return structuredClone(data);
    },
    async put(store, record) {
      const arr = data[store] as { id: string }[];
      const i = arr.findIndex((r) => r.id === record.id);
      if (i >= 0) arr[i] = structuredClone(record);
      else arr.push(structuredClone(record));
    },
    async replaceAll(s) {
      for (const st of STORES) (data as unknown as Record<string, unknown>)[st] = structuredClone(s[st]);
    },
  };
}

