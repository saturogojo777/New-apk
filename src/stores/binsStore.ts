import { create } from 'zustand';
import type { Bin } from '../types/clip';
import { createBin, getBins, deleteBin, renameBin, getBinCounts, addClipToBin, removeClipFromBin } from '../lib/bins';

type BinsState = {
  bins: Bin[];
  counts: Record<string, number>;
  refresh: () => Promise<void>;
  create: (name: string) => Promise<Bin>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  addClip: (binId: string, clipId: string) => Promise<void>;
  removeClip: (binId: string, clipId: string) => Promise<void>;
};

export const useBinsStore = create<BinsState>((set, get) => ({
  bins: [],
  counts: {},
  refresh: async () => {
    try {
      const [bins, counts] = await Promise.all([getBins(), getBinCounts()]);
      set({ bins, counts });
    } catch {
      // sandbox fallback
      set({ bins: [], counts: {} });
    }
  },
  create: async (name) => {
    try {
      const bin = await createBin(name);
      await get().refresh();
      return bin;
    } catch {
      // fallback memory
      const bin: Bin = { id: `bin_${Date.now()}`, name, createdAt: Date.now() };
      set((s) => ({ bins: [bin, ...s.bins] }));
      return bin;
    }
  },
  rename: async (id, name) => {
    try {
      await renameBin(id, name);
    } catch {}
    set((s) => ({ bins: s.bins.map((b) => (b.id === id ? { ...b, name } : b)) }));
  },
  remove: async (id) => {
    try {
      await deleteBin(id);
    } catch {}
    set((s) => ({ bins: s.bins.filter((b) => b.id !== id) }));
  },
  addClip: async (binId, clipId) => {
    try {
      await addClipToBin(binId, clipId);
    } catch {}
    set((s) => ({ counts: { ...s.counts, [binId]: (s.counts[binId] ?? 0) + 1 } }));
  },
  removeClip: async (binId, clipId) => {
    try {
      await removeClipFromBin(binId, clipId);
    } catch {}
    set((s) => ({ counts: { ...s.counts, [binId]: Math.max(0, (s.counts[binId] ?? 1) - 1) } }));
  }
}));
