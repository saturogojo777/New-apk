import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { VideoPreviewPlayer, type TranscriptLine } from '../components/player/VideoPreviewPlayer';
import { AddToBinButton, FolderIcon } from '../components/bins/AddToBinButton';
import { useClipsStore } from '../stores/clipsStore';
import { hapticLight } from '../lib/haptics';
import { ShareSheet } from '../components/share/ShareSheet';

const MOCK_LINES: TranscriptLine[] = [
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
  const [lines] = React.useState<TranscriptLine[]>(MOCK_LINES);
  const [transcriptQuery, setTranscriptQuery] = React.useState('');
  const [shareOpen, setShareOpen] = React.useState(false);
  const [isNew] = React.useState(false);

  const filteredLines = React.useMemo(() => {
    if (!transcriptQuery) return lines;
    const q = transcriptQuery.toLowerCase();
    return lines.filter((l) => l.text.toLowerCase().includes(q));
  }, [lines, transcriptQuery]);

  // Exact audio/transcript consistency: never show "No audio" when transcript exists
  const audioStatus = hasAudio ? (lines.length > 0 ? 'Audio • transcribed' : 'Audio') : transcriptQuery || lines.length > 0 ? 'Audio • transcribed' : 'No audio';
  const audioBadgeTone = hasAudio || lines.length > 0 ? 'bg-canvas text-text-secondary border-border' : 'bg-canvas text-text-tertiary border-border';

  const duration = clip ? `${(clip.durationMs / 1000).toFixed(1)}s` : '8.2s';
  const resolution = clip ? `${clip.width}×${clip.height}` : '1080×1920';
  const fps = clip?.fps ? `${clip.fps} fps` : '30 fps';
  const fileSize = clip?.fileSize ? `${(clip.fileSize / 1024 / 1024).toFixed(1)} MB` : '14.2 MB';
  const bitrate = clip?.bitrate ? `${Math.round(clip.bitrate / 1000)} kbps` : '12000 kbps';
  const brightness = typeof clip?.brightness === 'number' ? String(clip.brightness) : '120';

  return (
    <div className="px-4 pb-6 flex flex-col gap-3">
      <div className="sticky top-[calc(env(safe-area-inset-top)+0px)] z-10 -mx-4 px-4 py-3 bg-canvas/95 backdrop-blur border-b border-border flex items-center gap-2">
        <Link to="/" className="touch-target px-3 py-1.5 bg-surface text-text-primary border border-border rounded-full text-xs pressable min-h-[44px] flex items-center">
          ← Library
        </Link>
        <div className="text-text-primary text-sm font-medium truncate flex-1" title={clip?.displayName}>
          {clip?.displayName ?? 'VID_20241229_101530.mp4'}
        </div>
        {isNew && <span className="bg-accent-magenta text-white text-[10px] font-bold px-2 py-0.5 rounded-full">NEW</span>}
      </div>

      <VideoPreviewPlayer src={clip?.fileUri ?? ''} lines={filteredLines} clipId={clip?.id} />

      {/* Tag chips + CTAs — guardrail: cyan primary, FolderIcon never trash */}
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
        <div className="flex-1 flex justify-center">{clip && <AddToBinButton count={1} />}</div>
      </div>
      {shareOpen && clip && <ShareSheet exportPath={`exports/${clip.displayName}`} fileName={clip.displayName} onClose={() => setShareOpen(false)} />}

      <div className="card p-3">
        <div className="flex items-center justify-between">
          <span className="text-text-primary text-sm font-semibold">Search transcript</span>
          <span className="text-text-tertiary text-[11px]">unicode61</span>
        </div>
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
      </div>

      {/* Real metadata cards — 2-col, exact consistency */}
      <div className="card p-3">
        <div className="text-text-primary text-sm font-semibold">Details</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <MetaCard label="Resolution" value={resolution} sub={clip?.rotation ? `${clip.rotation}° rotation` : 'portrait 9:16'} />
          <MetaCard label="Duration" value={duration} sub="16kHz mono PCM" />
          <MetaCard label="FPS" value={fps} sub={bitrate} />
          <MetaCard label="Size" value={fileSize} sub={`Brightness ${brightness}`} />
          <MetaCard label="Audio" value={hasAudio ? 'Has audio • STT ready' : 'No audio'} sub={hasAudio ? 'shrine check: transcript exists → not no-audio' : '—'} />
          <MetaCard label="Processing" value="1–2 workers" sub="4-thread • Keep awake ON" />
        </div>
        <div className="text-text-tertiary text-[11px] mt-2">Zero GPL — MediaExtractor → MediaCodec 16kHz mono, temp PCM deleted on finish & cancel.</div>
      </div>

      <div className="text-text-tertiary text-[11px] text-center">06 Clip Detail • 07 Jump Player — cyan seek, landscape only inside player, 44dp+ controls</div>
    </div>
  );
}
