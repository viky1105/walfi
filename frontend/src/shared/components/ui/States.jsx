import { Component } from "react";

export function PageHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.65rem] font-semibold tracking-tight text-ink sm:text-[1.85rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, body, action }) {
  return (
    <div className="panel px-6 py-10 text-center">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{body}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", body, onRetry }) {
  return (
    <div className="rounded-2xl border border-bad/30 bg-bad/10 px-6 py-8 text-center">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{body}</p> : null}
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn btn-ghost mt-5">
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function LoadingBlock({ label = "Loading" }) {
  return (
    <div className="panel space-y-3 p-4" aria-busy="true" aria-label={label}>
      <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
      <div className="h-8 w-32 animate-pulse rounded bg-white/10" />
      <div className="h-3 w-full animate-pulse rounded bg-white/5" />
    </div>
  );
}

export function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
      onMouseDown={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="panel w-full max-w-md p-5 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export class PageBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorState
          title="This page hit an unexpected error"
          body="The rest of walfi is still available. Reload this view and try again."
          onRetry={() => this.setState({ error: null })}
        />
      );
    }

    return this.props.children;
  }
}
