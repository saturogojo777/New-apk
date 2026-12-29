import React from 'react';

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [local, setLocal] = React.useState(value);
  React.useEffect(() => setLocal(value), [value]);

  // Debounce 150–200ms per perf-memory skill
  React.useEffect(() => {
    const t = setTimeout(() => onChange(local), 180);
    return () => clearTimeout(t);
  }, [local, onChange]);

  return (
    <div className="flex items-center gap-2 bg-surface rounded-2xl px-3 py-2 border border-border">
      <span className="text-muted text-sm" aria-hidden>
        ⌕
      </span>
      <input
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder="Search spoken, tags, or VID_"
        className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-muted"
        aria-label="Search clips"
      />
      {local && (
        <button onClick={() => setLocal('')} className="touch-target text-muted text-sm px-2" aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  );
}
