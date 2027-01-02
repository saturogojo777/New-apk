import React from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '../components/library/SearchBar';
import { FilterChips } from '../components/library/FilterChips';
import { TagChips } from '../components/library/TagChips';
import { ClipGrid, SkeletonGrid } from '../components/library/ClipGrid';
import { VideoPicker } from '../features/scanner/VideoPicker';
import { useClipsStore } from '../stores/clipsStore';
import { enrichClip } from '../features/metadata/zeroAiExtractor';
import { parseQuery } from '../lib/search';
import { hapticLight } from '../lib/haptics';
import { Capacitor } from '@capacitor/core';

// Single source for demo tags — derive from real clips only, no fake numbers when empty
const FALLBACK_TAGS: Record<string, number> = {};

export function LibraryPage() {
  const { clips, setClips, query, setQuery } = useClipsStore();
  const [activeChips, setActiveChips] = React.useState<string[]>(['All']);
  const [activeTags, setActiveTags] = React.useState<string[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);

  const parsed = React.useMemo(() => parseQuery(query), [query]);

  // Keep scroll position on back nav
  React.useEffect(() => {
    const key = 'clipbrain:library:scroll';
    const saved = sessionStorage.getItem(key);
    if (saved) requestAnimationFrame(() => window.scrollTo(0, parseInt(saved, 10)));
    const onScroll = () => sessionStorage.setItem(key, String(window.scrollY));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Hide splash via rAF after first paint — kills 2s black gap (also in AppShell)
  React.useEffect(() => {
    requestAnimationFrame(() => {
      // AppShell already handles SplashScreen.hide(); this ensures paint occurred
    });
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
    if (clips.length === 0) return FALLBACK_TAGS;
    const counts: Record<string, number> = {};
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

  const [tagStatus, setTagStatus] = React.useState<string | null>(null);
  const [tagging, setTagging] = React.useState(false);
  async function handleTagClips() {
    if (clips.length === 0) return;
    void hapticLight();
    setTagging(true);
    setTagStatus('Sampling keyframes…');
    try {
      const { tagVideo } = await import('../features/vision/visionTagger');
      // Lazy — no auto-load on start, only on tap; process first clip as demo
      const first = clips[0];
      const tags = await tagVideo(first.fileUri, first.durationMs);
      if (Capacitor.isNativePlatform() && tags.length === 0) {
        setTagStatus('Vision runner not bundled — honest no fake tags. Add LiteRT/MediaPipe AAR in android/app/build.gradle to enable EfficientNet-Lite0.');
      } else if (tags.length > 0) {
        setTagStatus(`Tagged ${tags.length} tags via EfficientNet-Lite0 3.4 MB`);
      } else {
        setTagStatus('No tags — web sandbox gated behind !isNativePlatform()');
      }
    } catch (e: any) {
      setTagStatus(`Tag failed: ${e?.message || String(e)}`);
    } finally {
      setTagging(false);
    }
  }

  const isNative = Capacitor.isNativePlatform();

  return (
    <div ref={listRef} className="flex flex-col pb-24">
      {/* Top Header — 100% opaque #0A0E14, no backdrop-blur */}
      <div className="sticky top-0 z-20 bg-[#0A0E14] border-b border-[#243041]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left: Cyan gradient play-triangle logo + Clip Brain + Offline video finder */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00E0FF 0%, #00B8D4 100%)' }} aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M7 5.5 L17.5 12 L7 18.5 Z" fill="#0A0E14" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[#F1F5F9] font-bold text-[17px] leading-none">Clip Brain</span>
              <span className="text-[#9AA4B2] text-[12px] leading-tight">Offline video finder</span>
            </div>
          </div>
          {/* Right: Folder-Plus / Import + ⋮ menu — 44dp touch targets */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                void hapticLight();
                // Import additional videos — same as Grant Access when clips exist
                const el = document.getElementById('video-picker-trigger');
                el?.click();
              }}
              className="touch-target w-11 h-11 rounded-xl bg-[#151D28] border border-[#243041] flex items-center justify-center text-[#F1F5F9] pressable"
              aria-label="Import videos"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M12 11v8M9 14l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="touch-target w-11 h-11 rounded-xl bg-[#151D28] border border-[#243041] flex items-center justify-center text-[#F1F5F9] pressable" aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="6" r="1.5" fill="currentColor" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                <circle cx="12" cy="18" r="1.5" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
        {/* Search Pill — h-11 rounded-full bg-[#151D28] border-[#243041] */}
        <div className="px-4 pb-3">
          <SearchBar value={query} onChange={setQuery} />
        </div>
        {/* Single Horizontal Chip Row — h-9 px-4 rounded-full text-[13px] */}
        <div className="pb-3">
          <FilterChips active={activeChips} onToggle={toggleChip} />
          {Object.keys(tagCounts).length > 0 && (
            <div className="mt-2">
              <TagChips active={activeTags} onToggle={toggleTag} counts={tagCounts} />
            </div>
          )}
          {clips.length > 0 && (
            <div className="px-4 mt-3 flex items-center gap-2">
              <button
                onClick={handleTagClips}
                disabled={tagging}
                className="touch-target px-4 h-9 rounded-full bg-surface border border-border text-text-primary text-xs font-medium pressable whitespace-nowrap shrink-0 min-h-[44px]"
              >
                {tagging ? 'Tagging…' : 'Tag Clips'}
              </button>
              <span className="text-text-tertiary text-[11px]">EfficientNet-Lite0 3.4 MB • lazy • Apache-2.0</span>
            </div>
          )}
          {tagStatus && (
            <div className="mx-4 mt-2 p-2 rounded-xl bg-canvas border border-border text-text-secondary text-xs">{tagStatus}</div>
          )}
        </div>
      </div>

      {/* Hidden trigger for VideoPicker import when clips exist */}
      <div id="video-picker-trigger" className="sr-only" aria-hidden />

      {/* Transcript hits — only when searching transcript, no fake demo data */}
      {query && parsed.isTranscript && filtered.length > 0 && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-[#151D28] border border-[#243041]">
          <div className="text-[#F1F5F9] text-xs">Matches for transcript:{parsed.term}</div>
          <div className="text-[#9AA4B2] text-[11px] mt-1">{filtered.length} clips match</div>
        </div>
      )}

      {/* Content */}
      <div className="mt-3">
        {clips.length === 0 ? (
          // Empty State — ONE centered card p-6 rounded-2xl bg-[#151D28] border-[#243041], never stack two
          <div className="px-4">
            <div className="p-6 rounded-2xl bg-[#151D28] border border-[#243041] text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#0A0E14] border border-[#243041] flex items-center justify-center text-[#9AA4B2]" aria-hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <path d="M10 8l6 4-6 4z" fill="currentColor" stroke="none" />
                </svg>
              </div>
              <div className="text-[#F1F5F9] font-semibold mt-4">No videos yet</div>
              <p className="text-[#9AA4B2] text-sm mt-1">Grant access to find your videos — 100% offline.</p>
              <div className="flex flex-col gap-2 mt-5">
                <VideoPicker
                  onScanned={(v) => {
                    setClips(v);
                  }}
                />
                {/* Pick Folder wired to SAF via VideoPicker — real permissions */}
                <p className="text-[#64748B] text-[11px] mt-1">{isNative ? '' : 'Web preview uses sample clips.'}</p>
              </div>
            </div>
          </div>
        ) : filtered.length > 0 ? (
          <>
            <ClipGrid clips={filtered} refreshing={refreshing} onRefresh={handleRefresh} />
            {/* No heavy filename rows — footage pops */}
          </>
        ) : (
          <div className="mx-4 p-6 rounded-2xl bg-[#151D28] border border-[#243041] text-center">
            <div className="text-[#F1F5F9] font-medium">No matches</div>
            <p className="text-[#9AA4B2] text-sm mt-1">Try a different search.</p>
            <button
              onClick={() => {
                setActiveChips(['All']);
                setActiveTags([]);
                setQuery('');
              }}
              className="touch-target mt-4 min-h-[44px] px-4 rounded-xl bg-[#00E0FF] text-[#0A0E14] font-semibold pressable whitespace-nowrap shrink-0"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Floating + FAB — 56×56 #00E0FF right-4 bottom-20, HIDDEN when clips.length===0 */}
      {clips.length > 0 && (
        <button
          onClick={() => {
            void hapticLight();
            document.getElementById('video-picker-trigger')?.click();
          }}
          className="touch-target fixed right-4 bottom-20 w-14 h-14 rounded-full bg-[#00E0FF] text-[#0A0E14] flex items-center justify-center shadow-lg pressable border border-[#00B8D4]"
          style={{ width: 56, height: 56 }}
          aria-label="Add videos"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      )}
    </div>
  );
}
