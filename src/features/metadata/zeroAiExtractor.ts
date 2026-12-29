import type { Clip } from '../../types/clip';

export type AspectBucket = '9:16' | '16:9' | '1:1' | '4:3';
export type DurationBucket = '<5s' | '5–15s' | '>15s';

export function aspectBucket(width: number, height: number, rotation: number): AspectBucket {
  // Normalize for rotation 90/270
  const w = rotation === 90 || rotation === 270 ? height : width;
  const h = rotation === 90 || rotation === 270 ? width : height;
  if (!w || !h) return '9:16';
  const ratio = w / h;
  if (Math.abs(ratio - 9 / 16) < 0.15) return '9:16';
  if (Math.abs(ratio - 16 / 9) < 0.2) return '16:9';
  if (Math.abs(ratio - 1) < 0.12) return '1:1';
  return '4:3';
}

export function durationBucket(ms: number): DurationBucket {
  if (ms < 5000) return '<5s';
  if (ms <= 15000) return '5–15s';
  return '>15s';
}

export function brightnessTag(luma: number): 'night' | 'bright' | 'normal' {
  if (luma < 60) return 'night';
  if (luma > 140) return 'bright';
  return 'normal';
}

export type EnrichedClip = Clip & {
  aspect: AspectBucket;
  durationTag: DurationBucket;
  fpsBucket?: string;
  brightnessTag?: ReturnType<typeof brightnessTag>;
};

export function enrichClip(clip: Clip, luma?: number): EnrichedClip {
  return {
    ...clip,
    aspect: aspectBucket(clip.width, clip.height, clip.rotation),
    durationTag: durationBucket(clip.durationMs),
    brightnessTag: luma !== undefined ? brightnessTag(luma) : undefined,
    fpsBucket: clip.fps ? `${Math.round(clip.fps)} fps` : undefined
  };
}
