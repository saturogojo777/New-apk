import React from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '../components/library/SearchBar';
import { FilterChips } from '../components/library/FilterChips';
import { ClipGrid } from '../components/library/ClipGrid';
import { VideoPicker } from '../features/scanner/VideoPicker';
import { useClipsStore } from '../stores/clipsStore';
import { enrichClip } from '../features/metadata/zeroAiExtractor';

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
      const enriched = enrichClip(c);
      if (activeChips.includes('9:16') && enriched.aspect !== '9:16') return false;
      if (activeChips.includes('16:9') && enriched.aspect !== '16:9') return false;
      if (activeChips.includes('<5s') && c.durationMs >= 5000) return false;
      if (activeChips.includes('no-audio') && c.hasAudio !== 0) return false;
      if (activeChips.includes('night') && (c.brightness ?? 120) >= 60) return false;
      if (activeChips.includes('bright') && (c.brightness ?? 120) <= 140) return false;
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
        <span className="text-[11px]">{clips.length > 0 ? '3-col • virtualized • <50ms FTS5' : ''}</span>
      </div>

      {clips.length === 0 && !scanningBatch && <VideoPicker onScanned={(v) => setClips(v)} />}

      {scanningBatch && (
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <span className="text-white text-sm">Indexing 42/100</span>
            <Link to="/progress" className="text-muted text-xs pressable">
              See progress →
            </Link>
          </div>
          <div className="h-2 bg-canvas rounded-full mt-2 overflow-hidden">
            <div className="h-2 bg-white transition-all" style={{ width: '34%' }} />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[9/16] rounded-xl shimmer" />
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={() => setScanningBatch(false)} className="touch-target text-muted text-xs pressable">
              Cancel
            </button>
            <Link to="/progress" className="touch-target px-3 py-1 rounded-full bg-white text-canvas text-xs pressable">
              View ETA 1:42
            </Link>
          </div>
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

      <div className="flex gap-2 justify-center">
        <button
          onClick={() => setScanningBatch((v) => !v)}
          className="touch-target px-4 py-2 rounded-full bg-surface text-white border border-border text-xs pressable"
        >
          {scanningBatch ? 'Stop' : 'Index demo 100'}
        </button>
        <Link to="/result" className="touch-target px-4 py-2 rounded-full bg-white text-canvas text-xs font-medium pressable">
          Result →
        </Link>
      </div>

      <button
        onClick={() => setScanningBatch((v) => !v)}
        className="touch-target fixed bottom-20 right-4 w-14 h-14 rounded-full bg-white text-canvas flex items-center justify-center shadow-lg pressable"
        aria-label="Scan new"
      >
        +
      </button>

      <div className="text-muted text-[11px] text-center">128×72 WebP • LRU 200MB • 1–2 Workers • bitmap.close() • 100/batch</div>
    </div>
  );
}
