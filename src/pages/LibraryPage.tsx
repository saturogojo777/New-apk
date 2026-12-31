import React from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '../components/library/SearchBar';
import { FilterChips } from '../components/library/FilterChips';
import { TagChips } from '../components/library/TagChips';
import { ClipGrid, SkeletonGrid, EmptyState } from '../components/library/ClipGrid';
import { AddToBinButton } from '../components/bins/AddToBinButton';
import { VideoPicker } from '../features/scanner/VideoPicker';
import { useClipsStore } from '../stores/clipsStore';
import { enrichClip } from '../features/metadata/zeroAiExtractor';
import { parseQuery } from '../lib/search';
import { hapticLight } from '../lib/haptics';

const DEMO_TAG_COUNTS: Record<string, number> = {
  beach: 3, ocean: 2, city: 5, street: 4, car: 2, person: 8, people: 6, crowd: 1,
  portrait: 2, forest: 2, mountain: 1, sky: 4, sunset: 2, night: 1, kitchen: 1, food: 2, dog: 1,
};

const DEMO_TRANSCRIPT_HITS = [
  { clipId: '1', snippet: '<b>chai</b> banate hain', startMs: 0, endMs: 2100, text: 'Assalamu alaikum, aj chai banate hain' },
  { clipId: '1', snippet: 'pani garam karo, <b>chai</b> shamil', startMs: 2100, endMs: 4800, text: 'pani garam karo, doodh shamil karo' },
];

