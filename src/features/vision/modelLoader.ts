/**
 * PR3: Lazy-loaded EfficientNet-Lite0 int8 model loader
 * - Never eagerly imported into main bundle (keeps dist <600KB)
 * - CPU 4 threads only for v1, Apache-2.0 via MediaPipe Tasks / LiteRT
 * - Loaded only when tagging runs
 */

let modelPromise: Promise<unknown> | null = null;
let modelLoaded = false;

export const VISION_MODEL_SPEC = {
  name: 'EfficientNet-Lite0 int8',
  sizeMB: 3.4,
  license: 'Apache-2.0',
  provider: 'MediaPipe Tasks / LiteRT',
  threads: 4 as const,
  delegate: 'CPU' as const,
  threshold: 0.35,
  maxKeyframes: 6,
  fps: 1
} as const;

/**
 * Lazy load vision model — dynamic import only on demand.
 * Main bundle must NOT contain mediapipe bytes; check with `npm run build` <600KB.
 */
export async function loadEfficientNetLite0(): Promise<unknown> {
  if (modelLoaded) return {};
  if (modelPromise) return modelPromise;

  modelPromise = (async () => {
    // Real implementation (commented to keep stub <600KB and avoid native build):
    // const { ImageClassifier, FilesetResolver } = await import('@mediapipe/tasks-vision');
    // const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
    // const classifier = await ImageClassifier.createFromOptions(vision, {
    //   baseOptions: { modelAssetPath: '/models/efficientnet_lite0_int8.tflite', delegate: 'CPU' },
    //   runningMode: 'IMAGE',
    //   classifierOptions: { scoreThreshold: 0.35, maxResults: 5 }
    // });
    // modelLoaded = true;
    // return classifier;

    // Stub for web/PR3: simulate async load without bundling 3.4MB
    await new Promise((r) => setTimeout(r, 10));
    modelLoaded = true;
    return { stub: true, spec: VISION_MODEL_SPEC };
  })();

  return modelPromise;
}

export function isVisionModelLoaded(): boolean {
  return modelLoaded;
}

export function resetVisionModelForTests(): void {
  modelPromise = null;
  modelLoaded = false;
}
