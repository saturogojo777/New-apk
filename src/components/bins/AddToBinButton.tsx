import React from 'react';

/**
 * PR3: Add to Bin button with proper folder/bin icon.
 * Folder icon is SVG (stroke) — 44dp touch target per mobile-ui-ux
 */
export function AddToBinButton({ onClick, label = 'Add to Bin', count }: { onClick?: () => void; label?: string; count?: number }) {
  return (
    <button
      onClick={onClick}
      className="touch-target inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-surface text-white border border-border text-xs pressable"
      aria-label={label}
    >
      {/* Folder/bin icon */}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        <path d="M3 7l2 2h14" opacity="0.6" />
      </svg>
      <span>{label}</span>
      {typeof count === 'number' && <span className="bg-white text-canvas px-1.5 py-0.5 rounded-full text-[10px]">{count}</span>}
    </button>
  );
}

export function FolderIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
      <path d="M3 7l2 2h14" opacity="0.6" />
    </svg>
  );
}
