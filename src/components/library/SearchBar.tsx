import React from 'react';
import { hapticSelection } from '../../lib/haptics';

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [local, setLocal] = React.useState(value);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => setLocal(value), [value]);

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
    <div className="flex items-center gap-2 bg-[#151D28] border border-[#243041] rounded-full px-4 h-11">
      <span className="text-[#9AA4B2] flex-shrink-0" aria-hidden>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20 L16.2 16.2" strokeLinecap="round" />
        </svg>
      </span>
      <input
        ref={inputRef}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder="Search spoken words, tags..."
        className="flex-1 bg-transparent outline-none text-[14px] text-[#F1F5F9] placeholder:text-[#9AA4B2] min-w-0"
        aria-label="Search clips"
        autoComplete="off"
        spellCheck={false}
      />
      {local ? (
        <button onClick={clear} className="touch-target -my-1 -mr-2 w-8 h-8 rounded-full bg-[#0A0E14] border border-[#243041] text-[#9AA4B2] flex items-center justify-center pressable flex-shrink-0" aria-label="Clear search">
          <span className="text-xs leading-none">×</span>
        </button>
      ) : null}
    </div>
  );
}
