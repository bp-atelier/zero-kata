import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'WebGL rendering failed.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Zero Kata 3D Canvas error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center text-zinc-100">
          <AlertTriangle className="mb-4 h-10 w-10 text-amber-400" />
          <h2 className="mb-2 text-lg font-semibold">3D View Unavailable</h2>
          <p className="mb-6 max-w-xs text-sm text-zinc-400">
            {this.state.message} Try enabling hardware acceleration or reloading
            the app.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
