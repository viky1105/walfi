import { formatAmount } from "../../../shared/format";

export default function ExecuteTradeModal({
  trade,
  open,
  onClose,
  onConfirm,
  pending,
  error,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
      onMouseDown={() => {
        if (!pending) onClose();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Confirm copy trade"
        className="panel w-full max-w-md p-5"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 className="text-lg font-semibold tracking-tight">Sign this copy trade</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Your wallet will ask you to approve a swap. walfi cannot send it without that signature.
        </p>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Token" value={trade.token_symbol || "Unknown"} />
          <Row label="Side" value={trade.side || "—"} />
          <Row label="Size" value={formatAmount(trade.amount)} />
          <Row label="Expected out" value={formatAmount(trade.expected_out)} />
        </dl>
        {pending ? (
          <p className="mt-4 text-sm text-accent" role="status">
            Waiting for your wallet, then network confirmation.
          </p>
        ) : null}
        {error ? <p className="mt-4 text-sm text-bad">{error}</p> : null}
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-ghost flex-1">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={pending} className="btn btn-primary flex-1">
            {pending ? "Signing…" : "Sign and send"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="num font-medium">{value}</dd>
    </div>
  );
}
