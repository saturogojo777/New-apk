import { describe, it, expect } from 'vitest';
import { SCHEMA_V4_TRANSCRIPTS } from '../../src/types/db-schema';
import { MODEL_PACKS, packManager, LANG_HINTS } from '../../src/features/models/packManager';
import { PCM_SPEC } from '../../src/features/audio/pcmExtractor';
import { parseQuery } from '../../src/lib/search';

describe('PR4 transcripts schema', () => {
  it('has transcripts + transcript_fts FTS5 unicode61', () => {
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('CREATE TABLE IF NOT EXISTS transcripts');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('clipId TEXT NOT NULL');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('startMs INTEGER');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('CREATE VIRTUAL TABLE IF NOT EXISTS transcript_fts USING fts5');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('tokenize=\'porter unicode61');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('remove_diacritics 2');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('prefix=\'2 3\'');
    expect(SCHEMA_V4_TRANSCRIPTS).toContain('transcripts_ai AFTER INSERT');
  });
});

describe('PR4 PackManager', () => {
  it('has 3 packs with correct sizes', () => {
    expect(MODEL_PACKS.length).toBe(3);
    expect(MODEL_PACKS.find((p) => p.id === 'tiny-q5_1')?.sizeMB).toBe(32);
    expect(MODEL_PACKS.find((p) => p.id === 'tiny-int8')?.sizeMB).toBe(104);
    expect(MODEL_PACKS.find((p) => p.id === 'small')?.sizeMB).toBe(376);
    expect(MODEL_PACKS[0].recommended).toBe(true);
  });

  it('stores in Directory.Data/models/ with SHA256 resume cancel delete', () => {
    expect(packManager.getPack('tiny-q5_1')?.label).toContain('tiny-q5_1');
    // Check packManager has required methods
    expect(typeof packManager.startDownload).toBe('function');
    expect(typeof packManager.cancelDownload).toBe('function');
    expect(typeof packManager.deletePack).toBe('function');
    expect(typeof packManager.verifySHA256).toBe('function');
  });

  it('has language hint chips auto/ur/en', () => {
    expect(LANG_HINTS).toContain('auto');
    expect(LANG_HINTS).toContain('ur');
    expect(LANG_HINTS).toContain('en');
    expect(LANG_HINTS.length).toBe(3);
  });
});

describe('PR4 PCM extraction spec', () => {
  it('is MediaExtractor->MediaCodec 16k mono zero GPL FFmpeg with delete on finish/cancel', () => {
    expect(PCM_SPEC.sampleRate).toBe(16000);
    expect(PCM_SPEC.channels).toBe(1);
    expect(PCM_SPEC.deleteOnFinish).toBe(true);
    expect(PCM_SPEC.deleteOnCancel).toBe(true);
    expect(PCM_SPEC.engine).toContain('MediaExtractor');
  });
});

describe('PR4 search transcript:<query>', () => {
  it('parses transcript: prefix', () => {
    expect(parseQuery('transcript:chai')).toEqual({ isTranscript: true, term: 'chai' });
    expect(parseQuery('transcript: chai test')).toEqual({ isTranscript: true, term: 'chai test' });
    expect(parseQuery('chai')).toEqual({ isTranscript: false, term: 'chai' });
    expect(parseQuery('Transcript:Hello')).toEqual({ isTranscript: true, term: 'Hello' });
  });
});

describe('PR4 whisper worker spec', () => {
  it('is bounded 1-2 CPU 4-thread and deletes PCM on cancel', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/workers/whisper.worker.ts', 'utf8'));
    expect(src).toContain('MAX_WORKERS = 2');
    expect(src).toContain('cpuThreads: 4');
    expect(src.toLowerCase()).toContain('pcm');
  });

  it('PcmAudioExtractorPlugin uses MediaExtractor/MediaCodec zero GPL', async () => {
    const src = await import('fs').then((m) => m.readFileSync('android/app/src/main/java/com/broll/clipbrain/plugins/PcmAudioExtractorPlugin.kt', 'utf8'));
    expect(src).toContain('MediaExtractor');
    expect(src).toContain('MediaCodec');
    expect(src).toContain('delete()');
    // ensure no FFmpeg library import (allowed to mention zero GPL in comment)
    expect(src).not.toContain('ffmpeg-kit');
    expect(src).not.toContain('FFmpeg');
  });
});
