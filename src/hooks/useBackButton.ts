import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';

/**
 * Real Android back-button handling via @capacitor/app
 * - If canGoBack (react-router history via window.history.length or location), go back
 * - Else exit app if on root tab, else navigate to /
 * Graceful no-op on web.
 */
export function useBackButton() {
  const navigate = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let remove: (() => void) | null = null;
    (async () => {
      try {
        const { App } = await import('@capacitor/app');
        const sub = await App.addListener('backButton', ({ canGoBack }) => {
          // Detail/player/progress/result are inside hideTabs routes — just back
          const isDetail = loc.pathname.startsWith('/clip/') || loc.pathname.startsWith('/bins/') || loc.pathname === '/progress' || loc.pathname === '/result' || loc.pathname === '/design';
          if (canGoBack || isDetail || loc.pathname !== '/') {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/', { replace: true });
            }
            return;
          }
          // On root, exit
          App.exitApp();
        });
        remove = () => sub.remove();
      } catch {
        // no-op on web or if plugin missing
      }
    })();
    return () => {
      try {
        remove?.();
      } catch {}
    };
  }, [navigate, loc.pathname]);
}
