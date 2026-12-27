import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E4DDD0] p-8 text-center">
            <p className="text-xs font-mono text-[#92400E] mb-3">Application Notice</p>
            <h1 className="text-2xl font-serif text-[#1A1918] mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#5E5A52] leading-relaxed mb-6">
              {this.state.message.startsWith('{')
                ? 'A database permission or network check stopped the request. Please refresh or sign in again.'
                : this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] transition-colors cursor-pointer"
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
