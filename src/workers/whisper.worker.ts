/**
 * Phase E: Bounded Whisper STT Worker — 1–2 workers CPU 4-thread
 * Zero fake transcripts on native — gate Urdu chai mock behind !isNativePlatform()
 * Real sherpa-onnx JNI AAR deferred — honest note until Gradle wiring
 */

export type WhisperJob = {
  id: string;
  clipId: string;
  pcmPath?: string;
  pcmData?: Float32Array;
  langHint?: 'auto' | 'ur' | 'en';
  packId?: 'tiny-q5_1' | 'tiny-int8' | 'small';
};

export type WhisperSegment = { startMs: number; endMs: number; text: string };
export type WhisperResult = {
  id: string;
  clipId: string;
  segments: WhisperSegment[];
  langDetected?: string;
};

let activeJobs = 0;
const MAX_WORKERS = 2;

function isNativePlatform(): boolean {
  try { return (self as unknown as { Capacitor?: { isNativePlatform: () => boolean } })?.Capacitor?.isNativePlatform?.() ?? false; } catch { return false; }
}

function mockSegments(clipId: string): WhisperSegment[] {
  // WEB ONLY — never fake Urdu on native Android
  if (isNativePlatform()) return [];
  if (clipId.includes('chai') || clipId === '1') {
    return [
      { startMs: 0, endMs: 2100, text: 'Assalamu alaikum, aj chai banate hain' },
      { startMs: 2100, endMs: 4800, text: 'pani garam karo, doodh shamil karo' },
      { startMs: 4800, endMs: 7200, text: 'theek hai, ab adrak dal dete hain' }
    ];
  }
  return [
    { startMs: 0, endMs: 1500, text: 'Hello world, this is a test clip' },
    { startMs: 1500, endMs: 3400, text: 'Searching for B-roll moments' }
  ];
}

self.onmessage = async (e: MessageEvent<WhisperJob>) => {
  const { id, clipId, langHint } = e.data;
  activeJobs++;
  try {
    await new Promise((r) => setTimeout(r, 80));
    if (isNativePlatform()) {
      // On native, do not fake transcripts — require real sherpa-onnx AAR (deferred, see Phase E notes)
      const result: WhisperResult = { id, clipId, segments: [], langDetected: langHint ?? 'auto' };
      (self as unknown as Worker).postMessage(result);
      return;
    }
    const segments = mockSegments(clipId);
    const result: WhisperResult = {
      id,
      clipId,
      segments,
      langDetected: langHint === 'auto' ? 'ur' : langHint ?? 'auto'
    };
    (self as unknown as Worker).postMessage(result);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, clipId, segments: [], error: String(err) } as unknown as WhisperResult);
  } finally {
    activeJobs--;
  }
};

export const WHISPER_WORKER_SPEC = {
  maxWorkers: MAX_WORKERS,
  cpuThreads: 4,
  engine: 'sherpa-onnx (MIT/Apache-2.0) — native JNI AAR to be added in android/app/build.gradle (deferred); sandbox uses mock gated by !isNativePlatform',
  note: 'Bounded 1–2 workers, Keep awake ON, cancel kills worker + deletes temp PCM cache/pcm/'
} as const;
