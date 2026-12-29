import React from 'react';

export type TranscriptLine = { startMs: number; endMs: number; text: string };

type Props = {
  src: string;
  poster?: string;
  lines: TranscriptLine[];
  clipId?: string;
};

/**
 * PR4: Exact-Second Jump Player (06+07)
 * - <video> with tappable transcript lines → seek to startMs/1000
 * - Landscape fullscreen toggle ONLY inside this player, rest of app stays portrait 9:16
 */
export function VideoPreviewPlayer({ src, poster, lines }: Props) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [currentMs, setCurrentMs] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  function seekTo(ms: number) {
    if (videoRef.current) {
      videoRef.current.currentTime = ms / 1000;
      videoRef.current.play().catch(() => {});
    }
  }

  function toggleFullscreen() {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {});
      }
      setIsFullscreen(true);
      // Landscape only inside player: try to lock orientation if available
      try {
        const so = (screen as unknown as { orientation?: { lock: (o: string) => Promise<void> } })?.orientation;
        so?.lock('landscape').catch(() => {});
      } catch {}
    } else {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
      try {
        const so = (screen as unknown as { orientation?: { unlock: () => void } })?.orientation;
        so?.unlock();
      } catch {}
    }
  }

  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => setCurrentMs(Math.floor(v.currentTime * 1000));
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, []);

  return (
    <div ref={containerRef} className={`bg-surface rounded-2xl overflow-hidden border border-border ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      <div className={`relative bg-canvas ${isFullscreen ? 'h-[60vh]' : 'aspect-[9/16] max-h-[50vh]'}`}>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain"
        />
        <button
          onClick={toggleFullscreen}
          className="touch-target absolute bottom-2 right-2 w-9 h-9 rounded-full bg-canvas/80 text-white border border-border flex items-center justify-center pressable"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen landscape'}
        >
          <span className="text-xs">{isFullscreen ? '⤢' : '⛶'}</span>
        </button>
        {!isFullscreen && <div className="absolute top-2 left-2 bg-canvas/80 text-muted text-[10px] px-2 py-1 rounded-full border border-border">Portrait locked • fullscreen only here</div>}
      </div>
      <div className="p-3">
        <div className="text-white text-sm font-medium">Transcript • tap to jump</div>
        <div className="text-muted text-[11px]">Exact-second seek • {lines.length} segments • {isFullscreen ? 'landscape fullscreen ON' : 'portrait 9:16'}</div>
        <div className="mt-2 flex flex-col gap-1.5 max-h-48 overflow-auto">
          {lines.map((line, i) => {
            const active = currentMs >= line.startMs && currentMs < line.endMs;
            const mm = String(Math.floor(line.startMs / 60000)).padStart(2, '0');
            const ss = String(Math.floor((line.startMs % 60000) / 1000)).padStart(2, '0');
            return (
              <button
                key={i}
                onClick={() => seekTo(line.startMs)}
                className={`touch-target text-left px-3 py-2 rounded-xl text-xs flex gap-2 pressable ${active ? 'bg-white text-canvas' : 'bg-canvas text-white border border-border'}`}
              >
                <span className={`text-[11px] font-mono ${active ? 'text-canvas' : 'text-muted'}`}>{mm}:{ss}</span>
                <span className="flex-1">{line.text}</span>
              </button>
            );
          })}
          {lines.length === 0 && <div className="text-muted text-xs py-2">No transcript — run STT (auto/ur/en) to generate timestamps.</div>}
        </div>
        <div className="text-muted text-[10px] mt-2">Real-device: sherpa-onnx AAR (MIT) → 16kHz mono PCM via MediaExtractor/MediaCodec. Sandbox shows mock.</div>
      </div>
    </div>
  );
}
