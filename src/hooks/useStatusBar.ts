import { useEffect } from 'react';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

// Installed major is 7.x per package.json — StatusBar.setStyle supported
export function useStatusBar(theme: 'light' | 'dark') {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const style = theme === 'dark' ? Style.Dark : Style.Light;
    StatusBar.setStyle({ style }).catch(() => {});
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
  }, [theme]);
}
