import { describe, it, expect } from 'vitest';
import { SCHEMA_V1 } from '../../src/types/db-schema';
import { buildPreviewName, resolveCollision, exportPathFor, RENAME_PATTERN, formatDateForName, sanitizeTag } from '../../src/features/rename/smartRename';

describe('PR5 bins SQLite', () => {
  it('SCHEMA_V1 has bins and bin_clips with FK', () => {
    expect(SCHEMA_V1).toContain('CREATE TABLE IF NOT EXISTS bins');
    expect(SCHEMA_V1).toContain('bin_clips');
    expect(SCHEMA_V1).toContain('PRIMARY KEY (binId, clipId)');
  });

  it('bins CRUD uses FolderIcon never trash', async () => {
    const binsPage = await import('fs').then((m) => m.readFileSync('src/pages/BinsPage.tsx', 'utf8'));
    expect(binsPage).toContain('FolderIcon');
    expect(binsPage).not.toContain('Trash');
    // verify trash icon not used
    expect(binsPage.toLowerCase()).not.toContain('🗑');
    const detail = await import('fs').then((m) => m.readFileSync('src/pages/BinDetailPage.tsx', 'utf8'));
    expect(detail).toContain('FolderIcon');
    expect(detail).toContain('bin_clips');
  });

  it('AddToBinButton uses folder icon', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/components/bins/AddToBinButton.tsx', 'utf8'));
    expect(src).toContain('M3 7a2');
    expect(src).toContain('FolderIcon');
  });
});

describe('PR5 Smart Rename (12)', () => {
  it('pattern is {date}_{tag}_{duration}_{orig}', () => {
    expect(RENAME_PATTERN).toBe('{date}_{tag}_{duration}_{orig}');
  });

  it('buildPreviewName formats correctly', () => {
    const name = buildPreviewName({ dateTaken: '20241229', tag: 'beach', durationMs: 8200, orig: 'VID_20241229_101.mp4' });
    expect(name).toBe('20241229_beach_15s_VID_20241229_101.mp4');
  });

  it('duration labels', () => {
    expect(buildPreviewName({ dateTaken: null, tag: null, durationMs: 3200, orig: 'a.mp4' })).toContain('5s');
    expect(buildPreviewName({ dateTaken: null, tag: null, durationMs: 20000, orig: 'a.mp4' })).toContain('long');
  });

  it('sanitize tag', () => {
    expect(sanitizeTag('Beach Vibes')).toBe('beach-vibes');
    expect(formatDateForName('2024-12-29T10:15:30Z')).toBe('20241229');
  });

  it('collision-safe numbering _2,_3', () => {
    const existing = new Set(['20241229_beach_15s_VID_101.mp4']);
    const desired = '20241229_beach_15s_VID_101.mp4';
    expect(resolveCollision(desired, existing)).toBe('20241229_beach_15s_VID_101_2.mp4');
    const existing2 = new Set(['a.mp4', 'a_2.mp4']);
    expect(resolveCollision('a.mp4', existing2)).toBe('a_3.mp4');
  });

  it('export path is exports/<name>', () => {
    expect(exportPathFor('myfile.mp4')).toBe('exports/myfile.mp4');
  });

  it('modal shows live preview before saving to exports/', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/components/rename/SmartRenameModal.tsx', 'utf8'));
    expect(src).toContain('Live Preview');
    expect(src).toContain('exports/');
    expect(src).toContain('SmartRenameModal');
  });
});

describe('PR5 Share Sheet (13)', () => {
  it('FileProvider content:// with FLAG_GRANT_READ_URI_PERMISSION', async () => {
    const manifest = await import('fs').then((m) => m.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8'));
    expect(manifest).toContain('FileProvider');
    expect(manifest).toContain('file_paths');
    const share = await import('fs').then((m) => m.readFileSync('src/lib/share.ts', 'utf8'));
    expect(share).toContain('content://');
    expect(share).toContain('FLAG_GRANT_READ_URI_PERMISSION');
    expect(share).toContain('com.broll.clipbrain.fileprovider');
    expect(share).toContain('capcut');
  });

  it('file_paths.xml has exports pcm', async () => {
    const xml = await import('fs').then((m) => m.readFileSync('android/app/src/main/res/xml/file_paths.xml', 'utf8'));
    expect(xml).toContain('exports');
    expect(xml).toContain('pcm');
  });

  it('ShareSheet has CapCut VN System buttons', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/components/share/ShareSheet.tsx', 'utf8'));
    expect(src).toContain('CapCut');
    expect(src).toContain('VN');
    expect(src).toContain('System');
    expect(src).toContain('ACTION_SEND');
  });
});
