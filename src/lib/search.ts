/**
 * PR3: FTS5 Search helper — BM25 ranked search with highlight() and remove_diacritics
 * Uses clips_fts (porter unicode61 remove_diacritics 2, prefix 2 3)
 */
import type { SQLiteDBConnection } from '@capacitor-community/sqlite';

export type SearchResult = {
  clipId: string;
  displayName: string;
  tags: string;
  rank: number;
  snippet: string;
};

/**
 * Run FTS5 BM25 ranked search.
 * Query syntax: tokenized via porter + unicode61 remove_diacritics 2
 * Returns clip rows with highlight() snippet for UI
 */
export async function searchClipsFts(db: SQLiteDBConnection, query: string, limit = 30): Promise<SearchResult[]> {
  if (!query || !query.trim()) return [];
  const q = query.trim();
  // Use parameterized query to avoid injection; FTS5 MATCH
  // highlight wraps matches in <b></b>, bm25 ranks
  const sql = `
    SELECT
      clips.id as clipId,
      clips.displayName as displayName,
      clips_fts.tags as tags,
      bm25(clips_fts) as rank,
      highlight(clips_fts, 0, '<b>', '</b>') as snippet
    FROM clips_fts
    JOIN clips ON clips.rowid = clips_fts.rowid
    WHERE clips_fts MATCH ?
    ORDER BY rank
    LIMIT ?;
  `;
  try {
    const res = await db.query(sql, [q, limit]);
    return (res.values ?? []) as unknown as SearchResult[];
  } catch {
    // Fallback for web stub without sqlite wasm: return empty
    return [];
  }
}

/**
 * Build FTS query for multi-tag filtering: "beach OR forest"
 */
export function buildTagFtsQuery(tags: string[]): string {
  if (tags.length === 0) return '';
  return tags.map((t) => `"${t}"`).join(' OR ');
}

/**
 * Helper to sync clip_tags → clips_fts.tags for BM25
 * Called after inserting tags for a clip
 */
export async function syncFtsTags(db: SQLiteDBConnection, clipId: string, tagsString: string): Promise<void> {
  // Fetch rowid for clip
  const row = await db.query(`SELECT rowid FROM clips WHERE id = ?`, [clipId]);
  const rowid = row.values?.[0]?.rowid as number | undefined;
  if (!rowid) return;
  const displayNameRow = await db.query(`SELECT displayName FROM clips WHERE id = ?`, [clipId]);
  const displayName = displayNameRow.values?.[0]?.displayName as string ?? '';
  // Delete old FTS entry + insert new with tags
  await db.run(`INSERT INTO clips_fts(clips_fts, rowid, displayName, tags) VALUES('delete', ?, ?, '')`, [rowid, displayName], false);
  await db.run(`INSERT INTO clips_fts(rowid, displayName, tags) VALUES (?, ?, ?)`, [rowid, displayName, tagsString], false);
}
