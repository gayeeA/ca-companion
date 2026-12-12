import { Component, type ErrorInfo, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Unexpected error", error, info.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto mt-16 max-w-md rounded-md border border-outline-variant bg-surface-lowest p-6 text-center">
        <h1 className="font-heading text-headline-md">Something went wrong</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">Your saved data is safe. Reload the page to continue.</p>
        <button type="button" onClick={() => window.location.assign("/")} className="mt-4 rounded bg-primary-container px-4 py-2 text-body-md font-semibold text-primary-on">Reload</button>
      </div>
    );
  }
}
