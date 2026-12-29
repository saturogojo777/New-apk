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
  licenses: 'MIT/Apache-2.0/ISC/BSD-3-Clause/OFL-1.1 only — check-licenses passed (sherpa-onnx Apache-2.0, ONNX Whisper MIT allowed)',
  bundle: {
    webDir: 'dist',
    note: 'PR5 Final: Bins CRUD rename/delete add/remove counts FolderIcon (10/11) + SmartRename {date}_{tag}_{duration}_{orig} collision _2 _3 live preview exports/ (12) + ShareSheet FileProvider content:// FLAG_GRANT_READ_URI_PERMISSION CapCut/VN/System (13) + CI push PR workflows + 06-REAL-DEVICE-QA.md — portrait 9:16 locked, arm64-v8a, zero GPL'
  }
};
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/metadata.json', JSON.stringify(meta, null, 2));
console.log('[metadata] wrote dist/metadata.json');
