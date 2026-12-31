import { hapticSelection } from '../../lib/haptics';

export function TagChips({ active, onToggle, counts }: { active: string[]; onToggle: (t: string) => void; counts: Record<string, number> }) {
  const tags = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  if (tags.length === 0) return null;
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar px-4" aria-label="Tag chips">
      {tags.map(([tag, c]) => {
        const isActive = active.includes(tag);
        return (
          <button
            key={tag}
            onClick={() => {
              void hapticSelection();
              onToggle(tag);
            }}
            aria-pressed={isActive}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 h-9 px-4 rounded-full text-[13px] pressable transition-colors ${isActive ? 'bg-[#00E0FF] text-[#0A0E14] font-medium' : 'bg-[#151D28] text-[#9AA4B2] border border-[#243041]'}`}
          >
            {tag} <span className={`px-1.5 py-0.5 rounded-full text-[11px] ${isActive ? 'bg-[#0A0E14]/15 text-[#0A0E14]' : 'bg-[#0A0E14] text-[#9AA4B2] border border-[#243041]'}`}>{c}</span>
          </button>
        );
      })}
    </div>
  );
}
