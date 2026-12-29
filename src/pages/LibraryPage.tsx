import React from 'react';
import { SearchBar } from '../components/library/SearchBar';
import { FilterChips } from '../components/library/FilterChips';
import { ClipGrid } from '../components/library/ClipGrid';
import { VideoPicker } from '../features/scanner/VideoPicker';
import { useClipsStore } from '../stores/clipsStore';

export function LibraryPage() {
  const { clips, setClips, query, setQuery } = useClipsStore();
  const [activeChips, setActiveChips] = React.useState<string[]>(['All']);
  const [scanningBatch, setScanningBatch] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (activeChips.includes('All') && !query) return clips;
    return clips.filter((c) => {
      const q = query.toLowerCase();
      const nameOk = !q || c.displayName.toLowerCase().includes(q);
      if (!nameOk) return false;
      // chip logic for PR1: basic
      if (activeChips.includes('9:16') && c.width > c.height) return false;
      if (activeChips.includes('16:9') && c.height >= c.width) return false;
      if (activeChips.includes('<5s') && c.durationMs >= 5000) return false;
      if (activeChips.includes('no-audio') && c.hasAudio !== 0) return false;
      return true;
    });
  }, [clips, query, activeChips]);

  function toggleChip(c: string) {
    if (c === 'All') {
      setActiveChips(['All']);
      return;
    }
    setActiveChips((prev) => {
      const withoutAll = prev.filter((x) => x !== 'All');
      if (withoutAll.includes(c)) return withoutAll.filter((x) => x !== c);
      const next = [...withoutAll, c];
      return next.length === 0 ? ['All'] : next;
    });
  }

  return (
    <div className="flex flex-col gap-3 p-4 pb-6">
      <SearchBar value={query} onChange={setQuery} />
      <FilterChips active={activeChips} onToggle={toggleChip} />
      <div className="text-muted text-xs flex items-center justify-between">
        <span>
          {filtered.length} clips {activeChips.includes('All') ? '' : `• filtered`}
        </span>
        <span className="text-[11px]">{clips.length > 0 ? '3-col • virtualized' : ''}</span>
      </div>

      {clips.length === 0 && !scanningBatch && <VideoPicker onScanned={(v) => setClips(v)} />}

      {scanningBatch && (
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="text-white text-sm">Scanning 87 / 342</div>
          <div className="h-2 bg-canvas rounded-full mt-2 overflow-hidden">
            <div className="h-2 bg-white" style={{ width: '34%' }} />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[9/16] rounded-xl shimmer" />
            ))}
          </div>
          <button onClick={() => setScanningBatch(false)} className="touch-target mt-3 text-muted text-xs pressable">
            Cancel
          </button>
        </div>
      )}

      {filtered.length > 0 ? (
        <ClipGrid clips={filtered} />
      ) : clips.length > 0 ? (
        <div className="bg-surface rounded-2xl p-6 text-center border border-border">
          <div className="text-white text-sm">No matches</div>
          <p className="text-muted text-xs mt-1">Try bright or clear filters.</p>
          <button onClick={() => setActiveChips(['All'])} className="touch-target mt-3 px-4 py-2 bg-white text-canvas rounded-xl text-sm pressable">
            Clear all
          </button>
        </div>
      ) : null}

      <button
        onClick={() => setScanningBatch((v) => !v)}
        className="touch-target fixed bottom-20 right-4 w-14 h-14 rounded-full bg-white text-canvas flex items-center justify-center shadow-lg pressable"
        aria-label="Scan new"
      >
        +
      </button>

      <div className="text-muted text-[11px] text-center">100/batch • 1–2 Workers • keep-awake after 30s</div>
    </div>
  );
}
