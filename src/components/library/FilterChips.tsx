const chips = ['All', '9:16', '16:9', '1:1', '<5s', '5–15s', 'no-audio', 'night', 'bright'] as const;

export function FilterChips({ active, onToggle }: { active: string[]; onToggle: (c: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto py-1 scrollbar-none" role="tablist">
      {chips.map((c) => {
        const isActive = active.includes(c);
        return (
          <button
            key={c}
            onClick={() => onToggle(c)}
            role="tab"
            aria-selected={isActive}
            className={`touch-target whitespace-nowrap px-3 py-2 rounded-full text-xs pressable ${
              isActive ? 'bg-white text-canvas font-medium' : 'bg-surface text-muted border border-border'
            }`}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}
