export const DB_NAME = 'broll_clip_brain';
export const DB_VERSION = 4;

// SQLite v1 baseline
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
`;

// PR2: FTS5 external-content + triggers for <50ms filtering
export const SCHEMA_V2_FTS = `
-- FTS5 virtual table indexing displayName + aspect/duration tags
CREATE VIRTUAL TABLE IF NOT EXISTS clips_fts USING fts5(
  displayName,
  tags,
  content='clips',
  content_rowid='rowid',
  tokenize='porter unicode61 "remove_diacritics 2"',
  prefix='2 3'
);

-- Triggers keep FTS in sync (never let FTS store its own copy)
CREATE TRIGGER IF NOT EXISTS clips_ai AFTER INSERT ON clips BEGIN
  INSERT INTO clips_fts(rowid, displayName, tags) VALUES (new.rowid, new.displayName, '');
END;

CREATE TRIGGER IF NOT EXISTS clips_ad AFTER DELETE ON clips BEGIN
  INSERT INTO clips_fts(clips_fts, rowid, displayName, tags) VALUES('delete', old.rowid, old.displayName, '');
END;

CREATE TRIGGER IF NOT EXISTS clips_au AFTER UPDATE ON clips BEGIN
  INSERT INTO clips_fts(clips_fts, rowid, displayName, tags) VALUES('delete', old.rowid, old.displayName, '');
  INSERT INTO clips_fts(rowid, displayName, tags) VALUES (new.rowid, new.displayName, '');
END;
`;

// PR3: creator B-roll tags + BM25 ranked search sync
export const SCHEMA_V3_TAGS = `
CREATE TABLE IF NOT EXISTS clip_tags (
  clipId TEXT NOT NULL,
  tag TEXT NOT NULL,
  score REAL NOT NULL,
  PRIMARY KEY (clipId, tag),
  FOREIGN KEY (clipId) REFERENCES clips(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_clip_tags_tag ON clip_tags(tag);
CREATE INDEX IF NOT EXISTS idx_clip_tags_clip ON clip_tags(clipId);
`;

// PR4: transcripts with timestamp + FTS5 for transcript:<query>
export const SCHEMA_V4_TRANSCRIPTS = `
CREATE TABLE IF NOT EXISTS transcripts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clipId TEXT NOT NULL,
  startMs INTEGER NOT NULL,
  endMs INTEGER NOT NULL,
  text TEXT NOT NULL,
  lang TEXT,
  FOREIGN KEY (clipId) REFERENCES clips(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_transcripts_clip ON transcripts(clipId);
CREATE INDEX IF NOT EXISTS idx_transcripts_start ON transcripts(startMs);

CREATE VIRTUAL TABLE IF NOT EXISTS transcript_fts USING fts5(
  text,
  content='transcripts',
  content_rowid='rowid',
  tokenize='porter unicode61 "remove_diacritics 2"',
  prefix='2 3'
);

CREATE TRIGGER IF NOT EXISTS transcripts_ai AFTER INSERT ON transcripts BEGIN
  INSERT INTO transcript_fts(rowid, text) VALUES (new.rowid, new.text);
END;
CREATE TRIGGER IF NOT EXISTS transcripts_ad AFTER DELETE ON transcripts BEGIN
  INSERT INTO transcript_fts(transcript_fts, rowid, text) VALUES('delete', old.rowid, old.text);
END;
CREATE TRIGGER IF NOT EXISTS transcripts_au AFTER UPDATE ON transcripts BEGIN
  INSERT INTO transcript_fts(transcript_fts, rowid, text) VALUES('delete', old.rowid, old.text);
  INSERT INTO transcript_fts(rowid, text) VALUES (new.rowid, new.text);
END;
`;
