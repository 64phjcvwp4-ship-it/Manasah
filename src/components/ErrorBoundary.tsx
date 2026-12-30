import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Something went wrong while loading this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        if (
          parsed.error.includes('Missing or insufficient permissions') ||
          parsed.error.includes('permission-denied')
        ) {
          message =
            'Firestore rejected this request. Make sure the Maloxie Firestore rules are published in your Firebase Console.';
        } else {
          message = parsed.error;
        }
      }
    } catch {
      if (error.message && error.message.length < 220) {
        message = error.message;
      }
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error boundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050506] px-6 text-white">
          <div className="w-full max-w-md space-y-5 rounded-[26px] border border-white/[0.12] bg-[#0d0d10] p-8 text-center shadow-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
              Connection issue
            </p>
            <h1 className="font-display text-2xl font-medium text-white">
              Unable to complete that action
            </h1>
            <p className="text-sm leading-relaxed text-white/65">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white px-6 text-xs font-semibold uppercase tracking-[0.08em] text-[#08080a] transition-opacity hover:opacity-90 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reload page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
