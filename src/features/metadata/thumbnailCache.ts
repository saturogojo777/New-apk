import { Filesystem, Directory } from '@capacitor/filesystem';

const THUMBS_DIR = 'thumbnails';
const MAX_BYTES = 200 * 1024 * 1024; // 200 MB LRU cap per PR2 spec

export async function ensureThumbsDir(): Promise<void> {
  try {
    await Filesystem.mkdir({ path: THUMBS_DIR, directory: Directory.Data, recursive: true });
  } catch {}
}

export async function saveThumbnail(clipId: string, base64WebP: string): Promise<string> {
  await ensureThumbsDir();
  const path = `${THUMBS_DIR}/${clipId}.webp`;
  await Filesystem.writeFile({ path, data: base64WebP, directory: Directory.Data, recursive: true });
  await enforceLruCap();
  return path;
}

export async function getThumbnailUri(clipId: string): Promise<string | null> {
  const path = `${THUMBS_DIR}/${clipId}.webp`;
  try {
    const stat = await Filesystem.stat({ path, directory: Directory.Data });
    if (stat.size) return stat.uri ?? path;
  } catch {}
  return null;
}

async function enforceLruCap(): Promise<void> {
  try {
    const list = await Filesystem.readdir({ path: THUMBS_DIR, directory: Directory.Data });
    // files have mtime; sort by mtime ascending and delete oldest until under cap
    let total = 0;
    const entries: { name: string; mtime: number; size: number }[] = [];
    for (const f of list.files) {
      try {
        const st = await Filesystem.stat({ path: `${THUMBS_DIR}/${f.name}`, directory: Directory.Data });
        total += st.size;
        entries.push({ name: f.name, mtime: st.mtime ?? 0, size: st.size });
      } catch {}
    }
    if (total <= MAX_BYTES) return;
    entries.sort((a, b) => a.mtime - b.mtime);
    for (const e of entries) {
      if (total <= MAX_BYTES) break;
      try {
        await Filesystem.deleteFile({ path: `${THUMBS_DIR}/${e.name}`, directory: Directory.Data });
        total -= e.size;
      } catch {}
    }
  } catch {}
}

export const THUMBNAIL_SPEC = {
  width: 128,
  height: 72,
  format: 'webp' as const,
  maxBytes: MAX_BYTES,
  dir: THUMBS_DIR
};
