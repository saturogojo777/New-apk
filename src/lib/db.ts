import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { DB_NAME, SCHEMA_V1, SCHEMA_V2_FTS, SCHEMA_V3_TAGS, SCHEMA_V4_TRANSCRIPTS } from '../types/db-schema';

let sqlite: SQLiteConnection | null = null;
let db: SQLiteDBConnection | null = null;

export async function getSQLite(): Promise<SQLiteConnection> {
  if (!sqlite) {
    sqlite = new SQLiteConnection(CapacitorSQLite);
  }
  return sqlite;
}

export async function openDatabase(): Promise<SQLiteDBConnection> {
  if (db) return db;
  const conn = await getSQLite();
  // Check platform — web uses sqlite-wasm + OPFS
  db = await conn.createConnection(DB_NAME, false, 'no-encryption', 1, false);
  await db.open();
  await runMigrations(db);
  return db;
}

async function runMigrations(conn: SQLiteDBConnection): Promise<void> {
  await conn.execute(SCHEMA_V1);
  await conn.execute(`CREATE TABLE IF NOT EXISTS _migrations (version INTEGER PRIMARY KEY);`);
  const res = await conn.query(`SELECT version FROM _migrations ORDER BY version DESC LIMIT 1;`);
  const current = res.values && res.values.length > 0 ? (res.values[0].version as number) : 0;
  if (current < 1) {
    await conn.execute(`INSERT OR IGNORE INTO _migrations (version) VALUES (1);`);
  }
  if (current < 2) {
    await conn.execute(SCHEMA_V2_FTS);
    await conn.execute(`INSERT OR IGNORE INTO _migrations (version) VALUES (2);`);
  }
  if (current < 3) {
    await conn.execute(SCHEMA_V3_TAGS);
    await conn.execute(`INSERT OR IGNORE INTO _migrations (version) VALUES (3);`);
  }
  if (current < 4) {
    await conn.execute(SCHEMA_V4_TRANSCRIPTS);
    await conn.execute(`INSERT OR IGNORE INTO _migrations (version) VALUES (4);`);
  }
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.close();
    db = null;
  }
}

// Test helper: in-memory db
export async function openTestDatabase(schema: string): Promise<SQLiteDBConnection> {
  const conn = await getSQLite();
  const testDb = await conn.createConnection(`test_${Date.now()}`, false, 'no-encryption', 1, false);
  await testDb.open();
  await testDb.execute(schema);
  return testDb;
}
