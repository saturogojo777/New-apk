import React from 'react';
import { useStatusBar } from '../hooks/useStatusBar';

export function SettingsPage() {
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');
  useStatusBar(theme);
  return (
    <div className="p-4 flex flex-col gap-3">
      <div className="bg-surface rounded-2xl p-4 border border-border">
        <div className="text-white font-medium">Appearance</div>
        <div className="flex gap-2 mt-2">
          {(['System', 'Dark', 'Light'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t === 'Light' ? 'light' : 'dark')}
              className={`touch-target flex-1 rounded-xl text-sm pressable ${theme === (t === 'Light' ? 'light' : 'dark') ? 'bg-white text-canvas' : 'bg-canvas text-muted border border-border'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <span className="w-6 h-6 rounded-full bg-[#14161A] border border-border" />
          <span className="w-6 h-6 rounded-full bg-[#1C2230] border border-border" />
          <span className="w-6 h-6 rounded-full bg-[#9AA4B2]" />
        </div>
      </div>
      <div className="bg-surface rounded-2xl p-4 border border-border">
        <div className="text-white font-medium">Device</div>
        <p className="text-muted text-xs mt-1">4.1 GB RAM — STT recommended (2–3 GB defaults to vision only).</p>
        <p className="text-muted text-xs">Thumbnails 42 MB • Exports 0 MB</p>
      </div>
      <div className="bg-surface rounded-2xl p-4 border border-border">
        <div className="text-white font-medium">Models</div>
        <p className="text-muted text-xs mt-1">Offline models — download once, then forever offline.</p>
        <div className="mt-2 flex flex-col gap-2">
          <div className="bg-canvas rounded-xl p-3 border border-border">
            <div className="text-white text-sm">Vision EfficientNet-Lite0 3.4 MB — Bundled ✓</div>
            <div className="text-muted text-xs">PR3</div>
          </div>
          <div className="bg-canvas rounded-xl p-3 border border-border">
            <div className="text-white text-sm">Whisper tiny-q5_1 32 MB — Recommended for low-RAM</div>
            <div className="text-muted text-xs">Tap to download • License MIT • auto/ur/en</div>
            <div className="h-1 bg-surface rounded-full mt-2 overflow-hidden">
              <div className="h-1 bg-white w-0" />
            </div>
          </div>
          <div className="bg-canvas rounded-xl p-3 border border-border opacity-70">
            <div className="text-white text-sm">Whisper tiny int8 104 MB</div>
            <div className="text-muted text-xs">12.9+89.9+0.8 MB — 3 files SHA verified</div>
          </div>
        </div>
      </div>
      <div className="text-muted text-[11px] text-center">100% offline • zero cloud • zero paid APIs • no GPL</div>
    </div>
  );
}
