import { describe, it, expect } from 'vitest';
import { THUMBNAIL_SPEC } from '../../src/features/metadata/thumbnailCache';

describe('thumbnailCache spec', () => {
  it('is 128x72 WebP with 200MB cap', () => {
    expect(THUMBNAIL_SPEC.width).toBe(128);
    expect(THUMBNAIL_SPEC.height).toBe(72);
    expect(THUMBNAIL_SPEC.format).toBe('webp');
    expect(THUMBNAIL_SPEC.maxBytes).toBe(200 * 1024 * 1024);
    expect(THUMBNAIL_SPEC.dir).toBe('thumbnails');
  });
});
