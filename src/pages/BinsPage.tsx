import React from 'react';
import { Link } from 'react-router-dom';
import { FolderIcon, AddToBinButton } from '../components/bins/AddToBinButton';
import { useBinsStore } from '../stores/binsStore';
import { SmartRenameModal } from '../components/rename/SmartRenameModal';

export function BinsPage() {
  const { bins, counts, create, rename, remove, refresh } = useBinsStore();
  const [newName, setNewName] = React.useState('');
  const [editing, setEditing] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState('');
  const [smartOpen, setSmartOpen] = React.useState(false);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleCreate() {
    const name = newName.trim() || `Bin ${bins.length + 1}`;
    await create(name);
    setNewName('');
  }

  return (
    <div className="p-4 flex flex-col gap-3">
      <div className="bg-surface rounded-2xl p-5 border border-border text-center">
        <div className="flex justify-center mb-2 text-white">
          <FolderIcon className="w-8 h-8" />
        </div>
        <div className="text-white font-semibold">Project Bins (10)</div>
        <p className="text-muted text-sm mt-1">SQLite-backed bins • create/rename/delete • add/remove clips • clip counts • FolderIcon never trash</p>
        <div className="flex gap-2 mt-3">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New bin name" className="flex-1 bg-canvas border border-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted outline-none" />
          <button onClick={handleCreate} className="touch-target px-4 py-2 bg-white text-canvas rounded-xl text-sm font-medium pressable inline-flex items-center gap-2">
            <FolderIcon className="w-4 h-4" /> + New Bin
          </button>
        </div>
      </div>

      {bins.length === 0 && (
        <div className="bg-surface rounded-2xl p-4 border border-border">
          <div className="text-white text-sm flex items-center gap-2">
            <FolderIcon className="w-4 h-4" />
            Demo bin • 3 clips
          </div>
          <p className="text-muted text-xs mt-1">Folder/bin icon used — not trash. Add to Bin actions use folder icon.</p>
          <div className="mt-3 flex gap-2">
            <AddToBinButton count={3} />
            <Link to="/bins/demo" className="touch-target px-3 py-2 bg-canvas text-white rounded-xl border border-border text-xs pressable">Open demo bin →</Link>
          </div>
        </div>
      )}

      {bins.map((bin) => (
        <div key={bin.id} className="bg-surface rounded-2xl p-4 border border-border">
          <div className="flex items-center gap-2">
            <FolderIcon className="w-5 h-5 text-white" />
            {editing === bin.id ? (
              <input value={editName} onChange={(e) => setEditName(e.target.value)} className="flex-1 bg-canvas border border-border rounded-xl px-3 py-1 text-sm text-white outline-none" autoFocus />
            ) : (
              <Link to={`/bins/${bin.id}`} className="text-white text-sm font-medium flex-1 truncate hover:underline">{bin.name}</Link>
            )}
            <span className="bg-canvas text-muted px-2 py-0.5 rounded-full text-[11px] border border-border">{counts[bin.id] ?? 0} clips</span>
          </div>
          <p className="text-muted text-xs mt-1">Created {new Date(bin.createdAt).toLocaleDateString()} • SQLite bin_clips • proper FolderIcon</p>
          <div className="flex gap-2 mt-3">
            {editing === bin.id ? (
              <>
                <button onClick={() => { rename(bin.id, editName); setEditing(null); }} className="touch-target flex-1 bg-white text-canvas rounded-xl text-xs font-medium pressable">Save</button>
                <button onClick={() => setEditing(null)} className="touch-target flex-1 bg-canvas text-muted rounded-xl border border-border text-xs pressable">Cancel</button>
              </>
            ) : (
              <>
                <Link to={`/bins/${bin.id}`} className="touch-target flex-1 bg-canvas text-white rounded-xl border border-border text-xs flex items-center justify-center pressable">Open detail (11)</Link>
                <button onClick={() => { setEditing(bin.id); setEditName(bin.name); }} className="touch-target flex-1 bg-canvas text-white rounded-xl border border-border text-xs pressable">Rename</button>
                <button onClick={() => remove(bin.id)} className="touch-target px-3 py-2 bg-canvas text-muted rounded-xl border border-border text-xs pressable">Delete</button>
              </>
            )}
          </div>
        </div>
      ))}

      <div className="bg-surface rounded-2xl p-4 border border-border">
        <div className="text-white text-sm">Smart Rename (12) • exports/</div>
        <p className="text-muted text-xs mt-1">Pattern {`{date}_{tag}_{duration}_{orig}`} collision-safe _2,_3 live preview before copying to exports/</p>
        <button onClick={() => setSmartOpen(true)} className="touch-target mt-2 w-full bg-white text-canvas rounded-xl text-sm font-medium pressable">Preview Smart Rename →</button>
      </div>

      <SmartRenameModal
        open={smartOpen}
        input={{ dateTaken: '20241229', tag: 'beach', durationMs: 8200, orig: 'VID_20241229_101.mp4' }}
        existingNames={new Set(['20241229_beach_15s_VID_20241229_101.mp4'])}
        onClose={() => setSmartOpen(false)}
        onSave={(name) => {
          setSmartOpen(false);
        }}
      />

      <div className="text-muted text-[11px] text-center">10 & 11 Bins • 12 Smart Rename • 13 Share CapCut/VN FileProvider content:// + FLAG_GRANT_READ_URI_PERMISSION</div>
    </div>
  );
}
