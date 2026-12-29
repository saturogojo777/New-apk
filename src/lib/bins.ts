import { openDatabase } from './db';
import type { Bin } from '../types/clip';

export async function createBin(name: string): Promise<Bin> {
  const db = await openDatabase();
  const id = `bin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = Date.now();
  await db.run(`INSERT INTO bins (id, name, createdAt) VALUES (?, ?, ?)`, [id, name, now], false);
  return { id, name, createdAt: now };
}

export async function renameBin(binId: string, newName: string): Promise<void> {
  const db = await openDatabase();
  await db.run(`UPDATE bins SET name = ? WHERE id = ?`, [newName, binId], false);
}

export async function deleteBin(binId: string): Promise<void> {
  const db = await openDatabase();
  await db.run(`DELETE FROM bin_clips WHERE binId = ?`, [binId], false);
  await db.run(`DELETE FROM bins WHERE id = ?`, [binId], false);
}

export async function getBins(): Promise<Bin[]> {
  const db = await openDatabase();
  const res = await db.query(`SELECT id, name, createdAt FROM bins ORDER BY createdAt DESC`, []);
  return (res.values ?? []) as Bin[];
}

export async function getBinCounts(): Promise<Record<string, number>> {
  const db = await openDatabase();
  const res = await db.query(`SELECT binId, COUNT(*) as cnt FROM bin_clips GROUP BY binId`, []);
  const map: Record<string, number> = {};
  for (const row of (res.values ?? []) as Array<{ binId: string; cnt: number }>) {
    map[row.binId] = Number(row.cnt);
  }
  return map;
}

export async function addClipToBin(binId: string, clipId: string): Promise<void> {
  const db = await openDatabase();
  await db.run(`INSERT OR IGNORE INTO bin_clips (binId, clipId, addedAt) VALUES (?, ?, ?)`, [binId, clipId, Date.now()], false);
}

export async function removeClipFromBin(binId: string, clipId: string): Promise<void> {
  const db = await openDatabase();
  await db.run(`DELETE FROM bin_clips WHERE binId = ? AND clipId = ?`, [binId, clipId], false);
}

export async function getClipsInBin(binId: string): Promise<string[]> {
  const db = await openDatabase();
  const res = await db.query(`SELECT clipId FROM bin_clips WHERE binId = ? ORDER BY addedAt DESC`, [binId]);
  return ((res.values ?? []) as Array<{ clipId: string }>).map((r) => r.clipId);
}

// Web fallback in-memory for sandbox (when sqlite not available)
const memBins = new Map<string, Bin>();
const memBinClips = new Map<string, Set<string>>();

export async function createBinMemory(name: string): Promise<Bin> {
  const id = `bin_${Date.now()}`;
  const bin: Bin = { id, name, createdAt: Date.now() };
  memBins.set(id, bin);
  memBinClips.set(id, new Set());
  return bin;
}
export function getMemoryBins(): Bin[] {
  return Array.from(memBins.values());
}
