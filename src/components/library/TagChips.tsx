import React from 'react';
import { CREATOR_TAGS } from '../../features/vision/tagMap';

type Props = {
  active: string[];
  onToggle: (tag: string) => void;
  counts?: Record<string, number>; // tag → clip count for chip badges
  limit?: number; // how many tags to show initially
};

export function TagChips({ active, onToggle, counts, limit = 14 }: Props) {
  const [showAll, setShowAll] = React.useState(false);
  const visible = showAll ? CREATOR_TAGS : CREATOR_TAGS.slice(0, limit);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-muted text-[11px] uppercase tracking-wide">B-roll tags • {CREATOR_TAGS.length} • ≥0.35</span>
        <button onClick={() => setShowAll((v) => !v)} className="touch-target text-muted text-[11px] px-2 pressable">
          {showAll ? 'Show less' : `+${CREATOR_TAGS.length - limit} more`}
        </button>
      </div>
      <div className="flex gap-1.5 overflow-x-auto py-1 scrollbar-none flex-wrap">
        {visible.map((tag) => {
          const isActive = active.includes(tag);
          const count = counts?.[tag];
          return (
            <button
              key={tag}
              onClick={() => onToggle(tag)}
              aria-pressed={isActive}
              className={`touch-target whitespace-nowrap px-3 py-1.5 rounded-full text-xs flex items-center gap-1 pressable ${
                isActive ? 'bg-white text-canvas font-medium' : 'bg-surface text-muted border border-border'
              }`}
            >
              <span>{tag}</span>
              {typeof count === 'number' && count > 0 && (
                <span className={`px-1 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-canvas text-white' : 'bg-canvas text-muted'}`}>{count}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="text-muted text-[11px]">Tap to filter • BM25 ranked FTS5 highlight()</div>
    </div>
  );
}
