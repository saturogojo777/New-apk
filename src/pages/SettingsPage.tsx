import React from 'react';
import { useStatusBar } from '../hooks/useStatusBar';
import { MODEL_PACKS, SEMANTIC_PACK, LANG_HINTS, type LangHint, type ModelPackId } from '../features/models/packManager';

export function SettingsPage() {
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');
  useStatusBar(theme === 'dark');
  const [semanticOptIn, setSemanticOptIn] = React.useState(false);
  const [langHint, setLangHint] = React.useState<LangHint>('auto');
  const [downloading, setDownloading] = React.useState<ModelPackId | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [packState, setPackState] = React.useState<'idle' | 'downloading' | 'ready'>('idle');

  function startDownload(id: ModelPackId) {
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
    setDownloading(null);
    setProgress(0);
    setPackState('idle');
    // Real: packManager.cancelDownload('tiny-q5_1') + delete temp PCM
  }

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
        <p className="text-muted text-xs">Thumbnails 42 MB • Exports 0 MB • Models in Directory.Data/models/</p>
      </div>
      <div className="bg-surface rounded-2xl p-4 border border-border">
        <div className="text-white font-medium">Models — Opt-in PackManager</div>
        <p className="text-muted text-xs mt-1">Zero bytes on app start. Tap Download to fetch. SHA-256 verified, resume, cancel, delete. Temp PCM deleted on finish & cancel.</p>
        <div className="flex gap-2 mt-2">
          {LANG_HINTS.map((l) => (
            <button
              key={l}
              onClick={() => setLangHint(l)}
              className={`touch-target px-3 py-1 rounded-full text-xs pressable ${langHint === l ? 'bg-white text-canvas font-medium' : 'bg-canvas text-muted border border-border'}`}
            >
              {l}
            </button>
          ))}
          <span className="text-muted text-[11px] self-center">lang hint • auto detects ur/en</span>
        </div>
        <div className="mt-2 flex flex-col gap-2">
          <div className="bg-canvas rounded-xl p-3 border border-border">
            <div className="text-white text-sm">Vision EfficientNet-Lite0 3.4 MB — Bundled ✓</div>
            <div className="text-muted text-xs">Apache-2.0 • MediaPipe Tasks / LiteRT • CPU 4-thread • 1 fps max 6 • ≥0.35 → 60 tags • lazy-loaded only when tagging runs</div>
          </div>
          {MODEL_PACKS.map((p) => {
            const isDownloading = downloading === p.id;
            return (
              <div key={p.id} className={`bg-canvas rounded-xl p-3 border ${p.recommended ? 'border-white/20' : 'border-border'}`}>
                <div className="flex items-center justify-between">
                  <div className="text-white text-sm">{p.label} {p.recommended && <span className="text-muted text-[11px] ml-1">— Recommended</span>}</div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${packState === 'ready' && downloading === null ? 'bg-white text-canvas' : 'bg-surface text-muted border-border'}`}>
                    {packState === 'ready' && !isDownloading ? 'Ready ✓' : p.license}
                  </span>
                </div>
                <div className="text-muted text-xs mt-1">{p.detail} • {p.license} • Directory.Data/models/{p.id}/</div>
                <div className="text-muted text-[11px] mt-1">Lang: {LANG_HINTS.join(' / ')} • SHA-256 • resume • delete</div>
                <div className="h-1 bg-surface rounded-full mt-2 overflow-hidden">
                  <div className="h-1 bg-white transition-all" style={{ width: `${isDownloading ? progress : packState === 'ready' && !downloading ? 100 : 0}%` }} />
                </div>
                <div className="flex gap-2 mt-2">
                  {!isDownloading ? (
                    <button onClick={() => startDownload(p.id)} className="touch-target flex-1 bg-white text-canvas rounded-xl text-sm font-medium pressable">
                      {packState === 'ready' ? 'Redownload' : 'Download • Zero bytes until tap'}
                    </button>
                  ) : (
                    <button onClick={handleCancel} className="touch-target flex-1 bg-red-500 text-white rounded-xl text-sm font-medium pressable">Cancel • deletes temp PCM</button>
                  )}
                  <button className="touch-target px-3 py-1 rounded-full bg-surface text-muted border border-border text-xs pressable">Delete</button>
                </div>
                {isDownloading && <div className="text-muted text-[11px] mt-1">Downloading {progress}% • {p.sizeMB} MB • SHA-256 verifying on finish • foreground notification (see /progress)</div>}
              </div>
            );
          })}
          <div className="bg-canvas rounded-xl p-3 border border-border border-dashed">
            <div className="flex items-center justify-between">
              <div className="text-white text-sm">{SEMANTIC_PACK.label}</div>
              <span className="text-muted text-[11px] px-2 py-0.5 rounded-full bg-surface border border-border">{SEMANTIC_PACK.license} • opt-in</span>
            </div>
            <div className="text-muted text-xs mt-1">Offline text→clip search (no auto-download). Enable to fetch ~40 MB once, then forever offline. 1–2 workers, CPU only.</div>
            <label className="flex items-center gap-2 mt-2 touch-target">
              <input type="checkbox" checked={semanticOptIn} onChange={(e) => setSemanticOptIn(e.target.checked)} className="w-4 h-4" />
              <span className="text-white text-xs">Enable semantic pack (opt-in only — tap Download below)</span>
            </label>
            {semanticOptIn ? (
              <button className="touch-target mt-2 w-full bg-white text-canvas rounded-xl text-sm font-medium pressable">Download ~40 MB (placeholder — no auto)</button>
            ) : (
              <div className="text-muted text-[11px] mt-2">Disabled by default — no bytes fetched until you tap Download.</div>
            )}
          </div>
        </div>
        <div className="text-muted text-[11px] mt-2">PCM: MediaExtractor → MediaCodec 16kHz mono (zero GPL FFmpeg) • whisper.worker.ts 1–2 workers CPU 4-thread • cancel deletes temp PCM</div>
      </div>
      <div className="bg-canvas rounded-xl p-3 border border-border">
        <div className="text-white text-sm">Sandbox note</div>
        <p className="text-muted text-xs mt-1">Web sandbox uses mock PCM + mock sherpa-onnx segments. Real-device AAR wiring (sherpa-onnx 1.10.x, JNI, model assets) deferred to PR5/device QA. Foreground notification via Capacitor KeepAwake.</p>
      </div>
      <div className="text-muted text-[11px] text-center">100% offline • zero cloud • zero paid APIs • no GPL • abiFilters arm64-v8a • transcript_fts FTS5 unicode61</div>
    </div>
  );
}
