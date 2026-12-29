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
  pickFolder(): Promise<{ videos?: VideoEntry[]; uri?: string }>;
};

// Web fallback returns mock so UI works in browser without native
const webImpl: VideoMetadataPluginType = {
  async listVideos() {
    return { videos: [] };
  },
  async pickFolder() {
    return { videos: [] };
  }
};

export const VideoMetadataPlugin = registerPlugin<VideoMetadataPluginType>('VideoMetadataPlugin', {
  web: webImpl as any
});