export function LibraryPage() {
  const { clips, setClips, query, setQuery } = useClipsStore();
  const [activeChips, setActiveChips] = React.useState<string[]>(['All']);
  const [activeTags, setActiveTags] = React.useState<string[]>([]);
  const [scanningBatch, setScanningBatch] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [permissionDenied, setPermissionDenied] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);

  const parsed = React.useMemo(() => parseQuery(query), [query]);

  // Keep scroll position on back nav — save/restore per session
  React.useEffect(() => {
    const key = 'clipbrain:library:scroll';
    const saved = sessionStorage.getItem(key);
    if (saved) {
      requestAnimationFrame(() => window.scrollTo(0, parseInt(saved, 10)));
    }
    const onScroll = () => sessionStorage.setItem(key, String(window.scrollY));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filtered = React.useMemo(() => {
    if (activeChips.includes('All') && activeTags.length === 0 && !query) return clips;
    return clips.filter((c) => {
      const q = query.toLowerCase();
      const term = parsed.term.toLowerCase();
      const isTranscriptQuery = parsed.isTranscript;
      let nameOk = true;
      if (q) {
        const inName = c.displayName.toLowerCase().includes(term);
        const inTags = (c as unknown as { tags?: string[] })?.tags?.join(' ').toLowerCase().includes(term) ?? false;
        const inTranscript = (c as unknown as { transcript?: string })?.transcript?.toLowerCase().includes(term) ?? false;
        if (isTranscriptQuery) nameOk = inTranscript || c.displayName.toLowerCase().includes(term);
        else nameOk = inName || inTags || inTranscript;
      }
      if (!nameOk) return false;
      const enriched = enrichClip(c);
      if (activeChips.includes('9:16') && enriched.aspect !== '9:16') return false;
      if (activeChips.includes('16:9') && enriched.aspect !== '16:9') return false;
      if (activeChips.includes('<5s') && c.durationMs >= 5000) return false;
      if (activeChips.includes('no-audio') && c.hasAudio !== 0) return false;
      if (activeChips.includes('night') && (c.brightness ?? 120) >= 60) return false;
      if (activeChips.includes('bright') && (c.brightness ?? 120) <= 140) return false;
      if (activeTags.length > 0) {
        const clipTags = (c as unknown as { tags?: string[] })?.tags ?? [];
        if (clipTags.length > 0 && !activeTags.some((t) => clipTags.includes(t))) return false;
      }
      return true;
    });
  }, [clips, query, activeChips, activeTags, parsed]);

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

  function toggleTag(t: string) {
    setActiveTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  const tagCounts = React.useMemo(() => {
    if (clips.length === 0) return DEMO_TAG_COUNTS;
    const counts: Record<string, number> = { ...DEMO_TAG_COUNTS };
    for (const c of clips) {
      const t = (c as unknown as { tags?: string[] })?.tags ?? [];
      for (const tag of t) counts[tag] = (counts[tag] ?? 0) + 1;
    }
    return counts;
  }, [clips]);

  function handleRefresh() {
    setRefreshing(true);
    void hapticLight();
    setTimeout(() => setRefreshing(false), 900);
  }

  return (
    <div ref={listRef} className="flex flex-col gap-3 px-4 pb-6">
      {/* Sticky pill search — keeps scroll, 180ms debounce already in SearchBar */}
      <SearchBar value={query} onChange={setQuery} />
      <div className="text-text-secondary text-[11px] px-1">
        Try <span className="text-text-primary">transcript:chai</span> • clean truncated filenames, no mid-word breaks
      </div>

      {/* Creator filter chips — cyan active, haptic */}
      <FilterChips active={activeChips} onToggle={toggleChip} />
      <TagChips active={activeTags} onToggle={toggleTag} counts={tagCounts} />

      <div className="text-text-secondary text-xs flex items-center justify-between px-1">
        <span>
          {filtered.length} clips {activeChips.includes('All') && activeTags.length === 0 && !query ? '' : `• filtered`} {activeTags.length > 0 ? `• ${activeTags.join(', ')}` : ''}
        </span>
        <span className="text-[11px] text-text-tertiary">3-col • virtualized • FTS5</span>
      </div>

      {query && parsed.isTranscript && (
        <div className="card p-3">
          <div className="text-text-primary text-xs">Transcript hits • transcript:{parsed.term}</div>
          <div className="mt-2 flex flex-col gap-1">
            {DEMO_TRANSCRIPT_HITS.filter((h) => h.text.toLowerCase().includes(parsed.term.toLowerCase())).map((h, i) => (
              <Link
                key={i}
                to={`/clip/${h.clipId}`}
                className="touch-target bg-canvas rounded-xl px-3 py-2 border border-border flex items-center gap-2 pressable"
              >
                <span className="text-text-secondary text-[11px] font-mono">
                  {String(Math.floor(h.startMs / 1000)).padStart(2, '0')}:{(h.startMs % 60000 / 1000).toFixed(0).padStart(2, '0')}
                </span>
                <span className="text-text-primary text-xs flex-1" dangerouslySetInnerHTML={{ __html: h.snippet.replace('<b>', '<span class=\"bg-accent-cyan text-[#0A0E14] px-1 rounded\">').replace('</b>', '</span>') }} />
                <span className="text-text-tertiary text-[11px]">→</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Permission gate / empty */}
      {clips.length === 0 && !scanningBatch && (
        <>
          <EmptyState onRescan={handleRefresh} isNativePermissionDenied={permissionDenied} />
          <VideoPicker
            onScanned={(v) => {
              setClips(v);
              setPermissionDenied(false);
            }}
          />
          {/* hidden setter for gate demo */}
          <button onClick={() => setPermissionDenied((v) => !v)} className="text-text-tertiary text-[10px] text-center pressable">
            toggle permission gate demo
          </button>
        </>
      )}

      {scanningBatch && (
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-text-primary text-sm font-medium">Indexing 42/100 • PCM 16kHz</span>
            <Link to="/progress" className="text-accent-cyan text-xs pressable">
              See progress →
            </Link>
          </div>
          <div className="h-1.5 bg-canvas rounded-full mt-2 overflow-hidden">
            <div className="h-1.5 bg-accent-cyan transition-all" style={{ width: '34%' }} />
          </div>
          <SkeletonGrid count={6} />
          <div className="flex gap-2 mt-3 items-center">
            <button onClick={() => setScanningBatch(false)} className="touch-target text-text-secondary text-xs pressable">
              Cancel
            </button>
            <AddToBinButton count={3} />
            <Link to="/progress" className="touch-target px-3 py-1 rounded-full bg-accent-cyan text-[#0A0E14] text-xs font-medium pressable">
              View ETA 1:42
            </Link>
          </div>
        </div>
      )}

      {filtered.length > 0 ? (
        <>
          <ClipGrid clips={filtered} refreshing={refreshing} onRefresh={handleRefresh} />
          <div className="flex justify-center gap-2">
            <AddToBinButton count={filtered.length} />
            <Link to={filtered[0] ? `/clip/${filtered[0].id}` : '/clip/1'} className="touch-target px-4 py-2 rounded-full bg-accent-cyan text-[#0A0E14] text-xs font-semibold pressable">
              Open detail →
            </Link>
          </div>
        </>
      ) : clips.length > 0 ? (
        <div className="card p-6 text-center">
          <div className="text-text-primary text-sm font-medium">No matches</div>
          <p className="text-text-secondary text-xs mt-1">Try transcript:chai or beach.</p>
          <button
            onClick={() => {
              setActiveChips(['All']);
              setActiveTags([]);
              setQuery('');
            }}
            className="touch-target mt-3 px-4 py-2 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable"
          >
            Clear all
          </button>
        </div>
      ) : null}

      {/* Clean Scan New FAB — cyan/dark studio, no harsh white */}
      <button
        onClick={() => {
          void hapticLight();
          setScanningBatch((v) => !v);
        }}
        className="touch-target fixed bottom-24 right-4 w-14 h-14 rounded-full bg-accent-cyan text-[#0A0E14] flex items-center justify-center shadow-card pressable border border-accent-cyan-pressed"
        aria-label="Scan new"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>

      <div className="text-text-tertiary text-[11px] text-center px-2">Pull to refresh to rescan • shimmer skeleton respects reduced-motion • 9:16 portrait lock</div>
    </div>
  );
}
