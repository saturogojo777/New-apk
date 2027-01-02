import React from 'react';
import { shareTo, getExportFileUri, type ShareTarget } from '../../lib/share';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { hapticLight } from '../../lib/haptics';

type Props = {
  exportPath: string;
  fileName: string;
  onClose: () => void;
  onError?: (msg: string) => void;
};

export function ShareSheet({ exportPath, fileName, onClose, onError }: Props) {
  const [busy, setBusy] = React.useState<ShareTarget | 'system' | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);
  const [exportUri, setExportUri] = React.useState<string | null>(null);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await Filesystem.mkdir({ path: 'exports', directory: Directory.Data, recursive: true });
      } catch {}
      try {
        const u = await getExportFileUri(exportPath);
        if (alive) setExportUri(u);
      } catch {
        if (alive) setExportUri(null);
      }
    })();
    return () => { alive = false; };
  }, [exportPath]);

  async function doShare(target: ShareTarget) {
    void hapticLight();
    setBusy(target);
    setToast(null);
    try {
      // ACTION_SEND via FileProvider content:// with FLAG_GRANT_READ_URI_PERMISSION handled in share.ts
      await shareTo(target, exportPath);
      setToast(`Shared to ${target === 'capcut' ? 'CapCut' : 'VN'}`);
    } catch (e: any) {
      const msg = e?.message || String(e) || 'Share failed';
      const friendly = msg.toLowerCase().includes('not installed') ? msg : `Share failed: ${msg}`;
      setToast(friendly);
      onError?.(friendly);
    } finally {
      setBusy(null);
    }
  }

  async function doSystemShare() {
    void hapticLight();
    setBusy('system');
    setToast(null);
    try {
      // ACTION_SEND system chooser — content:// via FileProvider
      const uri = exportUri ?? (await getExportFileUri(exportPath));
      // Prefer native Share if available, fallback to shareTo web
      try {
        const capAny = (await import('@capacitor/core')).Capacitor as any;
        const Share = capAny.Plugins?.Share;
        if (Share?.share) {
          await Share.share({ title: fileName, url: uri, dialogTitle: 'Share video' });
          setToast('Shared via System');
        } else {
          setToast(`Ready to share: ${fileName}`);
        }
      } catch {
        setToast(`Ready to share: ${fileName}`);
      }
    } catch (e: any) {
      setToast(`System share failed: ${e?.message || String(e)}`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-[390px] bg-[#151D28] rounded-2xl border border-[#243041] p-4 shadow-xl">
        <div className="text-[#F1F5F9] font-semibold text-sm">Share to editor</div>
        <div className="text-[#9AA4B2] text-xs mt-1 truncate font-mono">{fileName}</div>
        {exportUri && (
          <div className="text-[#64748B] text-[10px] mt-1 break-all font-mono line-clamp-2">{exportUri.startsWith('content://') ? exportUri : `Data/${exportPath}`}</div>
        )}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <button
            onClick={() => doShare('capcut')}
            disabled={!!busy}
            className="touch-target h-11 rounded-xl bg-[#00E0FF] text-[#0A0E14] text-sm font-semibold pressable inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-[44px] whitespace-nowrap shrink-0"
          >
            {busy === 'capcut' ? 'Opening…' : 'CapCut'}
          </button>
          <button
            onClick={() => doShare('vn')}
            disabled={!!busy}
            className="touch-target h-11 rounded-xl bg-[#151D28] text-[#F1F5F9] border border-[#243041] text-sm font-semibold pressable inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-[44px] whitespace-nowrap shrink-0"
          >
            {busy === 'vn' ? 'Opening…' : 'VN'}
          </button>
          <button
            onClick={doSystemShare}
            disabled={!!busy}
            className="touch-target h-11 rounded-xl bg-[#0A0E14] text-[#F1F5F9] border border-[#243041] text-sm font-semibold pressable inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-[44px] whitespace-nowrap shrink-0"
          >
            {busy === 'system' ? 'Opening…' : 'System'}
          </button>
        </div>
        <div className="text-[10px] text-[#64748B] mt-2 text-center">ACTION_SEND • content:// via FileProvider • FLAG_GRANT_READ_URI_PERMISSION</div>
        {toast && <div className="mt-3 p-2.5 rounded-xl bg-[#0A0E14] border border-[#243041] text-[#F1F5F9] text-xs text-center">{toast}</div>}
        <button onClick={onClose} className="touch-target w-full mt-3 h-11 rounded-xl bg-[#0A0E14] text-[#F1F5F9] border border-[#243041] text-sm pressable min-h-[44px] whitespace-nowrap shrink-0">
          Close
        </button>
      </div>
    </div>
  );
}
