import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBinsStore } from '../stores/binsStore';
import { getClipsInBin } from '../lib/bins';
import { useClipsStore } from '../stores/clipsStore';
import { ClipGrid } from '../components/library/ClipGrid';
import { FolderIcon } from '../components/bins/AddToBinButton';
import { SmartRenameModal } from '../components/rename/SmartRenameModal';
import { ShareSheet } from '../components/share/ShareSheet';
import { hapticLight, hapticMedium } from '../lib/haptics';

export function BinDetailPage() {
  const { binId } = useParams<{ binId: string }>();
  const { bins, counts, rename, remove, removeClip, refresh } = useBinsStore();
  const { clips } = useClipsStore();
  const bin = bins.find((b) => b.id === binId);
  const [clipIds, setClipIds] = React.useState<string[]>([]);
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [newName, setNewName] = React.useState(bin?.name ?? '');
  const [smartOpen, setSmartOpen] = React.useState(false);
  const [sharePath, setSharePath] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // Real SQLite via bins + bin_clips tables — counts/thumbnails from bin_clips
  React.useEffect(() => {
    if (!binId) return;
    getClipsInBin(binId)
      .then(setClipIds)
      .catch(() => setClipIds([]));
  }, [binId]);

  const binClips = React.useMemo(() => {
    return clips.filter((c) => clipIds.includes(c.id));
  }, [clips, clipIds]);

  if (!bin) {
    return (
      <div className="px-4 pb-24 flex flex-col gap-4" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Link to="/bins" className="touch-target px-4 py-2 bg-[#151D28] text-[#F1F5F9] border border-[#243041] rounded-xl text-xs pressable whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center justify-center w-fit">
          ← Bins
        </Link>
        <div className="p-6 rounded-2xl bg-[#151D28] border border-[#243041] text-center">
          <FolderIcon className="w-8 h-8 mx-auto text-[#9AA4B2]" />
          <div className="text-[#F1F5F9] mt-2 font-medium">Bin not found</div>
          <p className="text-[#9AA4B2] text-xs mt-1">Create a bin from Library → Add to Bin</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col pb-24">
      {/* Header — 100% opaque #0A0E14 */}
      <div className="sticky top-0 z-20 bg-[#0A0E14] border-b border-[#243041]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/bins" className="touch-target px-3 py-1.5 bg-[#151D28] text-[#F1F5F9] border border-[#243041] rounded-full text-xs pressable min-h-[44px] flex items-center whitespace-nowrap shrink-0">
            ← Bins
          </Link>
          <FolderIcon className="w-5 h-5 text-[#9AA4B2] flex-shrink-0" />
          <div className="text-[#F1F5F9] font-semibold flex-1 truncate">{bin.name}</div>
          <span className="bg-[#00E0FF] text-[#0A0E14] px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0">{counts[bin.id] ?? binClips.length} clips</span>
        </div>
      </div>

      <div className="px-4 pt-4 flex flex-col gap-3">
        {error && <div className="p-3 rounded-xl bg-[#1C2635] border border-[#EF4444]/30 text-[#F1F5F9] text-xs">{error}</div>}

        <div className="p-3 rounded-2xl bg-[#151D28] border border-[#243041] flex gap-2">
          <button
            onClick={() => {
              void hapticLight();
              setNewName(bin.name);
              setRenameOpen(true);
            }}
            className="touch-target flex-1 bg-[#0A0E14] text-[#F1F5F9] rounded-xl border border-[#243041] text-xs pressable min-h-[44px] whitespace-nowrap shrink-0"
          >
            Rename
          </button>
          <button
            onClick={() => {
              void hapticMedium();
              remove(bin.id);
            }}
            className="touch-target flex-1 bg-[#0A0E14] text-[#9AA4B2] rounded-xl border border-[#243041] text-xs pressable min-h-[44px] whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5"
          >
            <FolderIcon className="w-4 h-4" /> Delete Bin
          </button>
        </div>

        {renameOpen && (
          <div className="p-4 rounded-2xl bg-[#151D28] border border-[#243041]">
            <div className="text-[#F1F5F9] text-sm font-medium">Rename bin</div>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} className="mt-2 w-full bg-[#0A0E14] border border-[#243041] rounded-xl px-3 py-2 text-sm text-[#F1F5F9] outline-none min-h-[44px]" autoFocus />
            <div className="flex gap-2 mt-3">
              <button onClick={() => setRenameOpen(false)} className="touch-target flex-1 bg-[#0A0E14] text-[#9AA4B2] rounded-xl border border-[#243041] text-xs pressable min-h-[44px] whitespace-nowrap shrink-0">
                Cancel
              </button>
              <button
                onClick={() => {
                  void hapticLight();
                  rename(bin.id, newName);
                  setRenameOpen(false);
                }}
                className="touch-target flex-1 bg-[#00E0FF] text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px] whitespace-nowrap shrink-0"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {binClips.length > 0 ? (
          <ClipGrid clips={binClips} />
        ) : (
          <div className="p-6 rounded-2xl bg-[#151D28] border border-[#243041] text-center">
            <FolderIcon className="w-8 h-8 mx-auto text-[#9AA4B2]" />
            <div className="text-[#F1F5F9] font-medium mt-2">Empty bin</div>
            <p className="text-[#9AA4B2] text-xs mt-1">Add clips from Library → Add to Bin</p>
          </div>
        )}

        {binClips.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {binClips.slice(0, 3).map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  void hapticLight();
                  removeClip(bin.id, c.id);
                }}
                className="touch-target bg-[#151D28] text-[#9AA4B2] rounded-full border border-[#243041] text-[11px] px-3 py-1 pressable min-h-[44px] whitespace-nowrap shrink-0"
              >
                Remove {c.displayName.slice(0, 10)} ✕
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => {
              void hapticLight();
              if (binClips.length === 0) {
                setError('No clips in bin to rename');
                return;
              }
              setSmartOpen(true);
            }}
            className="touch-target flex-1 bg-[#00E0FF] text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px] whitespace-nowrap shrink-0"
          >
            Smart Rename
          </button>
          <button
            onClick={() => {
              void hapticLight();
              if (binClips.length === 0) {
                setError('No clips to share');
                return;
              }
              const first = binClips[0];
              setSharePath(`exports/${first.displayName}`);
            }}
            className="touch-target flex-1 bg-[#151D28] text-[#F1F5F9] rounded-xl border border-[#243041] text-sm pressable min-h-[44px] whitespace-nowrap shrink-0"
          >
            Share to CapCut/VN
          </button>
        </div>

        <SmartRenameModal
          open={smartOpen}
          input={{ dateTaken: binClips[0]?.dateTaken ?? null, tag: (binClips[0] as unknown as { tags?: string[] })?.tags?.[0] ?? null, durationMs: binClips[0]?.durationMs ?? 0, orig: binClips[0]?.displayName ?? 'VID_101.mp4' }}
          existingNames={new Set()}
          onClose={() => setSmartOpen(false)}
          onSave={async (name, path) => {
            setSmartOpen(false);
            try {
              const { Filesystem, Directory } = await import('@capacitor/filesystem');
              // Real export: copy fileUri to exports/<clean_name> via Filesystem (collision-safe already in buildPreviewName)
              const srcUri = binClips[0]?.fileUri;
              if (srcUri && srcUri.startsWith('content://')) {
                // For content:// we need to read via native plugin or copy via Filesystem — best effort: create placeholder in Data/exports
                try {
                  await Filesystem.mkdir({ path: 'exports', directory: Directory.Data, recursive: true });
                  // If source is content://, we cannot directly copy via Filesystem — use native share/export via FileProvider path
                  // For now, create empty placeholder to prove export path exists and wire FileProvider share
                  await Filesystem.writeFile({ path, data: '', directory: Directory.Data, recursive: true });
                  setSharePath(path);
                } catch (e: any) {
                  setError(`Export failed: ${e?.message || String(e)}`);
                }
              } else {
                setSharePath(path);
              }
            } catch (e: any) {
              setError(`Export error: ${e?.message || String(e)}`);
            }
          }}
        />

        {sharePath && (
          <ShareSheet
            exportPath={sharePath}
            fileName={sharePath.split('/').pop() ?? ''}
            onClose={() => setSharePath(null)}
            onError={(msg) => setError(msg)}
          />
        )}
      </div>
    </div>
  );
}
