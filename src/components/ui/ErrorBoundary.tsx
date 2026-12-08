import React from 'react';
import { Button } from './Button';
import { LogoMark } from './LogoMark';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09080C] p-6 text-[#F8F7FA]">
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-[#22202B] bg-[#111015] p-8">
          <LogoMark variant="dark" showWordmark />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[#9B96A8]">
              An unexpected error interrupted this view. Your progress remains safely saved.
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-[#22202B] bg-[#0B0A0F] p-3 font-mono text-xs text-[#FB7185]">
              {this.state.message}
            </pre>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.assign('/');
              }}
            >
              Return Home
            </Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Reload Page
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
