import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { LibraryPage } from './pages/LibraryPage';
import { BinsPage } from './pages/BinsPage';
import { BinDetailPage } from './pages/BinDetailPage';
import { SettingsPage } from './pages/SettingsPage';
import { ClipDetailPage } from './pages/ClipDetailPage';
import { DesignPage } from './pages/DesignPage';
import { ProcessingProgressPage } from './components/tool/ProcessingProgressPage';
import { ResultSummaryPage } from './components/tool/ResultSummaryPage';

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
        path: 'bins/:binId',
        element: (
          <ErrorBoundary>
            <BinDetailPage />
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
      },
      {
        path: 'clip/:id',
        element: (
          <ErrorBoundary>
            <ClipDetailPage />
          </ErrorBoundary>
        )
      },
      {
        path: 'design',
        element: (
          <ErrorBoundary>
            <DesignPage />
          </ErrorBoundary>
        )
      }
    ]
  },
  {
    path: '/progress',
    element: (
      <ErrorBoundary>
        <ProcessingProgressPage
          steps={[
            { label: 'Scan', done: true, active: false },
            { label: 'Extract', done: false, active: true },
            { label: 'Thumb', done: false, active: false },
            { label: 'Index', done: false, active: false }
          ]}
          percent={34}
          eta="1:42"
          completedSteps={2}
          keepAwake
          onCancel={() => window.history.back()}
        />
      </ErrorBoundary>
    )
  },
  {
    path: '/result',
    element: (
      <ErrorBoundary>
        <ResultSummaryPage />
      </ErrorBoundary>
    )
  }
]);
