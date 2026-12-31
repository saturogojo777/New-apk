import { hapticSelection } from '../../lib/haptics';

const chips = ['All', '9:16', '16:9', '<5s', 'no-audio', 'night', 'bright'] as const;

export function FilterChips({ active, onToggle }: { active: string[]; onToggle: (c: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar px-4" role="tablist" aria-label="Filter chips">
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
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 h-9 px-4 rounded-full text-[13px] pressable transition-colors ${isActive ? 'bg-[#00E0FF] text-[#0A0E14] font-medium' : 'bg-[#151D28] text-[#9AA4B2] border border-[#243041]'}`}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}
