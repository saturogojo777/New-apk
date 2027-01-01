import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { checkVideoPermission, requestVideoPermission } from '../../lib/permissions';
import type { Clip } from '../../types/clip';

type Props = {
  onScanned: (clips: Clip[]) => void;
  onError?: (msg: string) => void;
};

const MOCK_CLIPS: Clip[] = [
  {
    id: '1',
    fileUri: 'content://mock/VID_20261229_084732.mp4',
    displayName: 'VID_20261229_084732.mp4',
    durationMs: 6200,
    width: 1080,
    height: 1920,
    rotation: 0,
    fps: 30,
    bitrate: 12000000,
    hasAudio: 1,
    brightness: 120,
    fileSize: 14200000,
    dateTaken: '2026-12-29',
    createdAt: Date.now()
  },
  {
    id: '2',
    fileUri: 'content://mock/VID_20261229_091201.mp4',
    displayName: 'VID_20261229_091201.mp4',
    durationMs: 3200,
    width: 1080,
    height: 1920,
    rotation: 0,
    hasAudio: 0,
    fileSize: 8200000,
    createdAt: Date.now()
  },
  {
    id: '3',
    fileUri: 'content://mock/VID_20261228_220015.mp4',
    displayName: 'VID_20261228_220015.mp4',
    durationMs: 14200,
    width: 1920,
    height: 1080,
    rotation: 90,
    hasAudio: 1,
    fileSize: 32000000,
    createdAt: Date.now()
  }
];

export function VideoPicker({ onScanned, onError }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    checkVideoPermission().then(() => {});
  }, []);

  async function handleGrant() {
    setLoading(true);
    setError(null);
    try {
      if (!isNative) {
        await new Promise((r) => setTimeout(r, 400));
        onScanned(MOCK_CLIPS);
        return;
      }
      // REAL: request Android permission dialog
      const perm = await requestVideoPermission();
      if (!perm.granted) {
        const msg = perm.error || 'Permission denied — open Settings → Apps → Clip Brain → Permissions → Photos and Videos → Allow all';
        setError(msg);
        onError?.(msg);
        return;
      }
      const { VideoMetadataPlugin } = await import('./videoMetadataPlugin');
      const res = await VideoMetadataPlugin.listVideos();
      if (!res.videos || res.videos.length === 0) {
        setError('No videos found on device — try Pick Folder to choose a folder, or add MP4s to DCIM/Camera');
        return;
      }
      const mapped: Clip[] = res.videos.map((v: any) => ({
        id: String(v.id),
        fileUri: v.uri,
        displayName: v.displayName,
        durationMs: v.durationMs ?? 0,
        width: v.width ?? 0,
        height: v.height ?? 0,
        rotation: v.rotation ?? 0,
        fps: v.fps ?? null,
        bitrate: v.bitrate ?? null,
        hasAudio: v.hasAudio ? 1 : 0,
        fileSize: v.fileSize ?? 0,
        dateTaken: v.dateTaken ?? null,
        createdAt: Date.now()
      }));
      // Persist handled by clipsStore; optional SQLite sync if available
      void mapped;
      // Real thumbnails via FrameSamplerPlugin — best effort, non-blocking
      onScanned(mapped);
    } catch (e: any) {
      const msg = e?.message || String(e);
      const full = `Grant Access failed: ${msg} — check MainActivity registers VideoMetadataPlugin and READ_MEDIA_VIDEO is granted`;
      console.error(full, e);
      setError(full);
      onError?.(full);
    } finally {
      setLoading(false);
    }
  }

  async function handlePickFolder() {
    setError(null);
    if (!isNative) {
      onScanned(MOCK_CLIPS);
      return;
    }
    try {
      const { VideoMetadataPlugin } = await import('./videoMetadataPlugin');
      const res: any = await VideoMetadataPlugin.pickFolder();
      if (res?.granted === false) {
        setError('Folder picker cancelled — try again');
        return;
      }
      // After SAF, re-scan MediaStore (or SAF children if plugin returns videos)
      if (res?.videos && res.videos.length > 0) {
        const mapped: Clip[] = res.videos.map((v: any) => ({
          id: String(v.id),
          fileUri: v.uri,
          displayName: v.displayName,
          durationMs: v.durationMs ?? 0,
          width: v.width ?? 0,
          height: v.height ?? 0,
          rotation: v.rotation ?? 0,
          hasAudio: v.hasAudio ? 1 : 0,
          fileSize: v.fileSize ?? 0,
          createdAt: Date.now()
        }));
        onScanned(mapped);
      } else {
        // Fallback: SAF granted — re-list MediaStore after permission
        await handleGrant();
      }
    } catch (e: any) {
      const msg = e?.message || String(e);
      const full = `Pick Folder failed: ${msg}`;
      console.error(full, e);
      setError(full);
      onError?.(full);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <div className="p-3 rounded-xl bg-[#1C2635] border border-[#EF4444]/30 text-[#F1F5F9] text-xs">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}
      <button onClick={handleGrant} disabled={loading} className="touch-target w-full min-h-[44px] px-4 rounded-xl bg-[#00E0FF] text-[#0A0E14] font-semibold pressable whitespace-nowrap shrink-0 disabled:opacity-50">
        {loading ? 'Scanning…' : 'Grant Access'}
      </button>
      <button onClick={handlePickFolder} disabled={loading} className="touch-target w-full min-h-[44px] px-4 rounded-xl bg-[#151D28] text-[#F1F5F9] border border-[#243041] font-medium pressable whitespace-nowrap shrink-0 disabled:opacity-50">
        Pick Folder
      </button>
    </div>
  );
}
