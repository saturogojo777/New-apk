import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { checkVideoPermission } from '../../lib/permissions';
import type { Clip } from '../../types/clip';

type Props = {
  onScanned: (clips: Clip[]) => void;
};

// Mock data for web/sandbox — real MediaStore on device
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

export function VideoPicker({ onScanned }: Props) {
  const [perm, setPerm] = useState<'prompt' | 'granted' | 'denied' | 'unavailable'>('prompt');
  const [loading, setLoading] = useState(false);
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    checkVideoPermission().then((p) => setPerm(p as any));
  }, []);

  async function handleGrant() {
    setLoading(true);
    try {
      if (!isNative) {
        // Simulate scan on web
        await new Promise((r) => setTimeout(r, 600));
        onScanned(MOCK_CLIPS);
        setPerm('granted');
        return;
      }
      // On device: VideoMetadataPlugin.listVideos() would be called here
      const { VideoMetadataPlugin } = await import('./videoMetadataPlugin');
      const res = await VideoMetadataPlugin.listVideos();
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
      onScanned(mapped);
      setPerm('granted');
    } catch (e) {
      console.error(e);
      setPerm('denied');
    } finally {
      setLoading(false);
    }
  }

  async function handlePickFolder() {
    if (!isNative) {
      // web: just return mock
      onScanned(MOCK_CLIPS);
      return;
    }
    try {
      const { VideoMetadataPlugin } = await import('./videoMetadataPlugin');
      const res = await VideoMetadataPlugin.pickFolder();
      // For PR1, folder pick returns videos similarly
      if (res.videos) {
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
      }
    } catch (e) {
      console.error(e);
    }
  }

  if (perm === 'granted') return null;

  return (
    <div className="bg-surface rounded-2xl p-5 border border-border">
      <div className="text-white font-semibold">Your B-Roll is waiting</div>
      <p className="text-muted text-sm mt-1">We never upload — 100% on-device. Grant access to index your VID_*.mp4.</p>
      {!isNative && <p className="text-muted text-xs mt-2 italic">Web preview: using mock clips.</p>}
      <div className="flex gap-2 mt-4">
        <button onClick={handleGrant} disabled={loading} className="touch-target flex-1 bg-white text-canvas rounded-xl text-sm font-medium pressable disabled:opacity-60">
          {loading ? 'Scanning…' : 'Grant Access'}
        </button>
        <button onClick={handlePickFolder} className="touch-target px-4 bg-canvas text-white rounded-xl text-sm border border-border pressable">
          Pick a Folder
        </button>
      </div>
      <p className="text-muted text-[11px] mt-2">Needs READ_MEDIA_VIDEO on Android 13+ (READ_EXTERNAL_STORAGE fallback on older). No MANAGE_ALL_FILES.</p>
    </div>
  );
}
