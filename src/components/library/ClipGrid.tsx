import { useVirtualizer } from '@tanstack/react-virtual';
import React from 'react';
import type { Clip } from '../../types/clip';

function ClipCell({ clip }: { clip: Clip }) {
  const aspect = clip.width && clip.height ? `${clip.width}×${clip.height}` : '9:16';
  const dur = clip.durationMs ? `${(clip.durationMs / 1000).toFixed(1)}s` : '';
  const tags = (clip as unknown as { tags?: string[] })?.tags ?? [];
  return (
    <div className="bg-surface rounded-xl overflow-hidden pressable relative">
      <div className="aspect-[9/16] bg-canvas shimmer flex items-center justify-center text-muted text-xs relative overflow-hidden">
        {aspect}
        <div className="absolute top-1 right-1 bg-canvas/80 backdrop-blur rounded-full p-1 border border-border">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9AA4B2" strokeWidth="1.6" aria-hidden>
            <path d="M3 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
          </svg>
        </div>
      </div>
      <div className="p-2">
        <div className="truncate-strict text-xs text-white">{clip.displayName}</div>
        <div className="flex gap-1 mt-1 flex-wrap">
          {dur && <span className="text-[10px] px-1.5 py-0.5 rounded bg-canvas text-muted">{dur}</span>}
          {clip.hasAudio === 0 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-canvas text-muted">no-audio</span>}
          {tags.slice(0, 2).map((t) => (
            <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-white text-canvas">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ClipGrid({ clips }: { clips: Clip[] }) {
  const parentRef = React.useRef<HTMLDivElement>(null);
  const count = clips.length;
  const cols = 3;

  // Virtualize rows, not items, for 3-col grid
  const rowCount = Math.ceil(count / cols);
  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 220,
    overscan: 2
  });

  // Small lists use plain grid (no virtualization overhead)
  if (count < 50) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {clips.map((c) => (
          <ClipCell key={c.id} clip={c} />
        ))}
      </div>
    );
  }

  return (
    <div ref={parentRef} className="h-[60vh] overflow-auto">
      <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
        {rowVirtualizer.getVirtualItems().map((v) => {
          const start = v.index * cols;
          const row = clips.slice(start, start + cols);
          return (
            <div
              key={v.key}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${v.start}px)` }}
              className="grid grid-cols-3 gap-2 px-1"
            >
              {row.map((c) => (
                <ClipCell key={c.id} clip={c} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
