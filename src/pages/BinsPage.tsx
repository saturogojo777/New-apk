import React from 'react';
import { Link } from 'react-router-dom';
import { FolderIcon } from '../components/bins/AddToBinButton';
import { useBinsStore } from '../stores/binsStore';
import { hapticLight, hapticMedium } from '../lib/haptics';
import { getClipsInBin } from '../lib/bins';

function BinCard({ bin, count, thumbUris, onRename, onDelete }: { bin: { id: string; name: string; createdAt: number }; count: number; thumbUris: string[]; onRename: () => void; onDelete: () => void }) {
  return (
    <div className="bg-[#151D28] rounded-2xl border border-[#243041] overflow-hidden flex flex-col">
      {thumbUris.length > 0 ? (
        <div className="h-24 bg-[#0A0E14] relative overflow-hidden flex">
          {thumbUris.slice(0, 3).map((_, i) => (
            <div key={i} className="flex-1 border-r border-[#243041] last:border-r-0 shimmer relative">
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          ))}
          <div className="absolute bottom-1 right-1 bg-black/60 backdrop-blur text-white text-[10px] font-mono px-1.5 py-0.5 rounded-full border border-white/10">{count} clips</div>
        </div>
      ) : (
        <div className="h-14 bg-[#0A0E14] flex items-center justify-center border-b border-[#243041]">
          <FolderIcon className="w-6 h-6 text-[#9AA4B2]" />
        </div>
      )}
      <div className="p-3 flex-1 flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <FolderIcon className="w-4 h-4 text-[#9AA4B2] mt-0.5 flex-shrink-0" />
          <Link to={`/bins/${bin.id}`} className="text-[#F1F5F9] text-sm font-medium flex-1 truncate hover:underline leading-tight">
            {bin.name}
          </Link>
          <span className="bg-[#0A0E14] text-[#9AA4B2] px-2 py-0.5 rounded-full text-[11px] border border-[#243041] flex-shrink-0 font-mono">{count}</span>
        </div>
        <div className="flex gap-1.5 mt-1">
          <Link to={`/bins/${bin.id}`} className="touch-target flex-1 bg-[#0A0E14] text-[#F1F5F9] rounded-xl border border-[#243041] text-xs flex items-center justify-center pressable min-h-[44px]">
            Open
          </Link>
          <button onClick={onRename} className="touch-target flex-1 bg-[#0A0E14] text-[#9AA4B2] rounded-xl border border-[#243041] text-xs pressable min-h-[44px]">
            Rename
          </button>
          <button
            onClick={() => {
              void hapticMedium();
              onDelete();
            }}
            className="touch-target w-10 h-10 bg-[#0A0E14] text-[#9AA4B2] rounded-xl border border-[#243041] flex items-center justify-center pressable"
            aria-label="Delete bin"
          >
            <FolderIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BinsPage() {
  const { bins, counts, create, rename, remove, refresh } = useBinsStore();
  const [newName, setNewName] = React.useState('');
  const [editing, setEditing] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState('');
  const [binPreviews, setBinPreviews] = React.useState<Record<string, string[]>>({});

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // Load real thumbnail previews per bin from bin_clips → clips
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const map: Record<string, string[]> = {};
      for (const bin of bins) {
        try {
          const ids = await getClipsInBin(bin.id);
          map[bin.id] = ids.slice(0, 3);
        } catch {
          map[bin.id] = [];
        }
      }
      if (!cancelled) setBinPreviews(map);
    })();
    return () => { cancelled = true; };
  }, [bins, counts]);

  async function handleCreate() {
    void hapticLight();
    const name = newName.trim() || `Bin ${bins.length + 1}`;
    await create(name);
    setNewName('');
  }

  return (
    <div className="flex flex-col pb-24">
      {/* Header — 100% opaque #0A0E14, no backdrop-blur */}
      <div className="sticky top-0 z-20 bg-[#0A0E14] border-b border-[#243041]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex items-center gap-2 px-4 py-3">
          <FolderIcon className="w-5 h-5 text-[#F1F5F9]" />
          <span className="text-[#F1F5F9] font-semibold">Project Bins</span>
          <span className="ml-auto text-[#9AA4B2] text-xs">{bins.length} bins</span>
        </div>
        <div className="flex gap-2 px-4 pb-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New bin name"
            className="flex-1 bg-[#151D28] border border-[#243041] rounded-xl px-3 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] outline-none min-h-[44px]"
          />
          <button onClick={handleCreate} className="touch-target min-h-[44px] rounded-xl bg-[#00E0FF] text-[#0A0E14] text-sm font-semibold pressable whitespace-nowrap shrink-0 h-11 px-4 inline-flex items-center gap-2">
            <FolderIcon className="w-4 h-4" /> New Bin
          </button>
        </div>
      </div>

      <div className="px-4 pt-4">
        {bins.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {bins.map((bin) => (
              <BinCard
                key={bin.id}
                bin={bin}
                count={counts[bin.id] ?? 0}
                thumbUris={binPreviews[bin.id] ?? []}
                onRename={() => {
                  setEditing(bin.id);
                  setEditName(bin.name);
                }}
                onDelete={() => remove(bin.id)}
              />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[#151D28] border border-[#243041] text-center">
            <FolderIcon className="w-8 h-8 mx-auto text-[#9AA4B2]" />
            <div className="text-[#F1F5F9] font-medium mt-3">No bins yet</div>
            <p className="text-[#9AA4B2] text-xs mt-1">Create a bin to organize your clips.</p>
          </div>
        )}

        {editing && (
          <div className="mt-4 p-4 rounded-2xl bg-[#151D28] border border-[#243041]">
            <div className="text-[#F1F5F9] text-sm font-medium">Rename bin</div>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-2 w-full bg-[#0A0E14] border border-[#243041] rounded-xl px-3 py-2 text-sm text-[#F1F5F9] outline-none min-h-[44px]" autoFocus />
            <div className="flex gap-2 mt-3">
              <button onClick={() => setEditing(null)} className="touch-target flex-1 bg-[#0A0E14] text-[#9AA4B2] rounded-xl border border-[#243041] text-xs pressable min-h-[44px] whitespace-nowrap shrink-0">
                Cancel
              </button>
              <button
                onClick={() => {
                  void hapticLight();
                  rename(editing, editName);
                  setEditing(null);
                }}
                className="touch-target flex-1 bg-[#00E0FF] text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px] whitespace-nowrap shrink-0"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
