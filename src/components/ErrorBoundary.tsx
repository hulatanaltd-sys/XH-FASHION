import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-4 py-12">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#EFE9EC] text-center shadow-sm">
            <h1 className="font-display text-3xl font-bold text-[#1F1A1D]">XH Fashion</h1>
            <p className="mt-3 text-sm text-[#5E5258]">
              Something unexpected happened while loading this page.
            </p>
            <p className="mt-2 text-xs text-[#8A7B82] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 btn-pink px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
