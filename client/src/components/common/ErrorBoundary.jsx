import { Component } from 'react';
import { RefreshCw } from 'lucide-react';

/**
 * Top-level React ErrorBoundary preventing uncaught component exceptions from
 * rendering a blank screen.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center dark:bg-slate-950">
          <div className="surface-card max-w-md p-8">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Something went sideways
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              An unexpected interface error occurred. Reload the portal to continue safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary mt-6"
            >
              <RefreshCw className="h-4 w-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
