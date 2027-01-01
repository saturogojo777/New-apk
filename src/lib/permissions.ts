import { Capacitor } from '@capacitor/core';

export type PermissionState = 'prompt' | 'granted' | 'denied' | 'unavailable';

export async function checkVideoPermission(): Promise<PermissionState> {
  if (!Capacitor.isNativePlatform()) return 'prompt';
  try {
    const { VideoMetadataPlugin } = await import('../features/scanner/videoMetadataPlugin');
    const res = await VideoMetadataPlugin.checkPermission();
    if (res.granted) return 'granted';
    return res.state === 'denied' ? 'denied' : 'prompt';
  } catch (e) {
    console.error('checkPermission failed (bridge not registered?)', e);
    return 'prompt';
  }
}

export async function requestVideoPermission(): Promise<{ granted: boolean; error?: string }> {
  if (!Capacitor.isNativePlatform()) return { granted: false, error: 'Not native — web fallback' };
  try {
    const { VideoMetadataPlugin } = await import('../features/scanner/videoMetadataPlugin');
    const res = await VideoMetadataPlugin.requestPermission();
    return { granted: res.granted };
  } catch (e: any) {
    const msg = e?.message || String(e);
    console.error('requestPermission failed', e);
    return { granted: false, error: msg };
  }
}
