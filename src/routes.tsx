import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { LibraryPage } from './pages/LibraryPage';
import { BinsPage } from './pages/BinsPage';
import { SettingsPage } from './pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <AppShell />
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: (
          <ErrorBoundary>
            <LibraryPage />
          </ErrorBoundary>
        )
      },
      {
        path: 'bins',
        element: (
          <ErrorBoundary>
            <BinsPage />
          </ErrorBoundary>
        )
      },
      {
        path: 'settings',
        element: (
          <ErrorBoundary>
            <SettingsPage />
          </ErrorBoundary>
        )
      }
    ]
  }
]);
