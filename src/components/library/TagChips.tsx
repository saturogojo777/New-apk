import { hapticSelection } from '../../lib/haptics';

export function TagChips({ active, onToggle, counts }: { active: string[]; onToggle: (t: string) => void; counts: Record<string, number> }) {
  const tags = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  if (tags.length === 0) return null;
  return (
    <div className="flex gap-2 overflow-x-auto py-1 scrollbar-none snap-x" aria-label="Tag chips">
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
            className={`touch-target whitespace-nowrap px-3 py-1.5 rounded-full text-xs pressable transition-colors snap-start min-h-[44px] ${
              isActive ? 'bg-accent-cyan text-[#0A0E14] font-medium' : 'bg-surface border border-border text-text-secondary'
            }`}
          >
            {tag} <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-[#0A0E14]/15 text-[#0A0E14]' : 'bg-canvas text-text-tertiary border border-border'}`}>{c}</span>
          </button>
        );
      })}
    </div>
  );
}
