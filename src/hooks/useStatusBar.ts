import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

const DARK_BG = '#0A0E14';
const LIGHT_BG = '#F7F8FA';

/**
 * Sync StatusBar + NavigationBar to tokens #0A0E14 / #F7F8FA
 * - Dark: statusBar light content (false), nav dark
 * - Light: statusBar dark content (true)
 * Graceful no-op on web.
 */
export function useStatusBar(isDark: boolean) {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    (async () => {
      try {
        const { StatusBar, Style } = await import('@capacitor/status-bar');
        const bg = isDark ? DARK_BG : LIGHT_BG;
        try {
          await StatusBar.setBackgroundColor({ color: bg });
        } catch {}
        try {
          await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
        } catch {}
        try {
          await StatusBar.setOverlaysWebView({ overlay: false });
        } catch {}
      } catch {}
    })();
  }, [isDark]);
}
