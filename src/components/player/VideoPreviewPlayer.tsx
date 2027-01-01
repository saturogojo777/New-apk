import React from 'react';
import { Capacitor } from '@capacitor/core';
import { hapticSelection } from '../../lib/haptics';

export type TranscriptLine = { startMs: number; endMs: number; text: string };

type Props = {
  src: string;
  poster?: string;
  lines: TranscriptLine[];
  clipId?: string;
};

/**
 * Clip Brain — Dark Studio Player (9:16) — Phase B real content://
 * - Handles real content:// URIs via Capacitor.convertFileSrc on native
 * - 9:16 container, cyan seek/timestamp, crisp controls
 * - Fullscreen landscape toggle ONLY inside player
 * - Transcript seek: video.currentTime = startMs / 1000, active cyan highlight + haptic
 */
export function VideoPreviewPlayer({ src, poster, lines }: Props) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [currentMs, setCurrentMs] = React.useState(0);
  const [durationMs, setDurationMs] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const playableSrc = React.useMemo(() => {
    if (!src) return '';
    // REAL: on Android WebView, content:// needs convertFileSrc to http://localhost/_capacitor_content_
    if (Capacitor.isNativePlatform() && src.startsWith('content://')) {
      try {
        return Capacitor.convertFileSrc(src);
      } catch {
        return src;
      }
    }
    return src;
  }, [src]);

  function seekTo(ms: number) {
    void hapticSelection();
    if (videoRef.current) {
      videoRef.current.currentTime = ms / 1000;
      videoRef.current.play().catch(() => {});
    }
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  function toggleFullscreen() {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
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
    const onDur = () => setDurationMs(Math.floor((v.duration || 0) * 1000));
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onErr = () => setError('Playback failed — check permission or codec support');
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('loadedmetadata', onDur);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('error', onErr);
    return () => {
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('loadedmetadata', onDur);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('error', onErr);
    };
  }, [playableSrc]);

  // Reset error when src changes
  React.useEffect(() => setError(null), [playableSrc]);

  const progress = durationMs ? (currentMs / durationMs) * 100 : 0;

  return (
    <div ref={containerRef} className={`bg-surface rounded-2xl overflow-hidden border border-border ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      {/* Player — 9:16 dark studio, rest of app stays portrait */}
      <div className={`relative bg-black ${isFullscreen ? 'h-[58vh]' : 'aspect-[9/16] max-h-[52vh]'}`}>
        <video
          ref={videoRef}
          src={playableSrc}
          poster={poster}
          playsInline
          preload="metadata"
          crossOrigin="anonymous"
          className="w-full h-full object-contain bg-black"
          onClick={togglePlay}
        />
        {/* Top scrim */}
        <div className="absolute top-0 inset-x-0 h-12 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur text-white text-[10px] font-mono px-2 py-1 rounded-full border border-white/10">
          {isFullscreen ? '● Landscape • fullscreen' : '9:16 • Portrait locked'}
        </div>
        {/* Center play/pause */}
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center pressable"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          <span className={`w-12 h-12 rounded-full bg-black/50 backdrop-blur border border-white/20 flex items-center justify-center text-white transition-opacity ${isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'}`}>
            {isPlaying ? '❚❚' : '▶'}
          </span>
        </button>
        {/* Bottom controls — cyan seek */}
        <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
          <div className="flex items-center gap-2">
            <button onClick={togglePlay} className="w-8 h-8 rounded-full bg-white/15 backdrop-blur border border-white/20 text-white flex items-center justify-center pressable flex-shrink-0">
              <span className="text-[10px]">{isPlaying ? '❚❚' : '▶'}</span>
            </button>
            <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden relative">
              <div className="h-1 bg-accent-cyan rounded-full transition-all duration-100" style={{ width: `${progress}%` }} />
              <div className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-accent-cyan shadow-sm border border-white/30" style={{ left: `calc(${progress}% - 5px)` }} />
            </div>
            <span className="text-white text-[10px] font-mono bg-black/40 px-1.5 py-0.5 rounded">
              {String(Math.floor(currentMs / 1000.0 / 60)).padStart(2, '0')}:{(Math.floor((currentMs / 1000) % 60)).toString().padStart(2, '0')}
            </span>
          </div>
        </div>
        <button
          onClick={toggleFullscreen}
          className="touch-target absolute bottom-12 right-2 w-8 h-8 rounded-full bg-black/50 backdrop-blur border border-white/20 text-white flex items-center justify-center pressable"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen landscape'}
        >
          <span className="text-xs">{isFullscreen ? '⤢' : '⛶'}</span>
        </button>
      </div>

      {error && (
        <div className="mx-3 mt-2 p-2 rounded-xl bg-[#1C2635] border border-[#EF4444]/30 text-[#F1F5F9] text-xs">
          {error} — original: <span className="font-mono text-[10px]">{src.slice(0, 40)}</span>
        </div>
      )}

      {/* Transcript — active cyan highlight */}
      <div className="p-3">
        <div className="flex items-center justify-between">
          <div className="text-text-primary text-sm font-semibold flex items-center gap-2">
            Transcript <span className="bg-accent-magenta text-white text-[9px] px-1.5 py-0.5 rounded-full">CC</span>
          </div>
          <span className="text-text-tertiary text-[11px]">{lines.length} segments • tap to seek</span>
        </div>
        <div className="text-text-tertiary text-[11px]">Exact-second seek • video.currentTime = startMs / 1000</div>
        <div className="mt-2 flex flex-col gap-1.5 max-h-48 overflow-auto">
          {lines.map((line, i) => {
            const active = currentMs >= line.startMs && currentMs < line.endMs;
            const mm = String(Math.floor(line.startMs / 60000)).padStart(2, '0');
            const ss = String(Math.floor((line.startMs % 60000) / 1000)).padStart(2, '0');
            return (
              <button
                key={i}
                onClick={() => seekTo(line.startMs)}
                className={`touch-target text-left px-3 py-2.5 rounded-xl text-xs flex gap-2 pressable min-h-[44px] transition-colors ${active ? 'bg-accent-cyan text-[#0A0E14] font-medium' : 'bg-canvas text-text-primary border border-border'}`}
              >
                <span className={`text-[11px] font-mono flex-shrink-0 ${active ? 'text-[#0A0E14]/70' : 'text-text-secondary'}`}>{mm}:{ss}</span>
                <span className="flex-1 leading-snug">{line.text}</span>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#0A0E14] self-center flex-shrink-0" aria-hidden />}
              </button>
            );
          })}
          {lines.length === 0 && <div className="text-text-secondary text-xs py-3 text-center">No transcript — run STT to generate timestamps.</div>}
        </div>
      </div>
    </div>
  );
}
