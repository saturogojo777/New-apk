import { describe, it, expect } from 'vitest';

function parseDurationMs(v: number): 'short' | 'medium' | 'long' {
  if (v < 5000) return 'short';
  if (v <= 15000) return 'medium';
  return 'long';
}

function aspectBucket(w: number, h: number, rotation: number): string {
  const isPortrait = rotation === 90 || rotation === 270 ? h < w : h > w;
  // simplified
  if (isPortrait && Math.abs(w - h * 0.56) < 100) return '9:16';
  if (!isPortrait) return '16:9';
  return '1:1';
}

describe('range parsers', () => {
  it('buckets duration', () => {
    expect(parseDurationMs(3200)).toBe('short');
    expect(parseDurationMs(6200)).toBe('medium');
    expect(parseDurationMs(20000)).toBe('long');
  });

  it('buckets aspect', () => {
    expect(aspectBucket(1080, 1920, 0)).toBe('9:16');
    expect(aspectBucket(1920, 1080, 0)).toBe('16:9');
  });
});
