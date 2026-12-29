import { describe, it, expect } from 'vitest';
import { SCHEMA_V2_FTS } from '../../src/types/db-schema';
import { buildTagFtsQuery } from '../../src/lib/search';

describe('FTS5 search', () => {
  it('has porter unicode61 remove_diacritics prefix 2 3', () => {
    expect(SCHEMA_V2_FTS).toContain("tokenize='porter unicode61");
    expect(SCHEMA_V2_FTS).toContain('remove_diacritics 2');
    expect(SCHEMA_V2_FTS).toContain("prefix='2 3'");
    expect(SCHEMA_V2_FTS).toContain("content='clips'");
  });

  it('builds tag FTS query OR joined', () => {
    expect(buildTagFtsQuery(['beach'])).toBe('"beach"');
    expect(buildTagFtsQuery(['beach', 'forest'])).toBe('"beach" OR "forest"');
    expect(buildTagFtsQuery([])).toBe('');
  });

  it('searchClipsFts uses BM25 + highlight (static check)', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/lib/search.ts', 'utf8'));
    expect(src).toContain('bm25(clips_fts)');
    expect(src).toContain('highlight(clips_fts');
  });

  it('worker is bounded 1-2 with bitmap.close()', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/workers/vision.worker.ts', 'utf8'));
    expect(src).toContain('bitmap.close()');
    expect(src).toContain('MAX_WORKERS = 2');
  });

  it('AddToBin uses folder icon (proper)', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/components/bins/AddToBinButton.tsx', 'utf8'));
    expect(src).toContain('M3 7a2');
    // folder/bin icon path, not delete icon
    expect(src).toContain('AddToBinButton');
    expect(src).toContain('FolderIcon');
  });
});
