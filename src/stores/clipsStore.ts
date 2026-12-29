import { create } from 'zustand';
import type { Clip } from '../types/clip';

type ClipsState = {
  clips: Clip[];
  query: string;
  isScanning: boolean;
  setClips: (clips: Clip[]) => void;
  setQuery: (q: string) => void;
  setScanning: (v: boolean) => void;
};

export const useClipsStore = create<ClipsState>((set) => ({
  clips: [],
  query: '',
  isScanning: false,
  setClips: (clips) => set({ clips }),
  setQuery: (query) => set({ query }),
  setScanning: (isScanning) => set({ isScanning })
}));
