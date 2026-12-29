/**
 * PR4: Bounded Whisper STT Worker (1–2 workers, CPU 4-thread only for v1)
 * - Input: 16kHz mono PCM path or Float32Array
 * - Output: segments {startMs, endMs, text}
 * - Must not block main thread; bounded reuse per perf-memory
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

function mockSegments(clipId: string): WhisperSegment[] {
  // deterministic mock transcripts for demo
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
    // Simulate CPU 4-thread sherpa-onnx inference (real: await sherpa.decode(pcm))
    // Must respect pack lazy load — zero bytes until user taps Download
    // Real implementation: const asr = await loadWhisperPack('tiny-q5_1'); asr.transcribe(pcm)
    await new Promise((r) => setTimeout(r, 80)); // mock decode
    if (activeJobs > MAX_WORKERS) {
      // backpressure stub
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
    // Note: temp PCM deletion handled by main thread on finish + on cancel
  }
};

export const WHISPER_WORKER_SPEC = {
  maxWorkers: MAX_WORKERS,
  cpuThreads: 4,
  engine: 'sherpa-onnx (MIT/Apache-2.0) deferred to device QA; sandbox uses mock',
  note: 'Bounded 1–2 workers, Keep awake ON, cancel kills worker + deletes temp PCM'
} as const;
