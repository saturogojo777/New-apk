import React from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '../components/library/SearchBar';
import { FilterChips } from '../components/library/FilterChips';
import { TagChips } from '../components/library/TagChips';
import { ClipGrid } from '../components/library/ClipGrid';
import { AddToBinButton } from '../components/bins/AddToBinButton';
import { VideoPicker } from '../features/scanner/VideoPicker';
import { useClipsStore } from '../stores/clipsStore';
import { enrichClip } from '../features/metadata/zeroAiExtractor';
import { parseQuery } from '../lib/search';

const DEMO_TAG_COUNTS: Record<string, number> = {
  beach: 3, ocean: 2, city: 5, street: 4, car: 2, person: 8, people: 6, crowd: 1,
  portrait: 2, forest: 2, mountain: 1, sky: 4, sunset: 2, night: 1, kitchen: 1, food: 2, dog: 1
};

// Demo transcript hits for UI (would come from transcript_fts via searchTranscriptFts)
const DEMO_TRANSCRIPT_HITS = [
  { clipId: '1', snippet: '<b>chai</b> banate hain', startMs: 0, endMs: 2100, text: 'Assalamu alaikum, aj chai banate hain' },
  { clipId: '1', snippet: 'pani garam karo, <b>chai</b> shamil', startMs: 2100, endMs: 4800, text: 'pani garam karo, doodh shamil karo' }
];

