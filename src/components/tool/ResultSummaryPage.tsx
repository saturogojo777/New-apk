import { Link } from 'react-router-dom';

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
      <div className="safe-scrim flex items-center justify-center px-4 py-2">
        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-canvas text-xl">✓</div>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-4">
        <div className="text-center">
          <h2 className="text-white font-semibold">{title}</h2>
          <p className="text-muted text-xs mt-1">{stats}</p>
        </div>

        {/* Thumbnail strip */}
        <div className="bg-surface rounded-2xl p-3 border border-border overflow-hidden">
          <div className="flex gap-2 overflow-x-auto">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-[72px] h-24 rounded-xl bg-canvas border border-border overflow-hidden flex items-center justify-center text-muted text-xs">
                9:16
              </div>
            ))}
          </div>
        </div>

        {/* Primary actions 44dp */}
        <div className="grid grid-cols-2 gap-2">
          <button onClick={onOpen} className="touch-target bg-white text-canvas rounded-xl text-sm font-medium pressable">
            Open
          </button>
          <button onClick={onShare} className="touch-target bg-surface text-white rounded-xl text-sm border border-border pressable">
            Share
          </button>
          <button onClick={onSaveAgain} className="touch-target bg-surface text-white rounded-xl text-sm border border-border pressable">
            Save Again
          </button>
          <Link to="/" className="touch-target bg-canvas text-white rounded-xl text-sm border border-border flex items-center justify-center pressable">
            Run Another Tool
          </Link>
        </div>

        <Link to="/" className="touch-target bg-surface text-muted rounded-xl text-sm text-center py-3 border border-border pressable">
          View in Library
        </Link>

        <div className="text-muted text-[11px] text-center">All files in Directory.Data/thumbnails & exports</div>
      </div>
    </div>
  );
}
