import { useVirtualizer } from '@tanstack/react-virtual';
import React from 'react';
import { Link } from 'react-router-dom';
import type { Clip } from '../../types/clip';
import { hapticLight } from '../../lib/haptics';

function formatDuration(ms?: number) {
  if (!ms) return '';
  const s = Math.round(ms / 1000);
  if (s < 60) return `00:${String(s).padStart(2, '0')}`;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function ClipCell({ clip }: { clip: Clip }) {
  const dur = formatDuration(clip.durationMs);
  const aspect = clip.width && clip.height ? (clip.width > clip.height ? '16:9' : '9:16') : '9:16';
  const hasAudio = clip.hasAudio === 1;
  const tags = (clip as unknown as { tags?: string[] })?.tags ?? [];
  const transcript = (clip as unknown as { transcript?: string })?.transcript;
  const isNew = (clip as unknown as { isNew?: boolean })?.isNew === true;
  const isCC = hasAudio && !!transcript;

  return (
    <Link
      to={`/clip/${clip.id}`}
      onClick={() => void hapticLight()}
      className="group bg-surface rounded-xl overflow-hidden pressable relative block border border-border hover:border-border-strong transition-colors"
    >
      <div className="aspect-[9/16] bg-canvas relative overflow-hidden shimmer">
        {/* Subtle thumb placeholder with center icon */}
        <div className="absolute inset-0 flex items-center justify-center text-text-tertiary text-[10px]">{aspect}</div>
        {/* Bottom gradient scrim for readable badges */}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" aria-hidden />
        {/* Top-left tiny magenta indicator ONLY for NEW / CC */}
        {(isNew || isCC) && (
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
            {isNew && <span className="bg-accent-magenta text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full tracking-wide">NEW</span>}
            {isCC && <span className="bg-accent-magenta text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full tracking-wide">CC</span>}
          </div>
        )}
        {/* Duration pill bottom-right — mono, readable over scrim */}
        {dur && (
          <span className="absolute bottom-1 right-1 bg-black/70 backdrop-blur text-white text-[10px] font-mono px-1.5 py-0.5 rounded-md border border-white/10">
            {dur}
          </span>
        )}
        {/* Aspect badge top-right subtle */}
        <span className="absolute top-1 right-1 bg-canvas/80 backdrop-blur text-text-secondary text-[9px] px-1.5 py-0.5 rounded-full border border-border">{aspect}</span>
      </div>
      <div className="p-2">
        {/* Clean truncated filename — no mid-word breaks, ellipsis */}
        <div className="truncate-strict text-xs text-text-primary font-medium leading-tight" title={clip.displayName}>
          {clip.displayName}
        </div>
        <div className="mt-1 flex items-center gap-1">
          <span className="text-[10px] font-mono text-text-secondary bg-canvas px-1.5 py-0.5 rounded-full border border-border">{dur || '—'}</span>
          {tags.slice(0, 1).map((t) => (
            <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-full bg-canvas text-text-secondary border border-border truncate max-w-[64px]">
              {t}
            </span  >
          ))}
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-surface rounded-xl overflow-hidden border border-border">
      <div className="aspect-[9/16] shimmer" />
      <div className="p-2 space-y-1.5">
        <div className="h-3 rounded bg-canvas shimmer" />
        <div className="h-2 rounded bg-canvas shimmer w-2/3" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 gap-2" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function EmptyState({ onRescan, isNativePermissionDenied }: { onRescan?: () => void; isNativePermissionDenied?: boolean }) {
  if (isNativePermissionDenied) {
    return (
      <div className="bg-surface rounded-2xl p-6 border border-border text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-canvas border border-border flex items-center justify-center text-text-secondary">◧</div>
        <div className="text-text-primary font-medium mt-3">Permission needed</div>
        <p className="text-text-secondary text-xs mt-1">Allow Photos & Videos to scan your clips. Go to Settings → Permissions → Photos and Videos → Allow all.</p>
        <button onClick={onRescan} className="touch-target mt-4 px-5 py-2.5 bg-accent-cyan text-[#0A0E14] rounded-full text-sm font-semibold pressable">Open Settings</button>
      </div>
    );
  }
  return (
    <div className="bg-surface rounded-2xl p-6 border border-border text-center">
      <div className="w-12 h-12 mx-auto rounded-full bg-canvas border border-border flex items-center justify-center text-text-secondary">▭</div>
      <div className="text-text-primary font-medium mt-3">No videos yet</div>
      <p className="text-text-secondary text-xs mt-1">Tap Scan New to index your VID_*.mp4 — 100% on-device, no upload.</p>
    </div>
  );
}

export function PullToRefreshIndicator({ refreshing }: { refreshing: boolean }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-2 transition-all ${refreshing ? 'opacity-100' : 'opacity-0 h-0 py-0 overflow-hidden'}`} aria-live="polite">
      <span className="w-4 h-4 rounded-full border-2 border-accent-cyan border-t-transparent animate-spin" aria-hidden />
      <span className="text-accent-cyan text-xs font-medium">Refreshing…</span>
    </div>
  );
}

export function ClipGrid({ clips, refreshing = false, onRefresh }: { clips: Clip[]; refreshing?: boolean; onRefresh?: () => void }) {
  const parentRef = React.useRef<HTMLDivElement>(null);
  const [pullY, setPullY] = React.useState(0);
  const startY = React.useRef<number | null>(null);

  const count = clips.length;
  const cols = 3;
  const rowCount = Math.ceil(count / cols);
  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 218,
    overscan: 3,
  });

  // Pull-to-refresh (touch) — triggers onRefresh at 64px threshold
  function onTouchStart(e: React.TouchEvent) {
    if ((parentRef.current?.scrollTop ?? 0) !== 0) return;
    startY.current = e.touches[0].clientY;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (startY.current === null) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0 && dy < 88) setPullY(dy);
  }
  function onTouchEnd() {
    if (pullY > 64) onRefresh?.();
    startY.current = null;
    setPullY(0);
  }

  if (count === 0) return <SkeletonGrid count={6} />;

  // Small sets: plain grid (no virtualizer overhead) — keeps scroll position on back nav naturally
  if (count < 60) {
    return (
      <div className="flex flex-col gap-2">
        <PullToRefreshIndicator refreshing={refreshing} />
        <div
          className="grid grid-cols-3 gap-2"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={pullY ? { transform: `translateY(${pullY * 0.5}px)` } : undefined}
        >
          {clips.map((c) => (
            <ClipCell key={c.id} clip={c} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <PullToRefreshIndicator refreshing={refreshing} />
      <div
        ref={parentRef}
        className="h-[58vh] overflow-auto overscroll-contain rounded-xl"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
          {rowVirtualizer.getVirtualItems().map((v) => {
            const start = v.index * cols;
            const row = clips.slice(start, start + cols);
            return (
              <div
                key={v.key}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${v.start}px)` }}
                className="grid grid-cols-3 gap-2 px-0.5"
              >
                {row.map((c) => (
                  <ClipCell key={c.id} clip={c} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
