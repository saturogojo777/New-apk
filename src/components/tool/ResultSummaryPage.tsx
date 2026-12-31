import { Link } from 'react-router-dom';
import { hapticLight } from '../../lib/haptics';

type Props = {
  title?: string;
  stats?: string;
  onOpen?: () => void;
  onShare?: () => void;
  onSaveAgain?: () => void;
};

export function ResultSummaryPage({ title = 'Done — 8 clips indexed', stats = '8 tags • 2 bright • 1 night • avg 0.8s/clip', onOpen, onShare, onSaveAgain }: Props) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <div className="safe-scrim flex items-center justify-center px-4 py-3">
        <div className="w-12 h-12 rounded-full bg-success flex items-center justify-center text-white text-xl">✓</div>
      </div>

      <div className="flex-1 px-4 pb-6 flex flex-col gap-4">
        <div className="text-center">
          <h2 className="text-text-primary font-semibold">{title}</h2>
          <p className="text-text-secondary text-xs mt-1">{stats}</p>
          <span className="inline-flex items-center gap-1 mt-2 bg-surface border border-border text-text-secondary text-[11px] px-2.5 py-1 rounded-full">Thumbnails 128×72 WebP • LRU 200 MB</span>
        </div>

        {/* Thumbnail strip — crisp */}
        <div className="card p-3 overflow-hidden">
          <div className="flex gap-2 overflow-x-auto">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-[76px] h-24 rounded-xl bg-canvas border border-border overflow-hidden flex flex-col">
                <div className="flex-1 shimmer" />
                <div className="h-6 bg-surface border-t border-border flex items-center justify-center text-text-tertiary text-[10px]">9:16</div>
              </div>
            ))}
          </div>
          <div className="text-text-tertiary text-[11px] mt-2 text-center">Exported to Directory.Data/thumbnails & exports/</div>
        </div>

        {/* 44dp+ actions */}
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => { void hapticLight(); onOpen?.(); }} className="touch-target bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]">
            Open
          </button>
          <button onClick={() => { void hapticLight(); onShare?.(); }} className="touch-target bg-surface text-text-primary rounded-xl text-sm font-medium border border-border pressable min-h-[44px]">
            Share
          </button>
          <button onClick={() => { void hapticLight(); onSaveAgain?.(); }} className="touch-target bg-surface text-text-primary rounded-xl text-sm font-medium border border-border pressable min-h-[44px]">
            Save Again
          </button>
          <Link to="/" className="touch-target bg-canvas text-text-primary rounded-xl text-sm font-medium border border-border flex items-center justify-center pressable min-h-[44px]">
            Run Another Tool
          </Link>
        </div>

        <Link to="/" className="touch-target bg-surface text-text-secondary rounded-xl text-sm text-center py-3 border border-border pressable min-h-[44px] flex items-center justify-center">
          View in Library
        </Link>

        <div className="text-text-tertiary text-[11px] text-center">All files in Directory.Data/thumbnails & exports • Zero GPL</div>
      </div>
    </div>
  );
}
