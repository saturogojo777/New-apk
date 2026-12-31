/**
 * Clip Brain — Haptics (MIT @capacitor/haptics)
 * Grain: light on tab/chip, medium on delete, heavy on error.
 * Graceful no-op on web / when plugin missing.
 */
import { Capacitor } from '@capacitor/core';

let haptics: {
  impact?: (opts: { style: string }) => Promise<void>;
  selectionChanged?: () => Promise<void>;
  vibrate?: (opts?: { duration: number }) => Promise<void>;
} | null = null;

async function getHaptics() {
  if (haptics !== null) return haptics;
  if (!Capacitor.isNativePlatform()) return (haptics = {});
  try {
    const mod = await import('@capacitor/haptics');
    haptics = mod.Haptics as unknown as typeof haptics;
  } catch {
    haptics = {};
  }
  return haptics;
}

export async function hapticLight() {
  const h = await getHaptics();
  try {
    if (h?.impact) await h.impact({ style: 'LIGHT' });
    else if (h?.vibrate) await h.vibrate({ duration: 20 });
  } catch {
    /* no-op */
  }
}

export async function hapticMedium() {
  const h = await getHaptics();
  try {
    if (h?.impact) await h.impact({ style: 'MEDIUM' });
    else if (h?.vibrate) await h.vibrate({ duration: 30 });
  } catch {}
}

export async function hapticHeavy() {
  const h = await getHaptics();
  try {
    if (h?.impact) await h.impact({ style: 'HEAVY' });
    else if (h?.vibrate) await h.vibrate({ duration: 40 });
  } catch {}
}

export async function hapticSelection() {
  const h = await getHaptics();
  try {
    if (h?.selectionChanged) await h.selectionChanged();
    else if (h?.impact) await h.impact({ style: 'LIGHT' });
  } catch {}
}
