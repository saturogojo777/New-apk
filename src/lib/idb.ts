import { openDB, type DBSchema } from 'idb';

type BrollDB = DBSchema & {
  kv: {
    key: string;
    value: unknown;
  };
  scroll: {
    key: string;
    value: number;
  };
};

const DB_NAME_IDB = 'broll-idb';
const DB_VERSION_IDB = 1;

export async function getIdb() {
  return openDB<BrollDB>(DB_NAME_IDB, DB_VERSION_IDB, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('scroll')) db.createObjectStore('scroll');
    }
  });
}

export async function idbGet<T>(store: 'kv' | 'scroll', key: string): Promise<T | undefined> {
  const db = await getIdb();
  return (await db.get(store, key)) as T | undefined;
}

export async function idbSet(store: 'kv' | 'scroll', key: string, value: unknown): Promise<void> {
  const db = await getIdb();
  await db.put(store, value, key);
}

export async function idbDelete(store: 'kv' | 'scroll', key: string): Promise<void> {
  const db = await getIdb();
  await db.delete(store, key);
}
