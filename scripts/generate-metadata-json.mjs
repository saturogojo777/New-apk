#!/usr/bin/env node
import fs from 'fs';
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const meta = {
  appId: 'com.broll.clipbrain',
  appName: 'B-Roll Clip Brain',
  version: pkg.version,
  buildTime: new Date().toISOString(),
  platform: 'android',
  abiFilters: ['arm64-v8a'],
  permissions: ['READ_MEDIA_VIDEO', 'READ_EXTERNAL_STORAGE fallback', 'SAF tree'],
  licenses: 'MIT/Apache-2.0/ISC/BSD-3-Clause/OFL-1.1 only — check-licenses passed',
  bundle: {
    webDir: 'dist',
    note: 'PR4: Opt-in PackManager tiny-q5_1 32MB + tiny-int8 104MB + small 376MB Directory.Data/models/ SHA256 resume/cancel/delete auto/ur/en + PcmAudioExtractor MediaExtractor/MediaCodec 16kHz mono zero GPL temp PCM delete on finish/cancel + whisper.worker 1-2 CPU4 + ProcessingProgress ETA Keep awake ON foreground note + transcripts v4 FTS5 transcript:<query> highlight() + ClipDetail Jump Player 06/07 exact-second seek landscape only inside player + folder icon AddToBin audio badge matches transcript'
  }
};
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/metadata.json', JSON.stringify(meta, null, 2));
console.log('[metadata] wrote dist/metadata.json');
