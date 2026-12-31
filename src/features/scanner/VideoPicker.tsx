import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { checkVideoPermission } from '../../lib/permissions';
import type { Clip } from '../../types/clip';

type Props = {
  onScanned: (clips: Clip[]) => void;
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
        await new Promise((r) => setTimeout(r, 600));
        onScanned(MOCK_CLIPS);
        setPerm('granted');
        return;
      }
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
      onScanned(MOCK_CLIPS);
      return;
    }
    try {
      const { VideoMetadataPlugin } = await import('./videoMetadataPlugin');
      const res = await VideoMetadataPlugin.pickFolder();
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
    <div className="flex flex-col gap-3">
      <button onClick={handleGrant} disabled={loading} className="touch-target w-full min-h-[44px] px-4 rounded-xl bg-[#00E0FF] text-[#0A0E14] font-semibold pressable whitespace-nowrap shrink-0 disabled:opacity-60">
        {loading ? 'Scanning…' : 'Grant Access'}
      </button>
      <button onClick={handlePickFolder} className="touch-target w-full min-h-[44px] px-4 rounded-xl bg-[#151D28] text-[#F1F5F9] border border-[#243041] font-medium pressable whitespace-nowrap shrink-0">
        Pick Folder
      </button>
    </div>
  );
}
