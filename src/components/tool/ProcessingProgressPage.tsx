import React from 'react';
import { Link } from 'react-router-dom';

type Step = { label: string; done: boolean; active: boolean };

type Props = {
  title?: string;
  steps: Step[]; // 4 steps
  percent: number; // 0-100
  eta?: string; // e.g., "1:42" — show only after >=2 steps completed per spec
  completedSteps: number;
  keepAwake?: boolean;
  onCancel: () => void;
};

export function ProcessingProgressPage({ title = 'Processing 3/12', steps, percent, eta, completedSteps, keepAwake, onCancel }: Props) {
  const showEta = completedSteps >= 2 && eta;

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <div className="safe-scrim flex items-center justify-between px-4 py-2">
        <div className="text-white font-semibold text-sm">{title}</div>
        <button onClick={onCancel} className="touch-target px-3 py-1 rounded-full bg-red-500 text-white text-xs font-medium pressable">
          Cancel
        </button>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-4">
        {/* Stepper */}
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <React.Fragment key={s.label}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                      s.done ? 'bg-white text-canvas' : s.active ? 'bg-white/20 text-white border border-white' : 'bg-canvas text-muted border border-border'
                    }`}
                  >
                    {s.done ? '✓' : i + 1}
                  </div>
                  <span className={`text-[10px] text-center leading-tight ${s.active ? 'text-white' : 'text-muted'}`}>{s.label}</span>
                </div>
                {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${s.done ? 'bg-white' : 'bg-border'}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Percent + ETA — sub-stage progress */}
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <span className="text-white font-semibold">{percent}%</span>
            {showEta && <span className="text-muted text-xs">ETA: {eta}</span>}
          </div>
          <div className="h-2 bg-canvas rounded-full mt-2 overflow-hidden">
            <div className="h-2 bg-white rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
          </div>
          <div className="text-muted text-[11px] mt-2">{steps.find((s) => s.active)?.label ?? 'Merging…'} • sub-stage visible</div>
        </div>

        {keepAwake && (
          <div className="flex items-center gap-2 bg-surface border border-border rounded-full px-3 py-2 self-start">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-muted text-xs">Keep awake: ON • foreground notification</span>
          </div>
        )}

        {/* Detail — PR4 sub-stage progress */}
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="text-muted text-xs">Sub-stage: Extract PCM 16kHz mono → STT</div>
          <div className="text-white text-sm mt-1">Decoding 12/45 — chai • whisper 1–2 workers CPU 4-thread</div>
          <div className="text-muted text-[11px] mt-1">Foreground notification active • Cancel kills worker + deletes temp PCM in cache/pcm/</div>
        </div>

        <div className="mt-auto flex gap-2">
          <Link to="/" className="touch-target flex-1 bg-surface text-white rounded-xl text-sm flex items-center justify-center border border-border pressable">
            Background
          </Link>
          <button onClick={onCancel} className="touch-target flex-1 bg-red-500 text-white rounded-xl text-sm font-medium pressable">
            Cancel
          </button>
        </div>

        <div className="text-muted text-[11px] text-center">Power-save auto-pauses at &lt;20% • PCM zero GPL MediaExtractor→MediaCodec • whisper.worker 1–2</div>
      </div>
    </div>
  );
}
