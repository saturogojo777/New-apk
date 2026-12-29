/**
 * PR4: FTS5 Search helper — BM25 ranked search with highlight() and remove_diacritics
 * Supports clips_fts + transcript_fts (porter unicode61 remove_diacritics 2, prefix 2 3)
 * Query syntax: "chai", "transcript:chai", combined search
 */
import type { SQLiteDBConnection } from '@capacitor-community/sqlite';

export type SearchResult = {
  clipId: string;
  displayName: string;
  tags: string;
  rank: number;
  snippet: string;
};

export type TranscriptSearchResult = {
  clipId: string;
  text: string;
  startMs: number;
  endMs: number;
  rank: number;
  snippet: string; // highlight() snippet
};

/**
 * Run FTS5 BM25 ranked search on clips_fts.
 */
export async function searchClipsFts(db: SQLiteDBConnection, query: string, limit = 30): Promise<SearchResult[]> {
  if (!query || !query.trim()) return [];
  const q = query.trim();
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
    return [];
  }
}

/**
 * PR4: transcript:<query> search on transcript_fts with highlight()
 */
export async function searchTranscriptFts(
  db: SQLiteDBConnection,
  query: string,
  limit = 30
): Promise<TranscriptSearchResult[]> {
  if (!query || !query.trim()) return [];
  const q = query.trim();
  const sql = `
    SELECT
      transcripts.clipId as clipId,
      transcripts.text as text,
      transcripts.startMs as startMs,
      transcripts.endMs as endMs,
      bm25(transcript_fts) as rank,
      highlight(transcript_fts, 0, '<b>', '</b>') as snippet
    FROM transcript_fts
    JOIN transcripts ON transcripts.rowid = transcript_fts.rowid
    WHERE transcript_fts MATCH ?
    ORDER BY rank
    LIMIT ?;
  `;
  try {
    const res = await db.query(sql, [q, limit]);
    return (res.values ?? []) as unknown as TranscriptSearchResult[];
  } catch {
    return [];
  }
}

/**
 * Parse combined query: if starts with "transcript:" use transcript_fts, else search both
 */
export function parseQuery(query: string): { isTranscript: boolean; term: string } {
  const t = query.trim();
  if (t.toLowerCase().startsWith('transcript:')) {
    return { isTranscript: true, term: t.slice('transcript:'.length).trim() };
  }
  return { isTranscript: false, term: t };
}

export function buildTagFtsQuery(tags: string[]): string {
  if (tags.length === 0) return '';
  return tags.map((t) => `"${t}"`).join(' OR ');
}

export async function syncFtsTags(db: SQLiteDBConnection, clipId: string, tagsString: string): Promise<void> {
  const row = await db.query(`SELECT rowid FROM clips WHERE id = ?`, [clipId]);
  const rowid = row.values?.[0]?.rowid as number | undefined;
  if (!rowid) return;
  const displayNameRow = await db.query(`SELECT displayName FROM clips WHERE id = ?`, [clipId]);
  const displayName = displayNameRow.values?.[0]?.displayName as string ?? '';
  await db.run(`INSERT INTO clips_fts(clips_fts, rowid, displayName, tags) VALUES('delete', ?, ?, '')`, [rowid, displayName], false);
  await db.run(`INSERT INTO clips_fts(rowid, displayName, tags) VALUES (?, ?, ?)`, [rowid, displayName, tagsString], false);
}

/**
 * Combined search helper for UI: returns both clip and transcript hits
 */
export async function searchCombined(
  db: SQLiteDBConnection,
  query: string,
  limit = 30
): Promise<{ clips: SearchResult[]; transcripts: TranscriptSearchResult[] }> {
  const { isTranscript, term } = parseQuery(query);
  if (isTranscript) {
    const transcripts = await searchTranscriptFts(db, term, limit);
    return { clips: [], transcripts };
  }
  // Try both: clips + transcripts
  const [clips, transcripts] = await Promise.all([searchClipsFts(db, term, limit), searchTranscriptFts(db, term, limit)]);
  return { clips, transcripts };
}
