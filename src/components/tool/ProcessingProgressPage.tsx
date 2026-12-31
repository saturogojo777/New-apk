import React from 'react';
import { Link } from 'react-router-dom';
import { hapticMedium } from '../../lib/haptics';

type Step = { label: string; done: boolean; active: boolean };

type Props = {
  title?: string;
  steps: Step[]; // 4 steps
  percent: number; // 0-100
  eta?: string; // e.g., "1:42" — show only after >=2 steps completed
  completedSteps: number;
  keepAwake?: boolean;
  onCancel: () => void;
};

export function ProcessingProgressPage({ title = 'Processing 3/12', steps, percent, eta, completedSteps, keepAwake, onCancel }: Props) {
  const showEta = completedSteps >= 2 && !!eta;
  const activeLabel = steps.find((s) => s.active)?.label ?? 'Merging…';
  const isNative = typeof window !== 'undefined' && (window as unknown as { Capacitor?: { isNativePlatform: () => boolean } })?.Capacitor?.isNativePlatform?.();

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <div className="safe-scrim flex items-center justify-between px-4 py-3">
        <div className="text-text-primary font-semibold text-sm">{title}</div>
        <button
          onClick={() => {
            void hapticMedium();
            onCancel();
          }}
          className="touch-target px-4 py-1.5 rounded-full bg-danger text-white text-xs font-semibold pressable min-h-[44px]"
        >
          Cancel
        </button>
      </div>

      <div className="flex-1 px-4 pb-6 flex flex-col gap-4">
        {/* Stepper — cyan active node */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <React.Fragment key={s.label}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                      s.done ? 'bg-accent-cyan text-[#0A0E14]' : s.active ? 'bg-accent-cyan text-[#0A0E14] ring-2 ring-accent-cyan/30' : 'bg-canvas text-text-tertiary border border-border'
                    }`}
                  >
                    {s.done ? '✓' : i + 1}
                  </div>
                  <span className={`text-[10px] text-center leading-tight ${s.active ? 'text-accent-cyan font-medium' : s.done ? 'text-text-primary' : 'text-text-secondary'}`}>{s.label}</span>
                </div>
                {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-1.5 rounded-full ${s.done ? 'bg-accent-cyan' : 'bg-border'}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Percent + ETA — clean, no dev-note literal */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-text-primary font-semibold font-mono text-sm">{percent}%</span>
            {showEta ? (
              <span className="text-text-primary text-xs font-mono bg-canvas border border-border px-2 py-1 rounded-full">ETA: {eta}</span>
            ) : (
              <span className="text-text-tertiary text-xs">ETA after 2 steps</span>
            )}
          </div>
          <div className="h-1.5 bg-canvas rounded-full mt-3 overflow-hidden">
            <div className="h-1.5 bg-accent-cyan rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
          </div>
          <div className="text-text-secondary text-[11px] mt-2">{activeLabel} • sub-stage visible</div>
        </div>

        {keepAwake && (
          <div className="flex items-center gap-2 bg-surface border border-border rounded-full px-3 py-2 self-start">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-text-secondary text-xs font-medium">Keep awake: ON</span>
            <span className="text-text-tertiary text-[11px]">• foreground notification</span>
          </div>
        )}

        <div className="card p-4">
          <div className="text-text-secondary text-xs">Sub-stage: Extract PCM 16kHz mono → STT</div>
          <div className="text-text-primary text-sm mt-1 font-medium">Decoding 12/45 • 1–2 workers • 4-thread</div>
          <div className="text-text-tertiary text-[11px] mt-1">
            {isNative ? 'Native MediaCodec • sherpa-onnx AAR' : 'Mock in web • native on device'} • Cancel kills worker + deletes temp PCM in cache/pcm/
          </div>
        </div>

        <div className="mt-auto flex gap-2">
          <Link to="/" className="touch-target flex-1 bg-surface text-text-primary rounded-xl text-sm font-medium flex items-center justify-center border border-border pressable min-h-[44px]">
            Background
          </Link>
          <button
            onClick={() => {
              void hapticMedium();
              onCancel();
            }}
            className="touch-target flex-1 bg-danger text-white rounded-xl text-sm font-semibold pressable min-h-[44px]"
          >
            Cancel
          </button>
        </div>

        <div className="text-text-tertiary text-[11px] text-center">PCM zero GPL MediaExtractor → MediaCodec • whisper.worker 1–2 • power-save pauses &lt;20%</div>
      </div>
    </div>
  );
}
