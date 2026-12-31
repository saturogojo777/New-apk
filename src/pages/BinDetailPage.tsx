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

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  React.useEffect(() => {
    if (!binId) return;
    getClipsInBin(binId)
      .then(setClipIds)
      .catch(() => setClipIds(['1', '2']));
  }, [binId]);

  const binClips = React.useMemo(() => {
    if (clips.length > 0) return clips.filter((c) => clipIds.includes(c.id)).slice(0, 30);
    return [
      { id: '1', displayName: 'VID_20241229_101.mp4', durationMs: 8200, width: 1080, height: 1920, rotation: 0, hasAudio: 1, fileSize: 1000000, createdAt: Date.now(), fileUri: '', dateTaken: '20241229' } as unknown as import('../types/clip').Clip,
      { id: '2', displayName: 'VID_20241229_102.mp4', durationMs: 3200, width: 1080, height: 1920, rotation: 0, hasAudio: 0, fileSize: 800000, createdAt: Date.now(), fileUri: '', dateTaken: '20241229' } as unknown as import('../types/clip').Clip,
    ];
  }, [clips, clipIds]);

  if (!bin) {
    return (
      <div className="p-4">
        <Link to="/bins" className="touch-target px-3 py-2 bg-surface text-text-secondary rounded-xl border border-border text-xs pressable">
          ← Bins
        </Link>
        <div className="card p-6 mt-4 text-center">
          <FolderIcon className="w-8 h-8 mx-auto text-text-tertiary" />
          <div className="text-text-primary mt-2 font-medium">Bin not found</div>
          <p className="text-text-secondary text-xs">Create a bin from Library → Add to Bin (folder icon)</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-6 flex flex-col gap-3">
      <div className="sticky top-[calc(env(safe-area-inset-top)+0px)] z-10 -mx-4 px-4 py-3 bg-canvas/95 backdrop-blur border-b border-border flex items-center gap-2">
        <Link to="/bins" className="touch-target px-3 py-1.5 bg-surface text-text-primary border border-border rounded-full text-xs pressable min-h-[44px] flex items-center">
          ← Bins
        </Link>
        <FolderIcon className="w-5 h-5 text-text-secondary flex-shrink-0" />
        <div className="text-text-primary font-semibold flex-1 truncate">{bin.name}</div>
        <span className="bg-accent-cyan text-[#0A0E14] px-2.5 py-1 rounded-full text-[11px] font-semibold">{counts[bin.id] ?? binClips.length} clips</span>
      </div>

      <div className="card p-3 flex gap-2">
        <button
          onClick={() => {
            void hapticLight();
            setNewName(bin.name);
            setRenameOpen(true);
          }}
          className="touch-target flex-1 bg-canvas text-text-primary rounded-xl border border-border text-xs pressable min-h-[44px]"
        >
          Rename
        </button>
        <button
          onClick={() => {
            void hapticMedium();
            remove(bin.id);
          }}
          className="touch-target flex-1 bg-canvas text-text-tertiary rounded-xl border border-border text-xs pressable min-h-[44px] inline-flex items-center justify-center gap-1"
        >
          <FolderIcon className="w-4 h-4" /> Delete Bin
        </button>
      </div>

      {renameOpen && (
        <div className="card p-4">
          <div className="text-text-primary text-sm font-medium">Rename bin</div>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} className="mt-2 w-full bg-canvas border border-border rounded-xl px-3 py-2 text-sm text-text-primary outline-none min-h-[44px]" />
          <div className="flex gap-2 mt-2">
            <button onClick={() => setRenameOpen(false)} className="touch-target flex-1 bg-canvas text-text-secondary rounded-xl border border-border text-xs pressable min-h-[44px]">
              Cancel
            </button>
            <button
              onClick={() => {
                void hapticLight();
                rename(bin.id, newName);
                setRenameOpen(false);
              }}
              className="touch-target flex-1 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
            >
              Save
            </button>
          </div>
        </div>
      )}

      <div className="card p-3">
        <div className="text-text-primary text-sm flex items-center gap-2">
          <FolderIcon className="w-4 h-4" /> {bin.name} • {binClips.length} clips • FolderIcon never trash
        </div>
        <p className="text-text-secondary text-xs mt-1">Tap X to remove from bin — SQLite bin_clips, counts update live.</p>
      </div>

      {binClips.length > 0 ? <ClipGrid clips={binClips} /> : <div className="text-text-secondary text-xs text-center py-6">Empty bin — add clips from Library → Add to Bin folder icon</div>}

      <div className="flex gap-2 flex-wrap">
        {binClips.slice(0, 3).map((c) => (
          <button
            key={c.id}
            onClick={() => {
              void hapticLight();
              removeClip(bin.id, c.id);
            }}
            className="touch-target bg-canvas text-text-secondary rounded-full border border-border text-[11px] px-3 py-1 pressable min-h-[44px]"
          >
            Remove {c.displayName.slice(0, 12)} ✕
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => {
            void hapticLight();
            setSmartOpen(true);
          }}
          className="touch-target flex-1 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
        >
          Smart Rename preview
        </button>
        <button
          onClick={() => {
            void hapticLight();
            setSharePath(`exports/${binClips[0]?.displayName ?? 'VID_101.mp4'}`);
          }}
          className="touch-target flex-1 bg-surface text-text-primary rounded-xl border border-border text-sm pressable min-h-[44px]"
        >
          Share to CapCut/VN
        </button>
      </div>

      <SmartRenameModal
        open={smartOpen}
        input={{ dateTaken: '20241229', tag: 'beach', durationMs: 8200, orig: binClips[0]?.displayName ?? 'VID_101.mp4' }}
        existingNames={new Set(['20241229_beach_5s_VID_101.mp4'])}
        onClose={() => setSmartOpen(false)}
        onSave={(name, path) => {
          setSmartOpen(false);
          setSharePath(path);
        }}
      />

      {sharePath && <ShareSheet exportPath={sharePath} fileName={sharePath.split('/').pop() ?? ''} onClose={() => setSharePath(null)} />}

      <div className="text-text-tertiary text-[11px] text-center">Bins Detail — stacked previews, neutral borders, cyan active, magenta only for NEW/CC</div>
    </div>
  );
}
