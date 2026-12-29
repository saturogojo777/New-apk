import React from 'react';
import { buildPreviewName, resolveCollision, exportPathFor, RENAME_PATTERN, type RenameInput } from '../../features/rename/smartRename';

type Props = {
  open: boolean;
  input: RenameInput;
  existingNames?: Set<string>;
  onClose: () => void;
  onSave: (finalName: string, exportPath: string) => void;
};

export function SmartRenameModal({ open, input, existingNames, onClose, onSave }: Props) {
  const preview = React.useMemo(() => buildPreviewName(input), [input]);
  const resolved = React.useMemo(() => resolveCollision(preview, existingNames ?? new Set()), [preview, existingNames]);
  const needsSuffix = resolved !== preview;
  const exportPath = exportPathFor(resolved);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-[390px] bg-surface rounded-2xl border border-border p-4 shadow-xl">
        <div className="text-white font-semibold text-sm">Smart Rename (12)</div>
        <p className="text-muted text-xs mt-1">Pattern <span className="text-white font-mono">{RENAME_PATTERN}</span> • collision-safe _2,_3 • live preview before saving to exports/</p>
        <div className="mt-3 bg-canvas rounded-xl p-3 border border-border">
          <div className="text-muted text-[11px] uppercase">Live Preview</div>
          <div className="text-white text-sm font-mono mt-1 break-all">{resolved}</div>
          {needsSuffix && <div className="text-muted text-[11px] mt-1">Collision resolved: {preview} → {resolved}</div>}
          <div className="text-muted text-[11px] mt-1">Export: {exportPath}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <div className="bg-canvas rounded-xl p-2 border border-border"><span className="text-muted">Date</span><div className="text-white font-mono">{input.dateTaken ?? 'nodate'}</div></div>
          <div className="bg-canvas rounded-xl p-2 border border-border"><span className="text-muted">Tag</span><div className="text-white">{input.tag ?? 'notag'}</div></div>
          <div className="bg-canvas rounded-xl p-2 border border-border"><span className="text-muted">Duration</span><div className="text-white">{input.durationMs}ms</div></div>
          <div className="bg-canvas rounded-xl p-2 border border-border"><span className="text-muted">Orig</span><div className="text-white truncate">{input.orig}</div></div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="touch-target flex-1 bg-canvas text-white rounded-xl border border-border text-sm pressable">Cancel</button>
          <button onClick={() => onSave(resolved, exportPath)} className="touch-target flex-1 bg-white text-canvas rounded-xl text-sm font-medium pressable">Save to exports/</button>
        </div>
        <div className="text-muted text-[11px] mt-2 text-center">Collision-safe _2,_3 • exports/ via Filesystem Directory.Data</div>
      </div>
    </div>
  );
}
