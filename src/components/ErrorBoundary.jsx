import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{
          background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
          color: 'var(--text)'
        }}>
          <div className="text-center max-w-md">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{
              background: 'rgba(255, 82, 82, 0.2)',
              border: '2px solid rgba(255, 82, 82, 0.4)'
            }}>
              <i className="fas fa-exclamation-triangle text-2xl" style={{ color: '#ff5252' }}></i>
            </div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--text)' }}>
              Something went wrong
            </h2>
            <p className="mb-4" style={{ color: 'var(--subtext)' }}>
              We're sorry, but something unexpected happened. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg transition-colors font-medium"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                color: '#111',
                boxShadow: '0 4px 12px var(--accent-glow)'
              }}
              onMouseEnter={(e) => {
                e.target.style.filter = 'brightness(1.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.filter = 'none';
              }}
            >
              Refresh Page
            </button>
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4 text-left">
                <summary className="cursor-pointer text-sm" style={{ color: 'var(--subtext)' }}>
                  Error Details
                </summary>
                <pre className="mt-2 text-xs p-3 rounded border overflow-auto" style={{
                  color: '#ff5252',
                  background: 'rgba(255, 82, 82, 0.1)',
                  borderColor: 'rgba(255, 82, 82, 0.3)'
                }}>
                  {this.state.error?.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
