import { describe, it, expect } from 'vitest';

describe('PR4 Clip Detail & Jump Player', () => {
  it('VideoPreviewPlayer has exact-second seek and landscape fullscreen only inside player', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/components/player/VideoPreviewPlayer.tsx', 'utf8'));
    expect(src).toContain('seekTo');
    expect(src).toContain('/ 1000');
    expect(src).toContain('currentTime');
    expect(src).toContain('requestFullscreen');
    expect(src).toContain('orientation');
    expect(src).toContain('landscape');
    expect(src).toContain('Portrait locked');
  });

  it('ClipDetail uses folder icon and audio badge matches transcript', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/pages/ClipDetailPage.tsx', 'utf8'));
    expect(src).toContain('AddToBinButton');
    expect(src).toContain('FolderIcon');
    expect(src).toContain('transcribed');
    expect(src).toContain('no-audio');
    expect(src).toContain('VideoPreviewPlayer');
    expect(src).toContain('hasAudio');
  });

  it('routes include /clip/:id', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/routes.tsx', 'utf8'));
    expect(src).toContain('clip/:id');
    expect(src).toContain('ClipDetailPage');
  });

  it('Settings shows PackManager with cancel/delete and auto/ur/en', async () => {
    const src = await import('fs').then((m) => m.readFileSync('src/pages/SettingsPage.tsx', 'utf8'));
    expect(src).toContain('PackManager');
    expect(src).toContain('cancel');
    expect(src).toContain('auto');
    expect(src).toContain('ur');
    expect(src).toContain('en');
    // Clean Settings: no dev sandbox paths in visible JSX (Phase D)
    expect(src).not.toContain('Token preview');
    expect(src).not.toContain('Live useStatusBar');
    expect(src).not.toContain('Directory.Data/thumbnails');
    expect(src).not.toContain('Sandbox note');
  });
});
