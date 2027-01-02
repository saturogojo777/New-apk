import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { SplashScreen } from '@capacitor/splash-screen';
import { Capacitor } from '@capacitor/core';
import { router } from './routes';
import './app.css';

// Apply persisted theme early — html.light toggles CSS variables (--canvas #F7F8FA etc.)
try {
  const saved = localStorage.getItem('app-theme') || localStorage.getItem('theme');
  const html = document.documentElement;
  html.classList.remove('light', 'dark');
  if (saved === 'light') html.classList.add('light');
  else if (saved === 'dark') html.classList.add('dark');
  // system or null => leave both off, CSS media query handles it
} catch {}

async function hideSplash() {
  if (Capacitor.isNativePlatform()) {
    try {
      await SplashScreen.hide();
    } catch {}
  }
}

hideSplash();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
