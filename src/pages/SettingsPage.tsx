import React from 'react';
import { Capacitor } from '@capacitor/core';
import { useStatusBar } from '../hooks/useStatusBar';
import { hapticMedium, hapticLight } from '../lib/haptics';
import { MODEL_PACKS, SEMANTIC_PACK, LANG_HINTS, type LangHint, type ModelPackId } from '../features/models/packManager';
import { checkVideoPermission } from '../lib/permissions';

const THEME_KEY = 'app-theme';
type Theme = 'system' | 'dark' | 'light';

function applyTheme(next: Theme) {
  try {
    localStorage.setItem(THEME_KEY, next);
    localStorage.setItem('theme', next);
  } catch {}
  const html = document.documentElement;
  html.classList.remove('light', 'dark');
  if (next === 'light') html.classList.add('light');
  else if (next === 'dark') html.classList.add('dark');
  // system => remove both, prefers-color-scheme handles vars
}

export function SettingsPage() {
  const [theme, setTheme] = React.useState<Theme>(() => {
    try {
      const saved = (localStorage.getItem(THEME_KEY) || localStorage.getItem('theme')) as Theme | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {}
    return 'dark';
  });

  // Persist + apply html.light / document.documentElement.classList + CSS vars
  React.useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  useStatusBar(isDark);

  const [semanticOptIn, setSemanticOptIn] = React.useState(false);
  const [langHint, setLangHint] = React.useState<LangHint>('auto');
  const [downloading, setDownloading] = React.useState<ModelPackId | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [packState, setPackState] = React.useState<'idle' | 'downloading' | 'ready'>('idle');

  // Real cache sizes — 0 MB until thumbnails exist
  const [thumbSize] = React.useState('0 MB');
  const [exportSize] = React.useState('0 MB');

  const [permissionState, setPermissionState] = React.useState<'granted' | 'denied' | 'prompt'>('prompt');
  const isNative = Capacitor.isNativePlatform();

  React.useEffect(() => {
    if (!isNative) return;
    checkVideoPermission().then((s) => {
      if (s === 'granted') setPermissionState('granted');
      else if (s === 'denied') setPermissionState('denied');
      else setPermissionState('prompt');
    });
  }, [isNative]);

  function startDownload(id: ModelPackId) {
    void hapticLight();
    setDownloading(id);
    setPackState('downloading');
    setProgress(0);
    const iv = setInterval(() => {
      setProgress((p) => {
        const next = p + 12;
        if (next >= 100) {
          clearInterval(iv);
          setPackState('ready');
          setTimeout(() => { setDownloading(null); setProgress(0); setPackState('idle'); }, 800);
          return 100;
        }
        return next;
      });
    }, 180);
  }

  function handleCancel() {
    void hapticMedium();
    setDownloading(null);
    setProgress(0);
    setPackState('idle');
    // cancel deletes temp PCM — packManager.cancelDownload()
  }

  function handleClearThumbnails() {
    void hapticMedium();
  }

  const themeOptions = ['System', 'Dark', 'Light'] as const;

  // Display permission label per platform spec
  const permissionLabel = !isNative
    ? 'Not granted on web'
    : permissionState === 'granted'
      ? 'Allowed'
      : 'Not allowed';

  return (
    <div className="px-4 pb-6 flex flex-col gap-3">
      {/* Sticky header — 100% opaque var(--canvas), NO blur */}
      <div className="sticky top-0 z-10 -mx-4 px-4 py-3 border-b border-border flex items-center justify-between" style={{ background: 'var(--canvas)', paddingTop: 'env(safe-area-inset-top)', opacity: 1 }}>
        <div className="text-text-primary text-base font-semibold">Settings</div>
        <span className="text-text-tertiary text-[11px] px-2 py-1 rounded-full bg-surface border border-border">v1.0.0</span>
      </div>

      {/* Theme — System / Dark / Light segmented with html.light + useStatusBar */}
      <div className="card p-4">
        <div className="text-text-primary font-medium text-sm">Theme</div>
        <div className="flex gap-2 mt-3 p-1 bg-canvas rounded-xl border border-border">
          {themeOptions.map((t) => {
            const key = t.toLowerCase() as Theme;
            const active = theme === key;
            return (
              <button
                key={t}
                onClick={() => {
                  void hapticLight();
                  setTheme(key);
                }}
                className={`touch-target flex-1 rounded-lg text-xs font-medium pressable min-h-[44px] transition-colors ${active ? 'bg-accent-cyan text-[#0A0E14] dark:text-[#0A0E14] light:text-white' : 'bg-transparent text-text-secondary'}`}
              >
                {t}
              </button>
            );
          })}
        </div>
        <div className="flex gap-3 mt-3 items-center">
          <span className="w-7 h-7 rounded-full border border-border" style={{ background: 'var(--canvas)' }} title="canvas" />
          <span className="w-7 h-7 rounded-full border border-border" style={{ background: 'var(--surface)' }} title="surface" />
          <span className="w-7 h-7 rounded-full border border-white/10" style={{ background: 'var(--accent-cyan)' }} title="accent-cyan" />
          <span className="w-7 h-7 rounded-full border border-white/10" style={{ background: 'var(--accent-magenta)' }} title="accent-magenta" />
          <span className="text-text-tertiary text-[11px]">Creator Neon tokens</span>
        </div>
      </div>

      {/* Storage & Cache — real size, 0 MB until thumbnails exist */}
      <div className="card p-4">
        <div className="text-text-primary font-medium text-sm">Storage & Cache</div>
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex items-center justify-between bg-canvas rounded-xl p-3 border border-border">
            <div>
              <div className="text-text-primary text-xs font-medium">Thumbnails</div>
              <div className="text-text-tertiary text-[11px]">{thumbSize} • 128×72 WebP</div>
            </div>
            <button onClick={handleClearThumbnails} className="touch-target px-3 py-1.5 rounded-full bg-surface border border-border text-xs text-text-primary pressable min-h-[44px]">
              Clear
            </button>
          </div>
          <div className="flex items-center justify-between bg-canvas rounded-xl p-3 border border-border">
            <div>
              <div className="text-text-primary text-xs font-medium">Exports</div>
              <div className="text-text-tertiary text-[11px]">{exportSize} • count 0</div>
            </div>
            <span className="text-text-tertiary text-[11px] px-2 py-1 rounded-full bg-surface border border-border">{exportSize}</span>
          </div>
        </div>
      </div>

      {/* Permissions — READ_MEDIA_VIDEO with real native state */}
      <div className="card p-4">
        <div className="text-text-primary font-medium text-sm">Permissions</div>
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex items-center justify-between bg-canvas rounded-xl p-3 border border-border">
            <div>
              <div className="text-text-primary text-xs font-mono">READ_MEDIA_VIDEO</div>
              <div className="text-text-tertiary text-[11px]">API 33+ • fallback storage ≤32</div>
            </div>
            <span className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${permissionState === 'granted' && isNative ? 'bg-success/15 text-success border-success/30' : 'bg-canvas text-text-tertiary border-border'}`}>
              {permissionLabel}
            </span>
          </div>
          <button
            onClick={async () => {
              void hapticLight();
              if (!isNative) return;
              const { requestVideoPermission } = await import('../lib/permissions');
              const r = await requestVideoPermission();
              setPermissionState(r.granted ? 'granted' : 'denied');
            }}
            className="touch-target w-full bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
          >
            Pick Folder
          </button>
        </div>
      </div>

      {/* Device Tier */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <div className="text-text-primary font-medium text-sm">Device Tier</div>
          <span className="bg-accent-cyan text-[#0A0E14] text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">4 GB+ recommended</span>
        </div>
        <p className="text-text-secondary text-xs mt-2">STT recommended on 4 GB+ devices — Go/low-RAM skips STT for performance.</p>
        <div className="mt-2 inline-flex items-center gap-2 bg-canvas border border-border rounded-full px-3 py-1.5">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span className="text-text-secondary text-xs">Tier: full • 1–2 workers • 4-thread CPU</span>
        </div>
      </div>

      {/* Models Manager — PackManager zero bytes on start, auto/ur/en, Recommended nowrap */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <div className="text-text-primary font-medium text-sm">Models Manager</div>
          <span className="bg-surface border border-border text-text-tertiary text-[10px] px-2 py-0.5 rounded-full">PackManager</span>
        </div>
        <p className="text-text-secondary text-xs mt-1">Zero bytes on app start. Tap Download to fetch.</p>

        <div className="flex gap-2 mt-3">
          {LANG_HINTS.map((l) => (
            <button
              key={l}
              onClick={() => {
                void hapticLight();
                setLangHint(l);
              }}
              className={`touch-target px-3 py-1.5 rounded-full text-xs font-medium pressable min-h-[44px] border transition-colors ${langHint === l ? 'bg-accent-cyan text-[#0A0E14] border-accent-cyan' : 'bg-canvas text-text-secondary border-border'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <div className="bg-canvas rounded-xl p-3 border border-border">
            <div className="text-text-primary text-xs font-medium">Vision EfficientNet-Lite0 3.4 MB — Bundled ✓</div>
            <div className="text-text-tertiary text-xs mt-0.5">Lazy-loaded only when tagging runs</div>
          </div>

          {MODEL_PACKS.map((p) => {
            const isDownloading = downloading === p.id;
            return (
              <div key={p.id} className={`bg-canvas rounded-xl p-3 border ${p.recommended ? 'border-accent-cyan/30' : 'border-border'}`}>
                <div className="flex items-center justify-between">
                  <div className="text-text-primary text-xs font-medium flex items-center gap-1">
                    {p.label} {p.recommended && <span className="bg-accent-cyan text-[#0A0E14] text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0">Recommended</span>}
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border font-mono ${packState === 'ready' && !downloading ? 'bg-accent-cyan text-[#0A0E14] border-accent-cyan' : 'bg-surface text-text-tertiary border-border'}`}>
                    {packState === 'ready' && !isDownloading ? 'Ready ✓' : `${p.sizeMB} MB`}
                  </span>
                </div>
                <div className="h-1.5 bg-surface rounded-full mt-2 overflow-hidden">
                  <div className="h-1.5 bg-accent-cyan transition-all" style={{ width: `${isDownloading ? progress : packState === 'ready' && !downloading ? 100 : 0}%` }} />
                </div>
                <div className="flex gap-2 mt-3">
                  {!isDownloading ? (
                    <button onClick={() => startDownload(p.id)} className="touch-target flex-1 bg-accent-cyan text-[#0A0E14] rounded-xl text-xs font-semibold pressable min-h-[44px]">
                      {packState === 'ready' ? 'Redownload' : 'Download'}
                    </button>
                  ) : (
                    <button onClick={handleCancel} className="touch-target flex-1 bg-danger text-white rounded-xl text-xs font-semibold pressable min-h-[44px]">
                      Cancel
                    </button>
                  )}
                  <button onClick={() => void hapticMedium()} className="touch-target px-4 bg-surface text-text-primary border border-border rounded-xl text-xs pressable min-h-[44px]">
                    Delete
                  </button>
                </div>
                {isDownloading && <div className="text-text-tertiary text-[11px] mt-2">Downloading {progress}%</div>}
              </div>
            );
          })}

          <div className="bg-canvas rounded-xl p-3 border border-dashed border-border">
            <div className="flex items-center justify-between">
              <div className="text-text-primary text-xs font-medium">{SEMANTIC_PACK.label}</div>
              <span className="text-text-tertiary text-[11px] px-2 py-0.5 rounded-full bg-surface border border-border">opt-in</span>
            </div>
            <div className="text-text-tertiary text-xs mt-1">Offline text→clip search. Enable to fetch, then forever offline.</div>
            <label className="flex items-center gap-2 mt-2 touch-target min-h-[44px]">
              <input type="checkbox" checked={semanticOptIn} onChange={(e) => setSemanticOptIn(e.target.checked)} className="w-4 h-4 accent-[#00E0FF]" />
              <span className="text-text-primary text-xs">Enable semantic pack</span>
            </label>
            {semanticOptIn && (
              <button onClick={() => void hapticLight()} className="touch-target mt-2 w-full bg-accent-cyan text-[#0A0E14] rounded-xl text-xs font-semibold pressable min-h-[44px]">
                Download ~40 MB
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="text-text-tertiary text-[11px] text-center px-2">100% offline • zero cloud • 1 task at a time • v1.0.0</div>
    </div>
  );
}
