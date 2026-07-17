// Error Boundary — the ONE place modern React still requires a class component.
//
// componentDidCatch/getDerivedStateFromError have no hook equivalents (by
// design: a boundary must exist *above* the failing render, so it can't be a
// hook inside it). Scope is the component TREE below this node — errors in
// event handlers or async callbacks are NOT caught here.
//
// Angular's model is inverted: ONE global ErrorHandler catches everything
// (template errors, lifecycle errors, unhandled promise rejections), and HTTP
// failures are intercepted globally before components even see them. React
// scopes error UI to subtrees; Angular funnels errors to a single service.

import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // The reporting side-channel (Sentry etc.) lives here.
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <div className="error-panel" role="alert">
          <h2>Something went wrong</h2>
          <p>{this.state.error.message}</p>
          <button className="btn" onClick={this.reset}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
