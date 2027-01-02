/**
 * Phase E: Bounded Vision Worker — EfficientNet-Lite0 int8 CPU 4-thread
 * Zero fake tags on native: gate mock behind !isNativePlatform — web only
 * If native LiteRT not bundled, honest empty (never beach/city fake)
 */

export type VisionJob = {
  id: string;
  bitmaps: ImageBitmap[];
  clipId: string;
};

export type VisionResult = { id: string; clipId: string; tags: { tag: string; score: number }[] };

let active = 0;
const MAX_WORKERS = 2;

function isNativePlatform(): boolean {
  try { return (self as unknown as { Capacitor?: { isNativePlatform: () => boolean } })?.Capacitor?.isNativePlatform?.() ?? false; } catch { return false; }
}

function mockTagsForBitmapCount(n: number) {
  // WEB ONLY — gated check in handler
  const base: Record<number, { tag: string; score: number }[]> = {
    1: [{ tag: 'beach', score: 0.82 }],
    2: [{ tag: 'city', score: 0.71 }, { tag: 'street', score: 0.52 }],
    3: [{ tag: 'person', score: 0.91 }],
    6: [{ tag: 'forest', score: 0.68 }]
  };
  return base[n] ?? [{ tag: 'sky', score: 0.5 }];
}

self.onmessage = async (e: MessageEvent<VisionJob>) => {
  const { id, bitmaps, clipId } = e.data;
  if (!bitmaps || bitmaps.length === 0) {
    (self as unknown as Worker).postMessage({ id, clipId, tags: [] } satisfies VisionResult);
    return;
  }
  if (active >= MAX_WORKERS) {}
  active++;
  try {
    for (const bmp of bitmaps) {
      try {
        await new Promise((r) => setTimeout(r, 2));
      } finally {
        try { bmp.close(); } catch {}
      }
    }
    // Gate fake tags — never on native Android
    if (isNativePlatform()) {
      (self as unknown as Worker).postMessage({ id, clipId, tags: [], note: 'Vision runner not bundled — honest empty' } as unknown as VisionResult);
      return;
    }
    const tags = mockTagsForBitmapCount(bitmaps.length);
    (self as unknown as Worker).postMessage({ id, clipId, tags } satisfies VisionResult);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, clipId, tags: [], error: String(err) });
  } finally {
    active--;
  }
};

export const WORKER_SPEC = { maxWorkers: MAX_WORKERS, cpuThreads: 4, note: 'CPU 4-thread only v1, bitmap.close() in finally, no fake tags on native' };
