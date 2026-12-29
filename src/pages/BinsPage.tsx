export function BinsPage() {
  return (
    <div className="p-4">
      <div className="bg-surface rounded-2xl p-5 border border-border text-center">
        <div className="text-white font-semibold">Project Bins</div>
        <p className="text-muted text-sm mt-1">Create bins to group clips for export. PR5 will deliver full bin flows.</p>
        <button className="touch-target mt-4 px-4 py-2 bg-white text-canvas rounded-xl text-sm pressable">+ New Bin</button>
      </div>
    </div>
  );
}
