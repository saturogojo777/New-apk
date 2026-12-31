import React from 'react';
import { hapticSelection } from '../../lib/haptics';

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [local, setLocal] = React.useState(value);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => setLocal(value), [value]);

  // Debounce 180 ms per Phase 3 spec, preserve scroll on back nav (no auto-focus)
  React.useEffect(() => {
    const t = setTimeout(() => {
      if (local !== value) onChange(local);
    }, 180);
    return () => clearTimeout(t);
  }, [local, value, onChange]);

  function clear() {
    setLocal('');
    onChange('');
    void hapticSelection();
    inputRef.current?.focus();
  }

  return (
    <div className="sticky top-[calc(env(safe-area-inset-top)+0px)] z-20 -mx-4 px-4 py-2 bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <div className="flex items-center gap-2 bg-surface rounded-full px-3.5 py-2.5 border border-border shadow-sm">
        <span className="text-text-secondary text-sm flex-shrink-0" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20 L16.2 16.2" strokeLinecap="round" />
          </svg>
        </span>
        <input
          ref={inputRef}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          placeholder="Search spoken words, tags, or VID_"
          className="flex-1 bg-transparent outline-none text-sm text-text-primary placeholder:text-text-secondary min-w-0"
          aria-label="Search clips"
          autoComplete="off"
          spellCheck={false}
        />
        {local ? (
          <button onClick={clear} className="touch-target -my-1 -mr-1 w-7 h-7 rounded-full bg-canvas border border-border text-text-secondary flex items-center justify-center pressable flex-shrink-0" aria-label="Clear search">
            <span className="text-xs leading-none">×</span>
          </button>
        ) : (
          <span className="text-text-tertiary text-[10px] hidden sm:block">180 ms debounce</span>
        )}
      </div>
    </div>
  );
}
