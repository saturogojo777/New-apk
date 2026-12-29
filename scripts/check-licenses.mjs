#!/usr/bin/env node
import fs from 'fs';

const forbiddenPkgs = ['pdf-lib-enhanced', 'mupdf.js', 'ffmpeg-kit', '@ffmpeg/ffmpeg'];
let failed = false;

// Only flag actual GPL-licensed packages via package-lock license field, not mere mention
if (fs.existsSync('package-lock.json')) {
  try {
    const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
    const pkgs = lock.packages || {};
    for (const [name, meta] of Object.entries(pkgs)) {
      const lic = meta.license;
      if (lic && /^(GPL|AGPL)/i.test(lic.trim())) {
        console.error(`[check:licenses] forbidden license ${lic} in ${name}`);
        failed = true;
      }
    }
  } catch {}
  // fallback string check only for banned package names
  const content = fs.readFileSync('package-lock.json', 'utf8');
  for (const term of forbiddenPkgs) {
    if (content.includes(`"node_modules/${term}"`) || content.includes(`"${term}":`)) {
      console.error(`[check:licenses] banned package found in lock: ${term}`);
      failed = true;
    }
  }
}

if (fs.existsSync('package.json')) {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
  const blocklist = ['mupdf.js', 'pdf-lib-enhanced', 'ffmpeg-kit', '@ffmpeg/ffmpeg', 'tesseract.js'];
  for (const dep of blocklist) {
    if (allDeps[dep]) {
      console.error(`[check:licenses] banned dependency present: ${dep}`);
      failed = true;
    }
  }
}

if (failed) {
  console.error('[check:licenses] FAILED — remove GPL/AGPL packages.');
  process.exit(1);
} else {
  console.log('[check:licenses] OK — no GPL/AGPL found.');
}
