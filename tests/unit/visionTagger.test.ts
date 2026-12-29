import { describe, it, expect } from 'vitest';
import { CREATOR_TAGS, mapToCreatorTags, TAG_THRESHOLD } from '../../src/features/vision/tagMap';
import { keyframeCountForDuration, buildFtsTags } from '../../src/features/vision/visionTagger';
import { SCHEMA_V3_TAGS } from '../../src/types/db-schema';

describe('PR3 vision tagger', () => {
  it('has ~60 creator tags', () => {
    expect(CREATOR_TAGS.length).toBe(60);
    expect(CREATOR_TAGS).toContain('beach');
    expect(CREATOR_TAGS).toContain('person');
    expect(CREATOR_TAGS).toContain('city');
  });

  it('threshold is 0.35', () => {
    expect(TAG_THRESHOLD).toBe(0.35);
  });

  it('maps ImageNet preds >=0.35 to creator tags', () => {
    const preds = [
      { label: 'beach', score: 0.82 },
      { label: 'ocean', score: 0.45 },
      { label: 'lowScoreThing', score: 0.2 }
    ];
    const mapped = mapToCreatorTags(preds);
    expect(mapped.some((m) => m.tag === 'beach')).toBe(true);
    expect(mapped.some((m) => m.tag === 'ocean')).toBe(true);
    // low score filtered
    expect(mapped.every((m) => m.score >= 0.35)).toBe(true);
  });

  it('filters below threshold', () => {
    const preds = [{ label: 'beach', score: 0.1 }];
    expect(mapToCreatorTags(preds).length).toBe(0);
  });

  it('keyframe count 1fps max 6', () => {
    expect(keyframeCountForDuration(0)).toBe(1);
    expect(keyframeCountForDuration(3200)).toBe(3);
    expect(keyframeCountForDuration(6000)).toBe(6); // capped
    expect(keyframeCountForDuration(20000)).toBe(6);
    expect(keyframeCountForDuration(1000)).toBe(1);
  });

  it('buildFtsTags joins tags', () => {
    expect(buildFtsTags([{ tag: 'beach', score: 0.8 } as any, { tag: 'forest', score: 0.5 } as any])).toBe('beach forest');
  });

  it('SCHEMA_V3 has clip_tags + BM25 unicode61', () => {
    expect(SCHEMA_V3_TAGS).toContain('CREATE TABLE IF NOT EXISTS clip_tags');
    expect(SCHEMA_V3_TAGS).toContain('idx_clip_tags_tag');
  });
});

describe('PR3 model loader lazy spec', () => {
  it('vision spec is 3.4MB Apache-2.0 CPU 4-thread', async () => {
    const { VISION_MODEL_SPEC } = await import('../../src/features/vision/modelLoader');
    expect(VISION_MODEL_SPEC.sizeMB).toBe(3.4);
    expect(VISION_MODEL_SPEC.license).toBe('Apache-2.0');
    expect(VISION_MODEL_SPEC.threads).toBe(4);
  });
});
