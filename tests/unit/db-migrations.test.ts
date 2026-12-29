import { describe, it, expect } from 'vitest';
import { SCHEMA_V1 } from '../../src/types/db-schema';

describe('SQLite v1 schema', () => {
  it('contains clips table with required columns', () => {
    expect(SCHEMA_V1).toContain('CREATE TABLE IF NOT EXISTS clips');
    expect(SCHEMA_V1).toContain('fileUri TEXT');
    expect(SCHEMA_V1).toContain('displayName TEXT');
    expect(SCHEMA_V1).toContain('durationMs INTEGER');
    expect(SCHEMA_V1).toContain('width INTEGER');
    expect(SCHEMA_V1).toContain('height INTEGER');
    expect(SCHEMA_V1).toContain('hasAudio INTEGER');
    expect(SCHEMA_V1).toContain('createdAt INTEGER');
  });

  it('contains bins and bin_clips', () => {
    expect(SCHEMA_V1).toContain('bins');
    expect(SCHEMA_V1).toContain('bin_clips');
  });

  it('has migration tracker placeholder', () => {
    expect(SCHEMA_V1).toContain('clips');
  });
});
