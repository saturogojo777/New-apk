import { Filesystem, Directory } from '@capacitor/filesystem';

/**
 * All binary outputs go to Directory.Data (app-private, survives kill, not evictable)
 * per perf-memory skill §3
 */
export const DATA_DIR = Directory.Data;

export async function ensureDataDir(path: string): Promise<void> {
  try {
    await Filesystem.mkdir({ path, directory: DATA_DIR, recursive: true });
  } catch {
    // already exists
  }
}

export async function writeTextFile(path: string, data: string): Promise<string> {
  const res = await Filesystem.writeFile({ path, data, directory: DATA_DIR, recursive: true });
  return res.uri;
}

export async function readTextFile(path: string): Promise<string> {
  const res = await Filesystem.readFile({ path, directory: DATA_DIR });
  return res.data as string;
}

export async function fileExists(path: string): Promise<boolean> {
  try {
    await Filesystem.stat({ path, directory: DATA_DIR });
    return true;
  } catch {
    return false;
  }
}

export async function getUri(path: string): Promise<string> {
  const res = await Filesystem.getUri({ path, directory: DATA_DIR });
  return res.uri;
}
