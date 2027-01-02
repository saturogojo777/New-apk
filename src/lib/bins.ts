import { Capacitor } from '@capacitor/core';
import { openDatabase } from './db';

export type Bin = { id: string; name: string; createdAt: number };

function isNative() { try { return Capacitor.isNativePlatform(); } catch { return false; } }

export async function getBins(): Promise<Bin[]> {
  if (!isNative()) {
    // Web fallback: read from localStorage if present, else empty
    try { const raw = localStorage.getItem('bins'); if (raw) return JSON.parse(raw) as Bin[]; } catch {}
    return [];
  }
  const db = await openDatabase();
  try {
    const r = await (db as any).query('SELECT id, name, createdAt FROM bins ORDER BY createdAt DESC');
    const arr = (r?.values ?? []) as any[];
    return arr.map((row) => ({ id: String(row.id), name: String(row.name), createdAt: Number(row.createdAt) }));
  } catch { return []; }
}

export async function getBinCounts(): Promise<Record<string, number>> {
  if (!isNative()) {
    try { const raw = localStorage.getItem('bin_counts'); if (raw) return JSON.parse(raw); } catch {}
    return {};
  }
  const db = await openDatabase();
  try {
    const r = await (db as any).query('SELECT binId, COUNT(*) as cnt FROM bin_clips GROUP BY binId');
    const out: Record<string, number> = {};
    for (const row of (r?.values ?? []) as any[]) out[String(row.binId)] = Number(row.cnt);
    return out;
  } catch { return {}; }
}

export async function getClipsInBin(binId: string): Promise<string[]> {
  if (!isNative()) {
    try {
      const raw = localStorage.getItem(`bin:${binId}`);
      if (raw) return JSON.parse(raw) as string[];
    } catch {}
    return [];
  }
  const db = await openDatabase();
  try {
    const r = await (db as any).query('SELECT clipId FROM bin_clips WHERE binId = ?', [binId]);
    return ((r?.values ?? []) as any[]).map((row) => String(row.clipId));
  } catch { return []; }
}

export async function createBin(name: string): Promise<Bin> {
  const id = `bin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = Date.now();
  if (!isNative()) {
    try {
      const bins = await getBins();
      const next = [...bins, { id, name, createdAt }];
      localStorage.setItem('bins', JSON.stringify(next));
      return { id, name, createdAt };
    } catch {}
    return { id, name, createdAt };
  }
  const db = await openDatabase();
  try { await (db as any).execute('INSERT INTO bins (id, name, createdAt) VALUES (?, ?, ?)', [id, name, String(createdAt)]); } catch {}
  return { id, name, createdAt };
}

export async function renameBin(id: string, name: string): Promise<void> {
  if (!isNative()) {
    try { const bins = await getBins(); localStorage.setItem('bins', JSON.stringify(bins.map((b) => b.id === id ? { ...b, name } : b))); } catch {}
    return;
  }
  const db = await openDatabase();
  try { await (db as any).execute('UPDATE bins SET name = ? WHERE id = ?', [name, id]); } catch {}
}

export async function deleteBin(id: string): Promise<void> {
  if (!isNative()) {
    try {
      const bins = await getBins(); localStorage.setItem('bins', JSON.stringify(bins.filter((b) => b.id !== id)));
      localStorage.removeItem(`bin:${id}`);
      const counts = await getBinCounts(); delete (counts as any)[id]; localStorage.setItem('bin_counts', JSON.stringify(counts));
    } catch {}
    return;
  }
  const db = await openDatabase();
  try {
    await (db as any).execute('DELETE FROM bin_clips WHERE binId = ?', [id]);
    await (db as any).execute('DELETE FROM bins WHERE id = ?', [id]);
  } catch {}
}

export async function addClipToBin(binId: string, clipId: string): Promise<void> {
  if (!isNative()) {
    try {
      const ids = await getClipsInBin(binId);
      if (ids.includes(clipId)) return;
      localStorage.setItem(`bin:${binId}`, JSON.stringify([...ids, clipId]));
      const counts = await getBinCounts(); counts[binId] = (counts[binId] ?? 0) + 1; localStorage.setItem('bin_counts', JSON.stringify(counts));
    } catch {}
    return;
  }
  const db = await openDatabase();
  try { await (db as any).execute('INSERT OR IGNORE INTO bin_clips (binId, clipId) VALUES (?, ?)', [binId, clipId]); } catch {}
}

export async function removeClipFromBin(binId: string, clipId: string): Promise<void> {
  if (!isNative()) {
    try {
      const ids = await getClipsInBin(binId);
      localStorage.setItem(`bin:${binId}`, JSON.stringify(ids.filter((i) => i !== clipId)));
      const counts = await getBinCounts(); counts[binId] = Math.max(0, (counts[binId] ?? 0) - 1); localStorage.setItem('bin_counts', JSON.stringify(counts));
    } catch {}
    return;
  }
  const db = await openDatabase();
  try { await (db as any).execute('DELETE FROM bin_clips WHERE binId = ? AND clipId = ?', [binId, clipId]); } catch {}
}
