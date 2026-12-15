'use client';

import {Component, type ErrorInfo, type ReactNode} from 'react';
import {AlertTriangle, RotateCcw} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function isStaleChunkError(error: Error): boolean {
  const msg = `${error.name} ${error.message}`;
  return (
    msg.includes("reading 'call'") ||
    msg.includes('ChunkLoadError') ||
    msg.includes('Loading chunk') ||
    msg.includes('dynamically imported module')
  );
}

const CHUNK_RELOAD_KEY = 'ten10_chunk_reload_at';

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (typeof window !== 'undefined' && isStaleChunkError(error)) {
      try {
        const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
        if (Date.now() - lastReload > 15000) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          window.location.reload();
          return;
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let displayDetail =
      'Something interrupted the request. Please reload or contact our bar desk on WhatsApp.';
    try {
      const parsed = JSON.parse(this.state.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed?.operationType) {
        displayDetail = `Unable to complete database ${parsed.operationType} on ${parsed.path ?? 'resource'}.`;
      }
    } catch {
      // Plain error string
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <Card tone="purple" className="p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-yellow/40 bg-ink/70 text-yellow">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="type-subhead mt-4 text-cream">
            We hit a connection snag.
          </h2>
          <p className="mt-2 text-sm text-muted">{displayDetail}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.reload();
                } else {
                  this.setState({hasError: false, message: ''});
                }
              }}
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Reload Page</span>
            </Button>
          </div>
        </Card>
      </div>
    );
  }
}
