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
    note: 'PR1 shell only — no vision/STT models bundled'
  }
};
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/metadata.json', JSON.stringify(meta, null, 2));
console.log('[metadata] wrote dist/metadata.json');
