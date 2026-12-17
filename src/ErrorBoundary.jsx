import React from 'react';

// Catches render errors so one broken widget never blanks the whole app. The user can retry in place
// (reset) or reload; details stay available but collapsed.
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
    this.setState({ errorInfo });
  }

  reset = () => this.setState({ hasError: false, error: null, errorInfo: null });

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div data-error-boundary="true" role="alert" className="card" style={{ margin: '1.5rem', padding: '1.5rem', borderLeft: '4px solid #d97706' }}>
        <h2 style={{ marginTop: 0 }}>This page hit a problem</h2>
        <p>Your data is safe — nothing was changed. You can try again, or reload the page.</p>
        <p style={{ display: 'flex', gap: 8 }}>
          <button onClick={this.reset}>Try again</button>
          <button className="ghost" onClick={() => window.location.reload()}>Reload</button>
        </p>
        <details>
          <summary>Technical details</summary>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: 12 }}>
            {String(this.state.error)}
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
        </details>
      </div>
    );
  }
}
