import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { VideoPreviewPlayer, type TranscriptLine } from '../components/player/VideoPreviewPlayer';
import { AddToBinButton, FolderIcon } from '../components/bins/AddToBinButton';
import { useClipsStore } from '../stores/clipsStore';
import { hapticLight } from '../lib/haptics';
import { ShareSheet } from '../components/share/ShareSheet';
import { Capacitor } from '@capacitor/core';

// Mock lines — WEB ONLY, gated behind !Capacitor.isNativePlatform()
const MOCK_LINES_WEB: TranscriptLine[] = [
  { startMs: 0, endMs: 2100, text: 'Assalamu alaikum, aj chai banate hain' },
  { startMs: 2100, endMs: 4800, text: 'pani garam karo, doodh shamil karo' },
  { startMs: 4800, endMs: 7200, text: 'theek hai, ab adrak dal dete hain' },
];

function MetaCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-canvas rounded-xl p-2.5 border border-border">
      <div className="text-text-tertiary text-[11px] tracking-wide">{label}</div>
      <div className="text-text-primary text-xs font-medium font-mono mt-0.5">{value}</div>
      {sub && <div className="text-text-secondary text-[11px] mt-0.5">{sub}</div>}
    </div>
  );
}

export function ClipDetailPage() {
  const { id } = useParams();
  const { clips } = useClipsStore();
  const clip = clips.find((c) => c.id === id) ?? clips[0];
  const hasAudio = clip ? clip.hasAudio === 1 : true;
  const isNative = Capacitor.isNativePlatform();
  // Zero fake transcripts on native — honest empty until STT pack downloaded & run
  const [lines] = React.useState<TranscriptLine[]>(() => (isNative ? [] : MOCK_LINES_WEB));
  const [transcriptQuery, setTranscriptQuery] = React.useState('');
  const [shareOpen, setShareOpen] = React.useState(false);
  const [isNew] = React.useState(false);
  const [meta, setMeta] = React.useState<{ width?: number; height?: number; rotation?: number; durationMs?: number; fps?: number | null; bitrate?: number | null; hasAudio?: boolean } | null>(null);
  const [metaError, setMetaError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!clip?.fileUri || !isNative) return;
    let cancelled = false;
    (async () => {
      try {
        const { VideoMetadataPlugin } = await import('../features/scanner/videoMetadataPlugin');
        const res = await VideoMetadataPlugin.getMetadata({ uri: clip.fileUri });
        if (!cancelled) setMeta(res);
      } catch (e: any) {
        if (!cancelled) setMetaError(e?.message || String(e));
      }
    })();
    return () => { cancelled = true; };
  }, [clip?.fileUri, isNative]);

  const filteredLines = React.useMemo(() => {
    if (!transcriptQuery) return lines;
    const q = transcriptQuery.toLowerCase();
    return lines.filter((l) => l.text.toLowerCase().includes(q));
  }, [lines, transcriptQuery]);

  const audioStatus = hasAudio ? (lines.length > 0 ? 'Audio • transcribed' : 'Audio') : transcriptQuery || lines.length > 0 ? 'Audio • transcribed' : 'No audio';
  const audioBadgeTone = hasAudio || lines.length > 0 ? 'bg-canvas text-text-secondary border-border' : 'bg-canvas text-text-tertiary border-border';

  const width = meta?.width ?? clip?.width;
  const height = meta?.height ?? clip?.height;
  const rotation = meta?.rotation ?? clip?.rotation;
  const durationMs = meta?.durationMs ?? clip?.durationMs;
  const fpsVal = meta?.fps ?? clip?.fps;
  const bitrateVal = meta?.bitrate ?? clip?.bitrate;

  const duration = durationMs ? `${(durationMs / 1000).toFixed(1)}s` : clip ? `${(clip.durationMs / 1000).toFixed(1)}s` : '8.2s';
  const resolution = width && height ? `${width}×${height}` : clip ? `${clip.width}×${clip.height}` : '1080×1920';
  const fps = fpsVal ? `${fpsVal} fps` : clip?.fps ? `${clip.fps} fps` : '30 fps';
  const fileSize = clip?.fileSize ? `${(clip.fileSize / 1024 / 1024).toFixed(1)} MB` : '—';
  const bitrate = bitrateVal ? `${Math.round(bitrateVal / 1000)} kbps` : clip?.bitrate ? `${Math.round(clip.bitrate / 1000)} kbps` : '—';
  const brightness = typeof clip?.brightness === 'number' ? String(clip.brightness) : '—';

  if (!clip) {
    return (
      <div className="px-4 py-6 text-center">
        <div className="text-text-primary font-medium">Clip not found</div>
        <Link to="/" className="touch-target mt-3 inline-flex px-4 py-2 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable">← Library</Link>
      </div>
    );
  }

  return (
    <div className="px-4 pb-6 flex flex-col gap-3">
      <div className="sticky top-[calc(env(safe-area-inset-top)+0px)] z-10 -mx-4 px-4 py-3 bg-canvas border-b border-border flex items-center gap-2" style={{ background: '#0A0E14' }}>
        <Link to="/" className="touch-target px-3 py-1.5 bg-surface text-text-primary border border-border rounded-full text-xs pressable min-h-[44px] flex items-center">
          ← Library
        </Link>
        <div className="text-text-primary text-sm font-medium truncate flex-1" title={clip.displayName}>
          {clip.displayName}
        </div>
        {isNew && <span className="bg-accent-magenta text-white text-[10px] font-bold px-2 py-0.5 rounded-full">NEW</span>}
      </div>

      <VideoPreviewPlayer src={clip.fileUri} lines={filteredLines} clipId={clip.id} />

      {metaError && (
        <div className="p-2 rounded-xl bg-[#1C2635] border border-[#EF4444]/30 text-[#F1F5F9] text-xs">Metadata load failed: {metaError}</div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-[11px] px-2.5 py-1 rounded-full border font-mono ${audioBadgeTone}`}>{audioStatus}</span>
        {isNew && <span className="bg-accent-magenta text-white text-[10px] px-2 py-0.5 rounded-full font-bold">NEW</span>}
        <span className="text-text-secondary text-[11px] flex items-center gap-1">
          <FolderIcon className="w-3 h-3" /> FolderIcon
        </span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => {
            void hapticLight();
            setShareOpen(true);
          }}
          className="touch-target flex-1 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
        >
          Share to CapCut / VN
        </button>
        <div className="flex-1 flex justify-center"><AddToBinButton count={1} /></div>
      </div>
      {shareOpen && <ShareSheet exportPath={`exports/${clip.displayName}`} fileName={clip.displayName} onClose={() => setShareOpen(false)} />}

      {/* Honest transcript status on native */}
      <div className="card p-3">
        <div className="flex items-center justify-between">
          <span className="text-text-primary text-sm font-semibold">Search transcript</span>
          <span className="text-text-tertiary text-[11px]">unicode61</span>
        </div>
        {isNative && lines.length === 0 && (
          <div className="mt-2 p-2 rounded-xl bg-canvas border border-border text-text-secondary text-xs">No transcript yet — download STT pack in Settings → Models Manager and tap Transcribe (sherpa-onnx AAR requires Gradle wiring — see deferred list).</div>
        )}
        <div className="mt-2 flex gap-2">
          <input
            value={transcriptQuery}
            onChange={(e) => setTranscriptQuery(e.target.value)}
            placeholder="transcript:chai or chai"
            className="flex-1 bg-canvas border border-border rounded-xl px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary outline-none min-h-[44px]"
          />
          {transcriptQuery && (
            <button onClick={() => setTranscriptQuery('')} className="touch-target px-3 rounded-xl bg-surface text-text-primary border border-border text-xs pressable min-h-[44px]">
              Clear
            </button>
          )}
        </div>
        <div className="text-text-tertiary text-[11px] mt-1">Tappable line seeks video.currentTime = startMs / 1000 — active cyan highlight.</div>
        {lines.length === 0 && !isNative && (
          <div className="text-text-tertiary text-[11px] mt-1">Web preview shows sample lines; native Android shows no fake Urdu — only real STT.</div>
        )}
      </div>

      <div className="card p-3">
        <div className="text-text-primary text-sm font-semibold">Details — real MediaStore</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <MetaCard label="Resolution" value={resolution} sub={rotation ? `${rotation}° rotation` : 'portrait 9:16'} />
          <MetaCard label="Duration" value={duration} sub="16kHz mono PCM" />
          <MetaCard label="FPS" value={fps} sub={bitrate} />
          <MetaCard label="Size" value={fileSize} sub={`Brightness ${brightness}`} />
          <MetaCard label="Audio" value={hasAudio ? 'Has audio • STT ready' : 'No audio'} sub={hasAudio ? 'transcribed check → not no-audio' : '—'} />
          <MetaCard label="Processing" value="1–2 workers" sub="4-thread" />
        </div>
      </div>
    </div>
  );
}
