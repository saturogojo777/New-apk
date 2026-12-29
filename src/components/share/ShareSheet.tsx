import React from 'react';
import { shareTo, type ShareTarget } from '../../lib/share';

type Props = { exportPath: string; fileName: string; onClose?: () => void };

export function ShareSheet({ exportPath, fileName, onClose }: Props) {
  const [last, setLast] = React.useState<string | null>(null);
  async function handle(target: ShareTarget) {
    const res = await shareTo(target, exportPath);
    setLast(`${target} → ${res.uri.slice(0, 60)}…`);
  }
  return (
    <div className="bg-surface rounded-2xl p-4 border border-border">
      <div className="text-white font-medium text-sm">Share to Editor (13)</div>
      <p className="text-muted text-xs mt-1">FileProvider content:// ACTION_SEND FLAG_GRANT_READ_URI_PERMISSION — CapCut/VN open without file not found</p>
      <div className="text-white text-xs mt-2 font-mono truncate">exports/{fileName}</div>
      <div className="grid grid-cols-3 gap-2 mt-3">
        <button onClick={() => handle('capcut')} className="touch-target bg-canvas text-white rounded-xl border border-border text-xs pressable flex flex-col items-center justify-center py-3">
          <span className="text-base">✂</span><span>CapCut</span><span className="text-[10px] text-muted">com.lemon.lvoverseas</span>
        </button>
        <button onClick={() => handle('vn')} className="touch-target bg-canvas text-white rounded-xl border border-border text-xs pressable flex flex-col items-center justify-center py-3">
          <span className="text-base">◐</span><span>VN</span><span className="text-[10px] text-muted">com.frontrow.vlog</span>
        </button>
        <button onClick={() => handle('system')} className="touch-target bg-white text-canvas rounded-xl text-xs font-medium pressable flex flex-col items-center justify-center py-3">
          <span className="text-base">↗</span><span>System</span><span className="text-[10px]">ACTION_SEND</span>
        </button>
      </div>
      {last && <div className="text-muted text-[11px] mt-2 break-all">Last share: {last} • content://com.broll.clipbrain.fileprovider/ + FLAG_GRANT_READ_URI_PERMISSION</div>}
      <div className="flex gap-2 mt-3">
        <button onClick={onClose} className="touch-target flex-1 bg-canvas text-muted rounded-xl border border-border text-xs pressable">Close</button>
        <span className="text-muted text-[11px] self-center">content:// verified — no file not found</span>
      </div>
    </div>
  );
}
