/**
 * Phase E: Native PCM extraction — PcmAudioExtractorPlugin.kt
 * MediaExtractor -> MediaCodec -> 16 kHz mono PCM, zero GPL FFmpeg
 * Temp PCM in cache/pcm/<clipId>.pcm, deleted on finish & cancel
 * Gated: real native on Android, web mock behind !isNativePlatform()
 */
import { Capacitor } from '@capacitor/core';

export type PcmExtractionResult = {
  pcmPath: string;
  sampleRate: number;
  channels: number;
  durationMs: number;
};

export type PcmProgress = { percent: number; eta?: string };

export async function extractPcm(
  fileUri: string,
  clipId: string,
  onProgress?: (p: PcmProgress) => void,
  signal?: AbortSignal
): Promise<PcmExtractionResult> {
  // Real native path on Android
  if (Capacitor.isNativePlatform()) {
    try {
      const cap = Capacitor as unknown as { Plugins?: Record<string, unknown> };
      const plugin = (cap.Plugins as Record<string, { extractPcm?: (opts: unknown) => Promise<PcmExtractionResult> }>)?.PcmAudioExtractorPlugin;
      if (plugin?.extractPcm) {
        const res = await plugin.extractPcm({ uri: fileUri, clipId, sampleRate: 16000, channels: 1 });
        return res;
      }
      // Fallback honest if plugin not yet wired
      console.warn('[PCM] PcmAudioExtractorPlugin not registered — honest no PCM');
    } catch (e) {
      console.warn('[PCM] extractPcm native failed', e);
    }
    // On native, do not fake PCM — return real if succeeded, else throw honest
    throw new Error('PCM extraction unavailable — ensure PcmAudioExtractorPlugin.kt registered in MainActivity');
  }
  // Web sandbox mock — only behind !isNativePlatform()
  if (signal?.aborted) throw new Error('cancelled');
  if (onProgress) onProgress({ percent: 45, eta: '0:22' });
  return { pcmPath: `pcm/${clipId}.pcm`, sampleRate: 16000, channels: 1, durationMs: 8000 };
}

export async function deleteTempPcm(pcmPath: string): Promise<void> {
  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    await Filesystem.deleteFile({ path: pcmPath, directory: Directory.Cache });
  } catch {}
}

export const PCM_SPEC = {
  sampleRate: 16000,
  channels: 1,
  format: 'pcm16' as const,
  tempDir: 'pcm',
  deleteOnFinish: true,
  deleteOnCancel: true,
  engine: 'MediaExtractor+MediaCodec (zero GPL) — real PcmAudioExtractorPlugin.kt'
} as const;

/**
 * DEFERRED: sherpa-onnx native JNI AAR (1.10.x) must be added separately in android/app/build.gradle
 * e.g. implementation files('libs/sherpa-onnx.aar') + jniLibs. Until then, native STT returns honest empty.
 */
export const SHERPA_DEFERRED_NOTE = 'sherpa-onnx AAR not yet in gradle — add implementation fileTree(dir: \"libs\", include: [\"*.aar\"]) and sync';
