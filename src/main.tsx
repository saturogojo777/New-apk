import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { SplashScreen } from '@capacitor/splash-screen';
import { Capacitor } from '@capacitor/core';
import { router } from './routes';
import './app.css';

async function hideSplash() {
  if (Capacitor.isNativePlatform()) {
    try {
      await SplashScreen.hide();
    } catch {
      // ignore on web
    }
  }
}

hideSplash();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
