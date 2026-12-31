import { useVirtualizer } from '@tanstack/react-virtual';
import React from 'react';
import { Link } from 'react-router-dom';
import type { Clip } from '../../types/clip';
import { hapticLight } from '../../lib/haptics';

function formatDuration(ms?: number) {
  if (!ms) return '00:06';
  const s = Math.round(ms / 1000);
  if (s < 60) return `00:${String(s).padStart(2, '0')}`;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function ClipCell({ clip }: { clip: Clip }) {
  const dur = formatDuration(clip.durationMs);
  const aspect = clip.width && clip.height ? (clip.width > clip.height ? '16:9' : '9:16') : '9:16';
  const tags = (clip as unknown as { tags?: string[] })?.tags ?? [];
  const transcript = (clip as unknown as { transcript?: string })?.transcript;
  const hasAudio = clip.hasAudio === 1;
  const isNew = (clip as unknown as { isNew?: boolean })?.isNew === true;
  const isCC = hasAudio && !!transcript;

  return (
    <Link
      to={`/clip/${clip.id}`}
      onClick={() => void hapticLight()}
      className="relative block rounded-xl overflow-hidden bg-[#151D28] border border-[#243041] aspect-[9/16] pressable"
    >
      {/* Thumb placeholder — real image on device */}
      <div className="absolute inset-0 bg-[#0A0E14] flex items-center justify-center text-[#243041] text-[11px]">9:16</div>
      {/* Subtle gradient for badge legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10 pointer-events-none" aria-hidden />
      {/* Duration pill top-right */}
      <span className="absolute top-1.5 right-1.5 bg-black/65 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
        {dur}
      </span>
      {/* Ratio pill bottom-left */}
      <span className="absolute bottom-1.5 left-1.5 bg-black/65 text-white text-[10px] px-1.5 py-0.5 rounded">
        {aspect}
      </span>
      {/* Magenta micro-dot for NEW/CC — 10px tiny */}
      {(isNew || isCC) && (
        <span className="absolute top-1.5 left-1.5 bg-[#FF3B9A] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none">
          {isNew ? 'NEW' : 'CC'}
        </span>
      )}
      {/* Hidden accessibility tags */}
      <span className="sr-only">{tags.join(' ')}</span>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden bg-[#151D28] border border-[#243041] aspect-[9/16] shimmer" />
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 gap-2 px-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="mx-4 p-6 rounded-2xl bg-[#151D28] border border-[#243041] text-center">
      <div className="text-[#F1F5F9] font-semibold">No videos yet</div>
      <p className="text-[#9AA4B2] text-sm mt-1">Grant access to find your videos — 100% offline.</p>
    </div>
  );
}

export function PullToRefreshIndicator({ refreshing }: { refreshing: boolean }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-2 transition-opacity ${refreshing ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`} aria-live="polite">
      <span className="w-4 h-4 rounded-full border-2 border-[#00E0FF] border-t-transparent animate-spin" aria-hidden />
      <span className="text-[#00E0FF] text-xs font-medium">Refreshing…</span>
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

  if (count === 0) return <SkeletonGrid count={9} />;

  if (count < 60) {
    return (
      <div className="flex flex-col">
        <PullToRefreshIndicator refreshing={refreshing} />
        <div
          className="grid grid-cols-3 gap-2 px-4"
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
    <div className="flex flex-col">
      <PullToRefreshIndicator refreshing={refreshing} />
      <div
        ref={parentRef}
        className="h-[58vh] overflow-auto overscroll-contain"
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
                className="grid grid-cols-3 gap-2 px-4"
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
