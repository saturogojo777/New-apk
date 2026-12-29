export type Clip = {
  id: string;
  fileUri: string;
  displayName: string;
  durationMs: number;
  width: number;
  height: number;
  rotation: number;
  fps?: number | null;
  bitrate?: number | null;
  hasAudio: number; // 0/1
  brightness?: number | null;
  fileSize: number;
  dateTaken?: string | null;
  createdAt: number;
};

export type ClipTag = {
  clipId: string;
  tag: string;
  score: number;
};

export type TranscriptSegment = {
  clipId: string;
  startMs: number;
  endMs: number;
  text: string;
};

export type Bin = {
  id: string;
  name: string;
  createdAt: number;
};

export type BinClip = {
  binId: string;
  clipId: string;
  addedAt: number;
};
