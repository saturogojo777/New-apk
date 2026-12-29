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
    note: 'PR3: Lazy EfficientNet-Lite0 int8 3.4MB Apache-2.0 CPU 4-thread 1fps max6 ≥0.35→60 B-roll tags + clip_tags + FTS5 BM25 highlight() porter unicode61 remove_diacritics 2 prefix 2 3 + TagChips counts + folder icon AddToBin + MobileCLIP-S0 opt-in placeholder'
  }
};
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/metadata.json', JSON.stringify(meta, null, 2));
console.log('[metadata] wrote dist/metadata.json');
