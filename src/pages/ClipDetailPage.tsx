import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { VideoPreviewPlayer, type TranscriptLine } from '../components/player/VideoPreviewPlayer';
import { AddToBinButton, FolderIcon } from '../components/bins/AddToBinButton';
import { useClipsStore } from '../stores/clipsStore';

const MOCK_LINES: TranscriptLine[] = [
  { startMs: 0, endMs: 2100, text: 'Assalamu alaikum, aj chai banate hain' },
  { startMs: 2100, endMs: 4800, text: 'pani garam karo, doodh shamil karo' },
  { startMs: 4800, endMs: 7200, text: 'theek hai, ab adrak dal dete hain' }
];

export function ClipDetailPage() {
  const { id } = useParams();
  const { clips } = useClipsStore();
  const clip = clips.find((c) => c.id === id) ?? clips[0];
  const hasAudio = clip ? clip.hasAudio === 1 : true;
  const [lines, setLines] = React.useState<TranscriptLine[]>(MOCK_LINES);
  const [transcriptQuery, setTranscriptQuery] = React.useState('');

  React.useEffect(() => {
    // Real: fetch transcripts from SQLite where clipId = id via transcript_fts
    // For demo, keep MOCK_LINES
  }, [id]);

  const filteredLines = React.useMemo(() => {
    if (!transcriptQuery) return lines;
    const q = transcriptQuery.toLowerCase();
    return lines.filter((l) => l.text.toLowerCase().includes(q));
  }, [lines, transcriptQuery]);

  // audio-presence badge must match transcript state
  const badgeText = hasAudio ? (lines.length > 0 ? 'transcribed ✓' : 'audio • not transcribed') : 'no-audio';

  return (
    <div className="p-4 flex flex-col gap-3 pb-6">
      <div className="flex items-center gap-2">
        <Link to="/" className="touch-target px-3 py-1 rounded-full bg-surface text-white border border-border text-xs pressable">← Library</Link>
        <div className="text-white text-sm font-medium truncate">{clip?.displayName ?? 'VID_20241229_101530.mp4'}</div>
      </div>

      <VideoPreviewPlayer src={clip?.fileUri ?? ''} lines={filteredLines} clipId={clip?.id} />

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-[11px] px-2 py-1 rounded-full border ${hasAudio ? 'bg-surface text-muted border-border' : 'bg-canvas text-muted border-border'}`}>{badgeText}</span>
        {clip && <AddToBinButton count={1} />}
        <span className="text-muted text-[11px] flex items-center gap-1"><FolderIcon className="w-3 h-3" /> Add to Bin uses folder icon</span>
      </div>

      <div className="bg-surface rounded-2xl p-3 border border-border">
        <div className="flex items-center justify-between">
          <span className="text-white text-sm">Search transcript</span>
          <span className="text-muted text-[11px]">highlight() • unicode61</span>
        </div>
        <div className="mt-2 flex gap-2">
          <input
            value={transcriptQuery}
            onChange={(e) => setTranscriptQuery(e.target.value)}
            placeholder="transcript:chai or chai"
            className="flex-1 bg-canvas border border-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted outline-none"
          />
          {transcriptQuery && <button onClick={() => setTranscriptQuery('')} className="touch-target px-3 rounded-xl bg-white text-canvas text-xs pressable">Clear</button>}
        </div>
        <div className="text-muted text-[11px] mt-1">Try transcript:chai — returns timestamps with highlight() snippets. Combined search supported.</div>
      </div>

      <div className="bg-surface rounded-2xl p-3 border border-border">
        <div className="text-white text-sm">Details</div>
        <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
          <div className="bg-canvas rounded-xl p-2 border border-border">
            <div className="text-muted">Duration</div>
            <div className="text-white">{clip ? `${(clip.durationMs / 1000).toFixed(1)}s` : '8.2s'} • 16kHz mono PCM</div>
          </div>
          <div className="bg-canvas rounded-xl p-2 border border-border">
            <div className="text-muted">Resolution</div>
            <div className="text-white">{clip ? `${clip.width}×${clip.height}` : '1080×1920'} • {clip?.rotation ? `${clip.rotation}°` : '0°'}</div>
          </div>
          <div className="bg-canvas rounded-xl p-2 border border-border">
            <div className="text-muted">Audio</div>
            <div className="text-white">{hasAudio ? 'has audio • STT ready' : 'no-audio • no transcript needed'}</div>
          </div>
          <div className="bg-canvas rounded-xl p-2 border border-border">
            <div className="text-muted">Processing</div>
            <div className="text-white">1–2 workers • 4-thread • Keep awake ON</div>
          </div>
        </div>
        <div className="text-muted text-[11px] mt-2">Zero GPL — native MediaExtractor → MediaCodec 16kHz mono, temp PCM deleted on finish & cancel.</div>
      </div>

      <div className="text-muted text-[11px] text-center">06 Clip Detail • 07 Jump Player — portrait locked, fullscreen only inside player</div>
    </div>
  );
}
