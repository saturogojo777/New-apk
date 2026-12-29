import { describe, it, expect } from 'vitest';
import { aspectBucket, durationBucket, brightnessTag, enrichClip } from '../../src/features/metadata/zeroAiExtractor';

describe('zeroAiExtractor', () => {
  it('buckets aspect correctly with rotation', () => {
    expect(aspectBucket(1080, 1920, 0)).toBe('9:16');
    expect(aspectBucket(1920, 1080, 0)).toBe('16:9');
    expect(aspectBucket(1080, 1080, 0)).toBe('1:1');
    // rotation 90 swaps
    expect(aspectBucket(1920, 1080, 90)).toBe('9:16');
  });

  it('buckets duration', () => {
    expect(durationBucket(3200)).toBe('<5s');
    expect(durationBucket(6000)).toBe('5–15s');
    expect(durationBucket(20000)).toBe('>15s');
  });

  it('tags brightness', () => {
    expect(brightnessTag(30)).toBe('night');
    expect(brightnessTag(150)).toBe('bright');
    expect(brightnessTag(90)).toBe('normal');
  });

  it('enriches clip', () => {
    const clip = { id: '1', fileUri: 'u', displayName: 'VID.mp4', durationMs: 3200, width: 1080, height: 1920, rotation: 0, hasAudio: 0, fileSize: 1000, createdAt: Date.now() } as any;
    const e = enrichClip(clip, 45);
    expect(e.aspect).toBe('9:16');
    expect(e.durationTag).toBe('<5s');
    expect(e.brightnessTag).toBe('night');
  });
});
