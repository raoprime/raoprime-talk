import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-full w-full bg-[var(--bg-app)] flex flex-col items-center justify-center p-6 text-[var(--text-primary)] text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/12 border border-amber-500/25 text-amber-500 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8" strokeWidth={1.9} />
          </div>
          <h2 className="font-display text-xl font-bold mb-2">Something went wrong</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-6 leading-relaxed">
            {this.state.error?.message || 'An unexpected error occurred while loading the application.'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors ios-press"
            >
              Reload App
            </button>
            <button
              onClick={async () => {
                try {
                  sessionStorage.clear();
                  if ('caches' in window) {
                    const keys = await caches.keys();
                    await Promise.all(keys.map((k) => caches.delete(k)));
                  }
                  if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map((r) => r.unregister()));
                  }
                } catch {}
                window.location.reload();
              }}
              className="px-5 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] text-sm font-semibold transition-colors ios-press"
            >
              Reset Cache & Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
