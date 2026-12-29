import { FolderIcon, AddToBinButton } from '../components/bins/AddToBinButton';

export function BinsPage() {
  return (
    <div className="p-4 flex flex-col gap-3">
      <div className="bg-surface rounded-2xl p-5 border border-border text-center">
        <div className="flex justify-center mb-2 text-white">
          <FolderIcon className="w-8 h-8" />
        </div>
        <div className="text-white font-semibold">Project Bins</div>
        <p className="text-muted text-sm mt-1">Create bins to group clips for export. PR5 will deliver full bin flows.</p>
        <button className="touch-target mt-4 px-4 py-2 bg-white text-canvas rounded-xl text-sm pressable inline-flex items-center gap-2">
          <FolderIcon className="w-4 h-4" />
          + New Bin
        </button>
      </div>
      <div className="bg-surface rounded-2xl p-4 border border-border">
        <div className="text-white text-sm flex items-center gap-2">
          <FolderIcon className="w-4 h-4" />
          Demo bin • 3 clips
        </div>
        <p className="text-muted text-xs mt-1">Folder/bin icon used — not trash. Add to Bin actions use folder icon.</p>
        <div className="mt-3">
          <AddToBinButton count={3} />
        </div>
      </div>
    </div>
  );
}
