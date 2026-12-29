#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const dist = 'dist';
const limitKb = 600;

if (!fs.existsSync(dist)) {
  console.log('[check:bloat] dist not found — skipping (run build first)');
  process.exit(0);
}

let totalKb = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else totalKb += stat.size / 1024;
  }
}

walk(dist);
console.log(`[check:bloat] dist size: ${totalKb.toFixed(1)} KB (limit ${limitKb} KB)`);
if (totalKb > limitKb) {
  console.error(`[check:bloat] FAILED — dist exceeds ${limitKb} KB`);
  process.exit(1);
} else {
  console.log('[check:bloat] OK');
}
