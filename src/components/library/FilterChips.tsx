import { hapticSelection } from '../../lib/haptics';

const chips = ['All', '9:16', '16:9', '<5s', 'no-audio', 'night', 'bright'] as const;

export function FilterChips({ active, onToggle }: { active: string[]; onToggle: (c: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto py-1 px-1 -mx-1 scrollbar-none snap-x snap-mandatory" role="tablist" aria-label="Filter chips">
      {chips.map((c) => {
        const isActive = active.includes(c);
        return (
          <button
            key={c}
            onClick={() => {
              void hapticSelection();
              onToggle(c);
            }}
            role="tab"
            aria-selected={isActive}
            className={`touch-target whitespace-nowrap px-3.5 py-2 rounded-full text-xs font-medium pressable snap-start transition-colors duration-150 ease-out min-h-[44px] ${
              isActive ? 'bg-accent-cyan text-[#0A0E14] shadow-sm' : 'bg-surface text-text-secondary border border-border'
            }`}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}
