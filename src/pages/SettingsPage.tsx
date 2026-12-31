import React from 'react';
import { Link } from 'react-router-dom';
import { useStatusBar } from '../hooks/useStatusBar';
import { hapticMedium, hapticLight } from '../lib/haptics';
import { MODEL_PACKS, SEMANTIC_PACK, LANG_HINTS, type LangHint, type ModelPackId } from '../features/models/packManager';

// SettingsPage 14 + Models Manager 15 — Creator Neon studio grouping
export function SettingsPage() {
  const [theme, setTheme] = React.useState<'system' | 'dark' | 'light'>('dark');
  // live useStatusBar — dark => light content on #0A0E14, light => dark content on #F7F8FA
  useStatusBar(theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  const [semanticOptIn, setSemanticOptIn] = React.useState(false);
  const [langHint, setLangHint] = React.useState<LangHint>('auto');
  const [downloading, setDownloading] = React.useState<ModelPackId | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [packState, setPackState] = React.useState<'idle' | 'downloading' | 'ready'>('idle');
  const [thumbSize] = React.useState('42 MB');
  const [exportSize] = React.useState('0 MB');
  const [permissionGranted, setPermissionGranted] = React.useState(false);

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
    // Real: packManager.cancelDownload('tiny-q5_1') + delete temp PCM cache/pcm/ + abort worker
  }

  function handleClearThumbnails() {
    void hapticMedium();
    // Real: Filesystem.rmdir Directory.Data/thumbnails LRU 200 MB cap — delete oldest
  }

  const themeOptions = ['System', 'Dark', 'Light'] as const;

  return (
    <div className="px-4 pb-6 flex flex-col gap-3">
      {/* Sticky header */}
      <div className="sticky top-[calc(env(safe-area-inset-top)+0px)] z-10 -mx-4 px-4 py-3 bg-canvas/95 backdrop-blur border-b border-border flex items-center justify-between">
        <div className="text-text-primary text-base font-semibold">Settings</div>
        <Link to="/design" className="touch-target px-3 py-1.5 bg-surface border border-border rounded-full text-xs text-text-secondary pressable min-h-[44px] flex items-center">
          Token preview → /design
        </Link>
      </div>

      {/* 14 Theme — System / Dark / Light segmented control with live useStatusBar + token swatches */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div className="text-text-primary font-medium text-sm">Theme</div>
          <span className="text-text-tertiary text-[11px]">live useStatusBar</span>
        </div>
        <div className="flex gap-2 mt-3 p-1 bg-canvas rounded-xl border border-border">
          {themeOptions.map((t) => {
            const key = t.toLowerCase() as 'system' | 'dark' | 'light';
            const active = theme === key;
            return (
              <button
                key={t}
                onClick={() => {
                  void hapticLight();
                  setTheme(key);
                }}
                className={`touch-target flex-1 rounded-lg text-xs font-medium pressable min-h-[44px] transition-colors ${active ? 'bg-accent-cyan text-[#0A0E14]' : 'bg-transparent text-text-secondary'}`}
              >
                {t}
              </button>
            );
          })}
        </div>
        <div className="flex gap-3 mt-3 items-center">
          <span className="w-7 h-7 rounded-full border border-border" style={{ background: '#0A0E14' }} title="canvas #0A0E14" />
          <span className="w-7 h-7 rounded-full border border-border" style={{ background: '#151D28' }} title="surface #151D28" />
          <span className="w-7 h-7 rounded-full border border-white/10" style={{ background: '#00E0FF' }} title="accent-cyan #00E0FF" />
          <span className="w-7 h-7 rounded-full border border-white/10" style={{ background: '#FF3B9A' }} title="accent-magenta #FF3B9A" />
          <span className="text-text-tertiary text-[11px]">#0A0E14 #151D28 #00E0FF #FF3B9A • Creator Neon tokens</span>
        </div>
        <Link to="/design" className="mt-3 inline-flex touch-target px-3 py-1.5 bg-canvas border border-border rounded-full text-xs text-text-primary pressable min-h-[44px] items-center">
          Open /design token preview
        </Link>
      </div>

      {/* Storage & Cache — thumbnails LRU 200 MB clear with hapticMedium + exports count */}
      <div className="card p-4">
        <div className="text-text-primary font-medium text-sm">Storage & Cache</div>
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex items-center justify-between bg-canvas rounded-xl p-3 border border-border">
            <div>
              <div className="text-text-primary text-xs font-medium">Thumbnails LRU 200 MB</div>
              <div className="text-text-tertiary text-[11px]">{thumbSize} / 200 MB • 128×72 WebP • Directory.Data/thumbnails/</div>
            </div>
            <button onClick={handleClearThumbnails} className="touch-target px-3 py-1.5 rounded-full bg-surface border border-border text-xs text-text-primary pressable min-h-[44px]">
              Clear
            </button>
          </div>
          <div className="flex items-center justify-between bg-canvas rounded-xl p-3 border border-border">
            <div>
              <div className="text-text-primary text-xs font-medium">Exports</div>
              <div className="text-text-tertiary text-[11px]">{exportSize} • Directory.Data/exports/ • count 0</div>
            </div>
            <span className="text-text-tertiary text-[11px] px-2 py-1 rounded-full bg-surface border border-border">LRU 200 MB</span>
          </div>
        </div>
        <div className="text-text-tertiary text-[11px] mt-2">Cache/pcm temp PCM deleted on finish & cancel • clear uses hapticMedium()</div>
      </div>

      {/* Permissions — READ_MEDIA_VIDEO + SAF Pick Folder */}
      <div className="card p-4">
        <div className="text-text-primary font-medium text-sm">Permissions</div>
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex items-center justify-between bg-canvas rounded-xl p-3 border border-border">
            <div>
              <div className="text-text-primary text-xs font-mono">READ_MEDIA_VIDEO</div>
              <div className="text-text-tertiary text-[11px]">API 33+ • fallback READ_EXTERNAL_STORAGE ≤32</div>
            </div>
            <span className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${permissionGranted ? 'bg-success/15 text-success border-success/30' : 'bg-canvas text-text-tertiary border-border'}`}>
              {permissionGranted ? 'Granted' : 'Not granted on web'}
            </span>
          </div>
          <button
            onClick={() => {
              void hapticLight();
              setPermissionGranted((v) => !v);
            }}
            className="touch-target w-full bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
          >
            SAF Pick Folder
          </button>
          <div className="text-text-tertiary text-[11px]">SAF Pick Folder opens system picker — no MANAGE_EXTERNAL_STORAGE</div>
        </div>
      </div>

      {/* Device Tier badge — 4 GB+ recommended vs Go/low-RAM */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <div className="text-text-primary font-medium text-sm">Device Tier</div>
          <span className="bg-accent-cyan text-[#0A0E14] text-[10px] font-bold px-2 py-0.5 rounded-full">4 GB+ recommended</span>
        </div>
        <p className="text-text-secondary text-xs mt-2">4.1 GB RAM — STT recommended (2–3 GB defaults to metadata+vision only, Go/low-RAM skips STT).</p>
        <p className="text-text-tertiary text-[11px] mt-1">Thumbnails 42 MB • Exports 0 MB • Models in Directory.Data/models/ • Go devices: vision only, no whisper worker</p>
        <div className="mt-2 inline-flex items-center gap-2 bg-canvas border border-border rounded-full px-3 py-1.5">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span className="text-text-secondary text-xs">Tier: full • 1–2 workers • 4-thread CPU</span>
        </div>
      </div>

      {/* 15 Models Manager — PackManager zero bytes on start, auto/ur/en cyan, tiny-q5_1 32MB Recommended, tiny-int8 104MB, small 376MB, MobileCLIP-S0 ~40MB MIT */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <div className="text-text-primary font-medium text-sm">Models Manager</div>
          <span className="bg-surface border border-border text-text-tertiary text-[10px] px-2 py-0.5 rounded-full">PackManager</span>
        </div>
        <p className="text-text-secondary text-xs mt-1">Zero bytes on app start. Tap Download to fetch. SHA-256 verified, resume, cancel, delete. Temp PCM deleted on finish & cancel.</p>
        <div className="text-text-tertiary text-[11px] mt-1">sherpa-onnx Apache-2.0 • ONNX Runtime & Whisper weights MIT • Directory.Data/models/</div>

        {/* Language hint chips — cyan active */}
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
          <span className="text-text-tertiary text-[11px] self-center">lang hint • auto detects ur/en</span>
        </div>
        <div className="text-text-tertiary text-[11px] mt-1">auto / ur / en chips — cyan active</div>

        <div className="mt-3 flex flex-col gap-2">
          <div className="bg-canvas rounded-xl p-3 border border-border">
            <div className="text-text-primary text-xs font-medium">Vision EfficientNet-Lite0 3.4 MB — Bundled ✓</div>
            <div className="text-text-tertiary text-xs mt-0.5">Apache-2.0 • MediaPipe Tasks / LiteRT • CPU 4-thread • 1 fps max 6 • ≥0.35 → 60 tags • lazy-loaded only when tagging runs</div>
          </div>

          {MODEL_PACKS.map((p) => {
            const isDownloading = downloading === p.id;
            return (
              <div key={p.id} className={`bg-canvas rounded-xl p-3 border ${p.recommended ? 'border-accent-cyan/30' : 'border-border'}`}>
                <div className="flex items-center justify-between">
                  <div className="text-text-primary text-xs font-medium">
                    {p.label} {p.recommended && <span className="bg-accent-cyan text-[#0A0E14] text-[10px] px-1.5 py-0.5 rounded-full ml-1 font-bold">Recommended default</span>}
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border font-mono ${packState === 'ready' && !downloading ? 'bg-accent-cyan text-[#0A0E14] border-accent-cyan' : 'bg-surface text-text-tertiary border-border'}`}>
                    {packState === 'ready' && !isDownloading ? 'Ready ✓' : p.license}
                  </span>
                </div>
                <div className="text-text-secondary text-xs mt-1">{p.detail} • {p.license} • Directory.Data/models/{p.id}/</div>
                <div className="text-text-tertiary text-[11px] mt-1">Lang: {LANG_HINTS.join(' / ')} • SHA-256 verified • resume • delete</div>
                <div className="h-1.5 bg-surface rounded-full mt-2 overflow-hidden">
                  <div className="h-1.5 bg-accent-cyan transition-all" style={{ width: `${isDownloading ? progress : packState === 'ready' && !downloading ? 100 : 0}%` }} />
                </div>
                <div className="flex gap-2 mt-3">
                  {!isDownloading ? (
                    <button onClick={() => startDownload(p.id)} className="touch-target flex-1 bg-accent-cyan text-[#0A0E14] rounded-xl text-xs font-semibold pressable min-h-[44px]">
                      {packState === 'ready' ? 'Redownload' : 'Download • Zero bytes until tap'}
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
                {isDownloading && <div className="text-text-tertiary text-[11px] mt-2">Downloading {progress}% • {p.sizeMB} MB • SHA-256 verifying on finish • foreground notification</div>}
              </div>
            );
          })}

          {/* Dashed opt-in MobileCLIP-S0 ~40 MB MIT */}
          <div className="bg-canvas rounded-xl p-3 border border-dashed border-border">
            <div className="flex items-center justify-between">
              <div className="text-text-primary text-xs font-medium">{SEMANTIC_PACK.label}</div>
              <span className="text-text-tertiary text-[11px] px-2 py-0.5 rounded-full bg-surface border border-border">{SEMANTIC_PACK.license} • opt-in • MIT</span>
            </div>
            <div className="text-text-tertiary text-xs mt-1">Offline text→clip search (no auto-download). Enable to fetch ~40 MB once, then forever offline. 1–2 workers, CPU only. sherpa-onnx Apache-2.0 base.</div>
            <label className="flex items-center gap-2 mt-2 touch-target min-h-[44px]">
              <input type="checkbox" checked={semanticOptIn} onChange={(e) => setSemanticOptIn(e.target.checked)} className="w-4 h-4 accent-[#00E0FF]" />
              <span className="text-text-primary text-xs">Enable semantic pack (opt-in only — tap Download below)</span>
            </label>
            {semanticOptIn ? (
              <button onClick={() => void hapticLight()} className="touch-target mt-2 w-full bg-accent-cyan text-[#0A0E14] rounded-xl text-xs font-semibold pressable min-h-[44px]">
                Download ~40 MB (placeholder — no auto)
              </button>
            ) : (
              <div className="text-text-tertiary text-[11px] mt-2">Disabled by default — no bytes fetched until you tap Download. Zero bytes on app start.</div>
            )}
          </div>
        </div>

        <div className="text-text-tertiary text-[11px] mt-3">PCM: MediaExtractor → MediaCodec 16kHz mono (zero GPL FFmpeg) • whisper.worker.ts 1–2 workers CPU 4-thread • cancel deletes temp PCM in cache/pcm/ • packManager.cancelDownload()</div>
        <div className="bg-canvas rounded-xl p-3 border border-border mt-3">
          <div className="text-text-primary text-xs font-medium">Sandbox note</div>
          <p className="text-text-tertiary text-[11px] mt-1">Web sandbox uses mock PCM + mock sherpa-onnx segments. Real-device AAR wiring (sherpa-onnx 1.10.x, JNI, model assets) deferred to device QA. Foreground notification via Capacitor KeepAwake. cancel deletes temp PCM.</p>
        </div>
      </div>

      <div className="text-text-tertiary text-[11px] text-center px-2">100% offline • zero cloud • zero paid APIs • no GPL • abiFilters arm64-v8a • transcript_fts FTS5 unicode61 • Creator Neon v1.0.0</div>
    </div>
  );
}
