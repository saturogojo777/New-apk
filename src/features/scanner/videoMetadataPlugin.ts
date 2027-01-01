import { registerPlugin } from '@capacitor/core';

export type VideoEntry = {
  id: string | number;
  uri: string;
  displayName: string;
  durationMs?: number;
  width?: number;
  height?: number;
  rotation?: number;
  fps?: number;
  bitrate?: number;
  hasAudio?: boolean;
  fileSize?: number;
  dateTaken?: string;
};

export type VideoMetadataPluginType = {
  listVideos(): Promise<{ videos: VideoEntry[] }>;
  pickFolder(): Promise<{ videos?: VideoEntry[]; uri?: string; granted?: boolean }>;
  checkPermission(): Promise<{ granted: boolean; state: string; permission: string }>;
  requestPermission(): Promise<{ granted: boolean; state: string }>;
  getMetadata(opts: { uri: string }): Promise<{ width: number; height: number; rotation: number; durationMs: number; hasAudio: boolean }>;
};

// Web fallback — never show fake success on native; gated behind !isNativePlatform
const webImpl: VideoMetadataPluginType = {
  async listVideos() {
    return { videos: [] };
  },
  async pickFolder() {
    return { videos: [] };
  },
  async checkPermission() {
    return { granted: false, state: 'prompt', permission: 'READ_MEDIA_VIDEO' };
  },
  async requestPermission() {
    return { granted: false, state: 'denied' };
  },
  async getMetadata() {
    return { width: 0, height: 0, rotation: 0, durationMs: 0, hasAudio: true };
  }
};

export const VideoMetadataPlugin = registerPlugin<VideoMetadataPluginType>('VideoMetadataPlugin', {
  web: webImpl as any
});
