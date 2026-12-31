import React from 'react';
import { Link } from 'react-router-dom';
import { FolderIcon, AddToBinButton } from '../components/bins/AddToBinButton';
import { useBinsStore } from '../stores/binsStore';
import { SmartRenameModal } from '../components/rename/SmartRenameModal';
import { hapticLight, hapticMedium } from '../lib/haptics';
import { useClipsStore } from '../stores/clipsStore';

function BinCard({ bin, count, thumbUris, onRename, onDelete }: { bin: { id: string; name: string; createdAt: number }; count: number; thumbUris: string[]; onRename: () => void; onDelete: () => void }) {
  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden flex flex-col">
      {/* Stacked thumbnail preview strip — shows if clips exist */}
      {thumbUris.length > 0 ? (
        <div className="h-24 bg-canvas relative overflow-hidden flex">
          {thumbUris.slice(0, 3).map((_, i) => (
            <div key={i} className="flex-1 border-r border-border last:border-r-0 shimmer relative">
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          ))}
          <div className="absolute bottom-1 right-1 bg-black/60 backdrop-blur text-white text-[10px] font-mono px-1.5 py-0.5 rounded-full border border-white/10">{count} clips</div>
        </div>
      ) : (
        <div className="h-14 bg-canvas flex items-center justify-center border-b border-border">
          <FolderIcon className="w-6 h-6 text-text-tertiary" />
        </div>
      )}
      <div className="p-3 flex-1 flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <FolderIcon className="w-4 h-4 text-text-secondary mt-0.5 flex-shrink-0" />
          <Link to={`/bins/${bin.id}`} className="text-text-primary text-sm font-medium flex-1 truncate hover:underline leading-tight break-words">
            {bin.name}
          </Link>
          <span className="bg-canvas text-text-secondary px-2 py-0.5 rounded-full text-[11px] border border-border flex-shrink-0 font-mono">{count}</span>
        </div>
        <p className="text-text-tertiary text-[11px]">{new Date(bin.createdAt).toLocaleDateString()} • SQLite</p>
        <div className="flex gap-1.5 mt-1">
          <Link to={`/bins/${bin.id}`} className="touch-target flex-1 bg-canvas text-text-primary rounded-xl border border-border text-xs flex items-center justify-center pressable min-h-[44px]">
            Open
          </Link>
          <button onClick={onRename} className="touch-target flex-1 bg-canvas text-text-secondary rounded-xl border border-border text-xs pressable min-h-[44px]">
            Rename
          </button>
          <button
            onClick={() => {
              void hapticMedium();
              onDelete();
            }}
            className="touch-target w-10 h-10 bg-canvas text-text-tertiary rounded-xl border border-border flex items-center justify-center pressable"
            aria-label="Delete bin"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

export function BinsPage() {
  const { bins, counts, create, rename, remove, refresh } = useBinsStore();
  const { clips } = useClipsStore();
  const [newName, setNewName] = React.useState('');
  const [editing, setEditing] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState('');
  const [smartOpen, setSmartOpen] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleCreate() {
    void hapticLight();
    const name = newName.trim() || `Bin ${bins.length + 1}`;
    await create(name);
    setNewName('');
  }

  function handleRefresh() {
    setRefreshing(true);
    void hapticLight();
    refresh().finally(() => setRefreshing(false));
  }

  return (
    <div className="px-4 pb-6 flex flex-col gap-4">
      <div className="sticky top-[calc(env(safe-area-inset-top)+0px)] z-10 -mx-4 px-4 py-3 bg-canvas/95 backdrop-blur border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-text-primary font-semibold flex items-center gap-2">
              <FolderIcon className="w-5 h-5" /> Project Bins
            </div>
            <p className="text-text-secondary text-xs mt-0.5">2-col studio • FolderIcon never trash • neutral borders</p>
          </div>
          <button onClick={handleRefresh} className="touch-target px-3 py-1.5 bg-surface border border-border text-text-secondary rounded-full text-xs pressable">
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New bin name"
            className="flex-1 bg-surface border border-border rounded-xl px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary outline-none min-h-[44px]"
          />
          <button onClick={handleCreate} className="touch-target px-4 py-2 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable inline-flex items-center gap-2 min-h-[44px]">
            <FolderIcon className="w-4 h-4" /> New Bin
          </button>
        </div>
      </div>

      {/* 2-col project bin cards */}
      {bins.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {bins.map((bin) => (
            <BinCard
              key={bin.id}
              bin={bin}
              count={counts[bin.id] ?? 0}
              thumbUris={clips.filter((c) => counts[bin.id]).slice(0, 3).map((c) => c.fileUri)}
              onRename={() => {
                setEditing(bin.id);
                setEditName(bin.name);
              }}
              onDelete={() => remove(bin.id)}
            />
          ))}
        </div>
      ) : (
        <div className="card p-5 text-center">
          <FolderIcon className="w-8 h-8 mx-auto text-text-tertiary" />
          <div className="text-text-primary font-medium mt-2">No bins yet</div>
          <p className="text-text-secondary text-xs mt-1">Create a bin to organize clips. Counts update live via SQLite.</p>
          <div className="mt-3 flex gap-2 justify-center">
            <AddToBinButton count={3} />
            <Link to="/bins/demo" className="touch-target px-3 py-2 bg-canvas text-text-primary rounded-xl border border-border text-xs pressable">
              Open demo bin →
            </Link>
          </div>
        </div>
      )}

      {/* Inline rename sheet */}
      {editing && (
        <div className="card p-4">
          <div className="text-text-primary text-sm font-medium">Rename bin</div>
          <input value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-2 w-full bg-canvas border border-border rounded-xl px-3 py-2 text-sm text-text-primary outline-none min-h-[44px]" autoFocus />
          <div className="flex gap-2 mt-2">
            <button onClick={() => setEditing(null)} className="touch-target flex-1 bg-canvas text-text-secondary rounded-xl border border-border text-xs pressable min-h-[44px]">
              Cancel
            </button>
            <button
              onClick={() => {
                void hapticLight();
                rename(editing, editName);
                setEditing(null);
              }}
              className="touch-target flex-1 bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
            >
              Save
            </button>
          </div>
        </div>
      )}

      <div className="card p-4">
        <div className="text-text-primary text-sm font-medium">Smart Rename • exports/</div>
        <p className="text-text-secondary text-xs mt-1">Pattern {`{date}_{tag}_{duration}_{orig}`} collision-safe _2,_3 live preview</p>
        <button
          onClick={() => {
            void hapticLight();
            setSmartOpen(true);
          }}
          className="touch-target mt-2 w-full bg-accent-cyan text-[#0A0E14] rounded-xl text-sm font-semibold pressable min-h-[44px]"
        >
          Preview Smart Rename →
        </button>
      </div>

      <SmartRenameModal
        open={smartOpen}
        input={{ dateTaken: '20241229', tag: 'beach', durationMs: 8200, orig: 'VID_20241229_101.mp4' }}
        existingNames={new Set(['20241229_beach_15s_VID_20241229_101.mp4'])}
        onClose={() => setSmartOpen(false)}
        onSave={() => setSmartOpen(false)}
      />

      <div className="text-text-tertiary text-[11px] text-center">Bins 10 & 11 • FolderIcon never trash • subtle borders • 44dp+ • Haptic medium on delete</div>
    </div>
  );
}