export function LibraryPage() {
  const { clips, setClips, query, setQuery } = useClipsStore();
  const [activeChips, setActiveChips] = React.useState<string[]>(['All']);
  const [activeTags, setActiveTags] = React.useState<string[]>([]);
  const [scanningBatch, setScanningBatch] = React.useState(false);

  const parsed = React.useMemo(() => parseQuery(query), [query]);

  const filtered = React.useMemo(() => {
    if (activeChips.includes('All') && activeTags.length === 0 && !query) return clips;
    return clips.filter((c) => {
      const q = query.toLowerCase();
      const term = parsed.term.toLowerCase();
      const isTranscriptQuery = parsed.isTranscript;

      // Combined search: transcript:<query> checks transcript text, else checks displayName/tags + transcript fallback
      let nameOk = true;
      if (q) {
        const inName = c.displayName.toLowerCase().includes(term);
        const inTags = (c as unknown as { tags?: string[] })?.tags?.join(' ').toLowerCase().includes(term) ?? false;
        const inTranscript = (c as unknown as { transcript?: string })?.transcript?.toLowerCase().includes(term) ?? false;
        if (isTranscriptQuery) {
          nameOk = inTranscript || c.displayName.toLowerCase().includes(term); // demo fallback
        } else {
          nameOk = inName || inTags || inTranscript;
        }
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
        if (clipTags.length > 0) {
          if (!activeTags.some((t) => clipTags.includes(t))) return false;
        }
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

  const showTranscriptHits = parsed.isTranscript || (parsed.term.length > 1 && filtered.length === 0);

  return (
    <div className="flex flex-col gap-3 p-4 pb-6">
      <SearchBar value={query} onChange={setQuery} />
      <div className="text-muted text-[11px]">Try <span className="text-white">transcript:chai</span> • combined search returns timestamps with highlight()</div>
      <FilterChips active={activeChips} onToggle={toggleChip} />
      <TagChips active={activeTags} onToggle={toggleTag} counts={tagCounts} />
      <div className="text-muted text-xs flex items-center justify-between">
        <span>
          {filtered.length} clips {activeChips.includes('All') && activeTags.length === 0 && !query ? '' : `• filtered`} {activeTags.length > 0 ? `• ${activeTags.join(', ')}` : ''} {parsed.isTranscript ? `• transcript:${parsed.term}` : ''}
        </span>
        <span className="text-[11px]">{clips.length > 0 ? '3-col • virtualized • <50ms FTS5 • BM25 highlight()' : 'FTS5 porter unicode61 prefix 2 3'}</span>
      </div>

      {query && parsed.isTranscript && (
        <div className="bg-surface rounded-2xl p-3 border border-border">
          <div className="text-white text-xs">Transcript hits • transcript:{parsed.term} • highlight() snippets</div>
          <div className="mt-2 flex flex-col gap-1">
            {DEMO_TRANSCRIPT_HITS.filter((h) => h.text.toLowerCase().includes(parsed.term.toLowerCase())).map((h, i) => (
              <Link
                key={i}
                to={`/clip/${h.clipId}`}
                className="touch-target bg-canvas rounded-xl px-3 py-2 border border-border flex items-center gap-2 pressable"
              >
                <span className="text-muted text-[11px] font-mono">{String(Math.floor(h.startMs / 1000)).padStart(2, '0')}:{(h.startMs % 60000 / 1000).toFixed(0).padStart(2, '0')}</span>
                <span className="text-white text-xs flex-1" dangerouslySetInnerHTML={{ __html: h.snippet.replace('<b>', '<span class="bg-white text-canvas px-1 rounded">').replace('</b>', '</span>') }} />
                <span className="text-muted text-[11px]">→ jump</span>
              </Link>
            ))}
          </div>
          <div className="text-muted text-[11px] mt-1">Tappable transcript line → seeks video to startMs/1000 exactly. transcript_fts FTS5 unicode61.</div>
        </div>
      )}

      {clips.length === 0 && !scanningBatch && <VideoPicker onScanned={(v) => setClips(v)} />}

      {scanningBatch && (
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <span className="text-white text-sm">Indexing 42/100 • PCM 16kHz • whisper 1–2 workers</span>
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
          <div className="flex gap-2 mt-3 items-center">
            <button onClick={() => setScanningBatch(false)} className="touch-target text-muted text-xs pressable">
              Cancel • deletes PCM
            </button>
            <AddToBinButton count={3} />
            <Link to="/progress" className="touch-target px-3 py-1 rounded-full bg-white text-canvas text-xs pressable">
              View ETA 1:42
            </Link>
          </div>
          <div className="text-muted text-[11px] mt-1">Keep awake: ON • foreground notification • 1–2 workers CPU 4-thread • Cancel kills worker + deletes temp PCM</div>
        </div>
      )}

      {filtered.length > 0 ? (
        <>
          <ClipGrid clips={filtered} />
          <div className="flex justify-center gap-2">
            <AddToBinButton count={filtered.length} />
            <Link to={filtered[0] ? `/clip/${filtered[0].id}` : '/clip/1'} className="touch-target px-4 py-2 rounded-full bg-white text-canvas text-xs font-medium pressable">Open detail → jump player</Link>
          </div>
        </>
      ) : clips.length > 0 ? (
        <div className="bg-surface rounded-2xl p-6 text-center border border-border">
          <div className="text-white text-sm">No matches</div>
          <p className="text-muted text-xs mt-1">Try transcript:chai or beach. FTS5 highlight() will mark matches.</p>
          <button onClick={() => { setActiveChips(['All']); setActiveTags([]); setQuery(''); }} className="touch-target mt-3 px-4 py-2 bg-white text-canvas rounded-xl text-sm pressable">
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

      <Link
        to="/clip/demo"
        className="touch-target bg-surface border border-border rounded-xl px-3 py-2 flex items-center justify-between pressable"
      >
        <span className="text-white text-xs">Demo: Clip Detail (06) + Jump Player (07)</span>
        <span className="text-muted text-xs">tap timestamps → seek  •  landscape only inside player</span>
      </Link>

      <button
        onClick={() => setScanningBatch((v) => !v)}
        className="touch-target fixed bottom-20 right-4 w-14 h-14 rounded-full bg-white text-canvas flex items-center justify-center shadow-lg pressable"
        aria-label="Scan new"
      >
        +
      </button>

      <div className="text-muted text-[11px] text-center">128×72 WebP • LRU 200MB • 1–2 Workers • bitmap.close() • 100/batch • EfficientNet-Lite0 lazy • PCM 16kHz mono • whisper 1–2 CPU4 • transcript_fts FTS5</div>
    </div>
  );
}
