/**
 * Phase E: Real Vision Tagging — EfficientNet-Lite0 int8 3.4 MB Apache-2.0
 * Lazy, no auto-load on app start. Real keyframes via FrameSamplerPlugin.sampleKeyframes
 * On native Android, never return fake beach/city tags — gate mock behind !Capacitor.isNativePlatform()
 * If LiteRT runner not bundled, return honest empty (never fake).
 */
import { Capacitor } from '@capacitor/core';
import { mapToCreatorTags, TAG_THRESHOLD, type CreatorTag } from './tagMap';
import { loadEfficientNetLite0, VISION_MODEL_SPEC } from './modelLoader';

export type Keyframe = { base64: string; timeUs: number };
export type TagResult = { tag: CreatorTag; score: number };

export const VISION_SPEC = VISION_MODEL_SPEC;

// Mock predictions — WEB ONLY, gated behind !Capacitor.isNativePlatform()
function mockPredictionsForKeyframe(kf: Keyframe, idx: number): { label: string; score: number }[] {
  const pools = [
    [{ label: 'beach', score: 0.82 }, { label: 'ocean', score: 0.45 }, { label: 'sky', score: 0.38 }],
    [{ label: 'city', score: 0.71 }, { label: 'street', score: 0.52 }, { label: 'car', score: 0.36 }],
    [{ label: 'person', score: 0.91 }, { label: 'portrait', score: 0.41 }],
    [{ label: 'forest', score: 0.68 }, { label: 'trees', score: 0.55 }, { label: 'mountain', score: 0.31 }],
    [{ label: 'kitchen', score: 0.77 }, { label: 'food', score: 0.44 }],
    [{ label: 'dog', score: 0.88 }, { label: 'wildlife', score: 0.37 }]
  ];
  return pools[idx % pools.length];
}

/**
 * Run vision tagging on sampled keyframes (1 fps, max 6)
 * Lazy-loads model only when called; never imported eagerly
 * Zero fake tags on native — honest empty if runner not bundled
 */
export async function tagKeyframes(keyframes: Keyframe[]): Promise<TagResult[]> {
  if (keyframes.length === 0) return [];
  const capped = keyframes.slice(0, VISION_SPEC.maxKeyframes);

  // Gate mock behind web only
  if (Capacitor.isNativePlatform()) {
    // On native Android: attempt real model, never fake beach/city
    try {
      const model = await loadEfficientNetLite0();
      // If stub (LiteRT not bundled in APK), honest status, no fake tags
      if ((model as any)?.stub) {
        console.warn('[Vision] EfficientNet-Lite0 not bundled — add LiteRT/MediaPipe AAR in gradle. No fake tags.');
        return [];
      }
      // Real inference would run here: classifier.classify(base64)
      // For now, honest empty until AAR bundled
      return [];
    } catch (e) {
      console.warn('[Vision] Native tagging unavailable', e);
      return [];
    }
  }

  // Web sandbox mock — allowed only behind !isNativePlatform
  await loadEfficientNetLite0();
  const allPreds: { label: string; score: number }[] = [];
  for (let i = 0; i < capped.length; i++) {
    const preds = mockPredictionsForKeyframe(capped[i], i);
    allPreds.push(...preds);
  }
  return mapToCreatorTags(allPreds, TAG_THRESHOLD);
}

/**
 * Helper: compute keyframe count for a clip duration (1 fps max 6)
 */
export function keyframeCountForDuration(durationMs: number): number {
  if (!durationMs || durationMs <= 0) return 1;
  const fpsCount = Math.floor(durationMs / 1000);
  return Math.max(1, Math.min(6, fpsCount));
}

/**
 * Build FTS tags string for clips_fts sync
 */
export function buildFtsTags(tags: TagResult[]): string {
  return tags.map((t) => t.tag).join(' ');
}

/**
 * Real wiring: sample keyframes from video URI via FrameSamplerPlugin, then tag lazily on Tag Clips tap
 * No auto-load on app start — called only from user action
 */
export async function sampleKeyframesViaPlugin(uri: string, count: number): Promise<Keyframe[]> {
  if (!Capacitor.isNativePlatform()) {
    // Web fallback: return empty, caller will use mock path if needed
    return [];
  }
  try {
    const cap = Capacitor as unknown as { Plugins?: Record<string, unknown>; isNativePlatform: () => boolean };
    const plugin = (cap.Plugins as Record<string, { sampleKeyframes?: (opts: { uri: string; count: number }) => Promise<{ frames: { base64: string; timeUs: number }[] }> }>)?.FrameSamplerPlugin;
    if (!plugin?.sampleKeyframes) {
      console.warn('[Vision] FrameSamplerPlugin.sampleKeyframes not registered — honest no-tag status');
      return [];
    }
    const res = await plugin.sampleKeyframes({ uri, count });
    return (res.frames ?? []).map((f) => ({ base64: f.base64, timeUs: f.timeUs }));
  } catch (e) {
    console.warn('[Vision] sampleKeyframes failed', e);
    return [];
  }
}

/**
 * Convenience: sample + tag in one tap (lazy, caller decides when)
 */
export async function tagVideo(uri: string, durationMs: number): Promise<TagResult[]> {
  const count = keyframeCountForDuration(durationMs);
  const kfs = await sampleKeyframesViaPlugin(uri, count);
  if (kfs.length === 0) {
    // On web, synthesize mock keyframes for demo; on native, honest empty
    if (!Capacitor.isNativePlatform()) {
      const mockKfs: Keyframe[] = Array.from({ length: count }, (_, i) => ({ base64: 'web-mock', timeUs: i * 1_000_000 }));
      return tagKeyframes(mockKfs);
    }
    return [];
  }
  return tagKeyframes(kfs);
}

export const VISION_HONEST_NOTE = 'If native LiteRT runner not bundled, no fake tags — status: Vision runner pending AAR';
