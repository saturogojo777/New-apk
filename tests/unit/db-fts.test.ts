import { describe, it, expect } from 'vitest';
import { SCHEMA_V1, SCHEMA_V2_FTS } from '../../src/types/db-schema';

describe('DB FTS5 migration', () => {
  it('creates clips_fts virtual table', () => {
    expect(SCHEMA_V2_FTS).toContain('CREATE VIRTUAL TABLE IF NOT EXISTS clips_fts USING fts5');
    expect(SCHEMA_V2_FTS).toContain("tokenize='porter unicode61");
    expect(SCHEMA_V2_FTS).toContain("prefix='2 3'");
    expect(SCHEMA_V2_FTS).toContain("content='clips'");
  });

  it('has sync triggers', () => {
    expect(SCHEMA_V2_FTS).toContain('clips_ai AFTER INSERT');
    expect(SCHEMA_V2_FTS).toContain('clips_ad AFTER DELETE');
    expect(SCHEMA_V2_FTS).toContain('clips_au AFTER UPDATE');
  });

  it('v1 still has clips', () => {
    expect(SCHEMA_V1).toContain('CREATE TABLE IF NOT EXISTS clips');
  });
});
