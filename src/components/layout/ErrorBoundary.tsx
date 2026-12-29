import React from 'react';

type Props = { children: React.ReactNode };
type State = { hasError: boolean; message?: string };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(err: unknown): State {
    return { hasError: true, message: err instanceof Error ? err.message : String(err) };
  }

  componentDidCatch(error: unknown, info: unknown) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center gap-3 min-h-[50vh] bg-canvas">
          <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center text-white">!</div>
          <h2 className="text-white font-semibold">Something broke</h2>
          <p className="text-muted text-sm max-w-sm">This tool crashed, but the rest of the app is safe. {this.state.message}</p>
          <div className="flex gap-3 mt-2">
            <button onClick={() => this.setState({ hasError: false })} className="touch-target px-4 py-2 rounded-xl bg-white text-canvas text-sm font-medium pressable">
              Retry
            </button>
            <a href="/" className="touch-target px-4 py-2 rounded-xl bg-surface text-white text-sm pressable flex items-center">
              Go to Library
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
