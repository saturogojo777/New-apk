import React from 'react';
import { buildPreviewName, resolveCollision, exportPathFor, type RenameInput } from '../../features/rename/smartRename';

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
  const exportPath = exportPathFor(resolved);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-[390px] bg-[#151D28] rounded-2xl border border-[#243041] p-4 shadow-xl">
        <div className="text-[#F1F5F9] font-semibold text-sm">Smart Rename</div>
        <p className="text-[#9AA4B2] text-xs mt-1">Preview the new name before saving.</p>
        <div className="mt-3 bg-[#0A0E14] rounded-xl p-3 border border-[#243041]">
          <div className="text-[#64748B] text-[11px] uppercase">Live Preview</div>
          <div className="text-[#F1F5F9] text-sm font-mono mt-1 break-all">{resolved}</div>
          <div className="text-[#64748B] text-[11px] mt-1">{exportPath}</div>
          <div className="text-[#64748B] text-[10px] mt-1">Will save to exports/{resolved}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <div className="bg-[#0A0E14] rounded-xl p-2 border border-[#243041]"><span className="text-[#9AA4B2]">Date</span><div className="text-[#F1F5F9] font-mono">{input.dateTaken ?? '—'}</div></div>
          <div className="bg-[#0A0E14] rounded-xl p-2 border border-[#243041]"><span className="text-[#9AA4B2]">Tag</span><div className="text-[#F1F5F9]">{input.tag ?? '—'}</div></div>
          <div className="bg-[#0A0E14] rounded-xl p-2 border border-[#243041]"><span className="text-[#9AA4B2]">Duration</span><div className="text-[#F1F5F9]">{Math.round(input.durationMs / 1000)}s</div></div>
          <div className="bg-[#0A0E14] rounded-xl p-2 border border-[#243041]"><span className="text-[#9AA4B2]">Orig</span><div className="text-[#F1F5F9] truncate">{input.orig}</div></div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="touch-target flex-1 bg-[#0A0E14] text-[#F1F5F9] rounded-xl border border-[#243041] text-sm pressable min-h-[44px] whitespace-nowrap shrink-0">Cancel</button>
          <button onClick={() => onSave(resolved, exportPath)} className="touch-target flex-1 bg-[#00E0FF] text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px] whitespace-nowrap shrink-0">Save</button>
        </div>
      </div>
    </div>
  );
}
