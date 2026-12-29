import { describe, it, expect } from 'vitest';
import { DB_VERSION, SCHEMA_V1, SCHEMA_V2_FTS, SCHEMA_V3_TAGS, SCHEMA_V4_TRANSCRIPTS } from '../../src/types/db-schema';

describe('PR5 migrations v1->v4', () => {
  it('DB_VERSION is 4', () => {
    expect(DB_VERSION).toBe(4);
  });

  it('all schemas present', () => {
    expect(SCHEMA_V1).toContain('CREATE TABLE IF NOT EXISTS clips');
    expect(SCHEMA_V2_FTS).toContain('clips_fts USING fts5');
    expect(SCHEMA_V3_TAGS).toContain('clip_tags');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('transcripts');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('transcript_fts USING fts5');
  });

  it('db.ts runs migrations 1..4', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/lib/db.ts', 'utf8'));
    expect(src).toContain('current < 1');
    expect(src).toContain('current < 2');
    expect(src).toContain('current < 3');
    expect(src).toContain('current < 4');
    expect(src).toContain('SCHEMA_V4_TRANSCRIPTS');
  });
});
