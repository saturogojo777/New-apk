import React from 'react';
import { Link } from 'react-router-dom';

export function DesignPage() {
  const [isLight, setIsLight] = React.useState(false);
  React.useEffect(() => {
    const html = document.documentElement;
    if (isLight) {
      html.classList.remove('dark');
      html.classList.add('light');
    } else {
      html.classList.add('dark');
      html.classList.remove('light');
    }
  }, [isLight]);

  return (
    <div className="min-h-screen bg-canvas p-4 pb-10 flex flex-col gap-6">
      {/* Header */}
      <div className="card p-4 flex items-center justify-between">
        <div>
          <div className="text-text-primary font-semibold text-base">Clip Brain — Design Tokens</div>
          <div className="text-text-secondary text-xs">B — Creator Neon • 1 task at a time • 390×844</div>
        </div>
        <button
          onClick={() => setIsLight((v) => !v)}
          className="touch-target px-4 py-2 rounded-full bg-surface border border-border text-text-primary text-xs pressable"
        >
          {isLight ? '☀️ Light' : '🌙 Dark'} • toggle
        </button>
      </div>

      {/* Palette */}
      <section className="card p-4">
        <div className="text-text-primary font-semibold text-sm">Palette</div>
        <div className="text-text-secondary text-xs">canvas • surface • border • cyan • magenta</div>
        <div className="grid grid-cols-5 gap-2 mt-3">
          {[
            { label: 'canvas', hex: isLight ? '#F7F8FA' : '#0A0E14', var: '--canvas' },
            { label: 'surface', hex: isLight ? '#FFFFFF' : '#151D28', var: '--surface' },
            { label: 'border', hex: isLight ? '#E2E8F0' : '#26344A', var: '--border' },
            { label: 'cyan', hex: isLight ? '#0095B6' : '#00E0FF', var: '--accent-cyan' },
            { label: 'magenta', hex: isLight ? '#DB2777' : '#FF3B9A', var: '--accent-magenta' },
          ].map((c) => (
            <div key={c.label} className="flex flex-col gap-1">
              <div className="h-14 rounded-xl border border-border" style={{ background: c.hex }} />
              <div className="text-text-primary text-[10px] font-medium">{c.label}</div>
              <div className="text-text-secondary text-[10px] font-mono">{c.hex}</div>
              <div className="text-text-tertiary text-[9px] font-mono">{c.var}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2 flex-wrap">
          <span className="px-2 py-1 rounded-full bg-success text-white text-[10px]">success</span>
          <span className="px-2 py-1 rounded-full bg-warning text-white text-[10px]">warning</span>
          <span className="px-2 py-1 rounded-full bg-danger text-white text-[10px]">danger</span>
          <span className="px-2 py-1 rounded-full bg-surface border border-border text-text-secondary text-[10px]">surface-raised</span>
        </div>
      </section>

      {/* Typography */}
      <section className="card p-4">
        <div className="text-text-primary font-semibold text-sm">Typography</div>
        <div className="text-text-secondary text-xs">Inter • JetBrains Mono for metadata</div>
        <div className="mt-3 flex flex-col gap-2">
          <div className="text-text-primary text-2xl font-bold">Inter 24 • Clip Title Bold</div>
          <div className="text-text-primary text-xl font-semibold">Inter 20 • Section Semibold</div>
          <div className="text-text-primary text-base">Inter 16 • Body regular</div>
          <div className="text-text-secondary text-sm">Inter 14 • secondary meta</div>
          <div className="text-text-tertiary text-xs">Inter 12 • caption tertiary</div>
          <div className="text-accent-cyan font-mono text-xs">Mono 12 • 00:12 • 1080p • 11M • transcript</div>
          <div className="text-text-secondary text-[11px]">4pt grid: 4 8 12 16 24 32 • lucide 20px 1.5px stroke</div>
        </div>
      </section>

      {/* Buttons */}
      <section className="card p-4">
        <div className="text-text-primary font-semibold text-sm">Buttons • 44px touch • 200ms ease-out</div>
        <div className="text-text-secondary text-xs">haptic light on tap, medium on delete</div>
        <div className="mt-3 flex flex-col gap-2">
          <div className="flex gap-2">
            <button className="touch-target flex-1 btn-primary rounded-xl font-medium text-sm pressable">Export</button>
            <button className="touch-target flex-1 btn-secondary rounded-xl font-medium text-sm pressable">New Bin</button>
          </div>
          <div className="flex gap-2">
            <button className="touch-target flex-1 btn-ghost rounded-xl text-sm pressable">Ghost</button>
            <button className="touch-target flex-1 bg-canvas border border-border text-text-primary rounded-xl text-sm pressable">Canvas</button>
          </div>
          <div className="text-text-tertiary text-[11px]">Press → scale 0.97 + bg-pressed</div>
        </div>
      </section>

      {/* Cards — Library mock */}
      <section className="card p-4">
        <div className="text-text-primary font-semibold text-sm">Library Card</div>
        <div className="text-text-secondary text-xs">24 clips • 3 bins • duration mono overlay</div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aspect-[9/16] rounded-xl bg-canvas border border-border relative overflow-hidden">
              <div className="absolute inset-0 shimmer" />
              <div className="absolute bottom-1 right-1 bg-overlay text-white text-[10px] font-mono px-1.5 py-0.5 rounded-md">00:12</div>
              <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-accent-cyan" />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1">
          <span className="px-2 py-1 rounded-full bg-surface border border-border text-text-secondary text-[10px]">beach</span>
          <span className="px-2 py-1 rounded-full bg-surface border border-border text-text-secondary text-[10px]">city +2</span>
          <span className="px-2 py-1 rounded-full bg-accent-cyan text-[#0A0E14] text-[10px] font-medium">11M badge</span>
        </div>
      </section>

      {/* Bins */}
      <section className="card p-4">
        <div className="text-text-primary font-semibold text-sm">Bins</div>
        <div className="text-text-secondary text-xs">FolderIcon + count badge real DB</div>
        <div className="mt-3 flex flex-col gap-2">
          {[
            { name: 'Beach', count: 12, active: true },
            { name: 'Work', count: 8, active: false },
            { name: 'Travel', count: 24, active: false },
          ].map((b) => (
            <div key={b.name} className="flex items-center justify-between p-3 rounded-xl bg-canvas border border-border">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center ${b.active ? 'bg-accent-cyan text-[#0A0E14]' : 'bg-surface border border-border text-text-secondary'}`}>▭</div>
                <span className="text-text-primary text-sm font-medium">{b.name}</span>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${b.active ? 'bg-accent-cyan text-[#0A0E14]' : 'bg-surface border border-border text-text-secondary'}`}>{b.count}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Spacing & Motion */}
      <section className="card p-4">
        <div className="text-text-primary font-semibold text-sm">Spacing & Motion</div>
        <div className="text-text-secondary text-xs">4pt grid • 200ms ease-out • shimmer 1.4s</div>
        <div className="mt-2 flex gap-2">
          {[4, 8, 12, 16, 24, 32].map((s) => (
            <div key={s} className="flex flex-col items-center gap-1">
              <div className="bg-accent-cyan rounded" style={{ width: s, height: s }} />
              <span className="text-text-tertiary text-[10px]">{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 h-2 bg-canvas rounded-full overflow-hidden">
          <div className="h-2 bg-accent-cyan" style={{ width: '66%' }} />
        </div>
      </section>

      <div className="card p-3 flex items-center justify-between">
        <Link to="/" className="touch-target px-4 py-2 rounded-xl bg-surface border border-border text-text-primary text-xs pressable">← Library</Link>
        <Link to="/bins" className="touch-target px-4 py-2 rounded-xl btn-primary text-xs pressable">Bins →</Link>
      </div>

      <div className="text-text-tertiary text-[10px] text-center">Clip Brain • B Creator Neon • tokens.ts • tailwind var(--*) • 390×844 • 1 task at a time</div>
    </div>
  );
}
