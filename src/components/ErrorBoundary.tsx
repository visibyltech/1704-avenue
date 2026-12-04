import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let parsedMessage = this.state.errorMessage;
      try {
        const json = JSON.parse(this.state.errorMessage) as { error?: string; operationType?: string; path?: string };
        if (json.error) {
          parsedMessage = `${json.error} (${json.operationType || 'operation'} on ${json.path || 'resource'})`;
        }
      } catch {
        // non-JSON error
      }

      return (
        <div className="min-h-screen bg-[#FAF9FC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E6DDF2] rounded-xl p-8 space-y-4">
            <p className="text-xs uppercase tracking-widest text-[#3B0A6E] font-semibold">Application Notice</p>
            <h1 className="font-display text-2xl font-semibold text-[#14111A]">
              Something interrupted this view
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{parsedMessage}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="px-5 py-2.5 bg-[#3B0A6E] text-white text-sm font-medium rounded-lg hover:bg-[#27054B] transition-colors cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
