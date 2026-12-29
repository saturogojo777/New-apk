export const DB_NAME = 'broll_clip_brain';
export const DB_VERSION = 1;

// SQLite v1 schema — matches 00-RESEARCH-VERDICT.md spec
export const SCHEMA_V1 = `
CREATE TABLE IF NOT EXISTS clips (
  id TEXT PRIMARY KEY,
  fileUri TEXT NOT NULL,
  displayName TEXT NOT NULL,
  durationMs INTEGER NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  rotation INTEGER NOT NULL,
  fps REAL,
  bitrate INTEGER,
  hasAudio INTEGER NOT NULL,
  brightness REAL,
  fileSize INTEGER NOT NULL,
  dateTaken TEXT,
  createdAt INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS bins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  createdAt INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS bin_clips (
  binId TEXT NOT NULL,
  clipId TEXT NOT NULL,
  addedAt INTEGER NOT NULL,
  PRIMARY KEY (binId, clipId)
);

-- FTS5 external-content for fast ranked search (PR2+ will add triggers)
-- Keep in v1 as no-op placeholder; full FTS will land in PR2 migration
`;
