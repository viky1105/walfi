import { executeTrade } from "../api/executionApi";
import { broadcastTrade } from "../api/broadcastApi";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { signSwapTransaction } from "../utils/signTransaction";
import ExecuteTradeModal from "./ExecuteTradeModal";
import { formatAmount } from "../../../shared/format";

export default function PaperTradeCard({ trade }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const wallet = useWallet();

  async function handleExecute() {
    if (!wallet.publicKey) {
      setError("Connect the wallet you signed in with before signing this trade.");
      return;
    }

    try {
      setPending(true);
      setError("");
      setNotice("");

      const prepared = await executeTrade(trade.id, wallet.publicKey.toBase58());
      const signed = await signSwapTransaction(wallet, prepared.swapTransaction);
      const result = await broadcastTrade(trade.id, signed);

      setOpen(false);
      setNotice(
        result?.pending
          ? `Submitted ${result.signature?.slice(0, 8) || ""}. Confirmation is still landing.`
          : "Trade submitted.",
      );
    } catch (err) {
      console.error(err);
      const rejected = /reject|cancel|denied/i.test(err?.message || "");
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          (rejected
            ? "Signature cancelled. The trade was not sent."
            : err.message || "Couldn't complete this trade."),
      );
    } finally {
      setPending(false);
    }
  }

  const statusColor = {
    READY: "bg-white/5 text-muted",
    EXECUTING: "bg-warn/15 text-warn",
    READY_TO_SIGN: "bg-accent/15 text-accent",
    CONFIRMED: "bg-good/15 text-good",
    FAILED: "bg-bad/15 text-bad",
  };

  const labels = {
    READY: "Ready",
    EXECUTING: "Sending",
    READY_TO_SIGN: "Ready to sign",
    CONFIRMED: "Confirmed",
    FAILED: "Failed",
  };

  return (
    <article className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">
            {trade.token_symbol || trade.symbol || "Unknown token"}
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {trade.side === "BUY" ? "Buy" : trade.side === "SELL" ? "Sell" : trade.side || "Trade"}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            statusColor[trade.status] || "bg-white/5 text-muted"
          }`}
        >
          {labels[trade.status] || trade.status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Metric label="Size" value={formatAmount(trade.amount)} />
        <Metric label="Expected out" value={formatAmount(trade.expected_out)} />
      </div>

      <p className="mt-3 text-xs leading-5 text-muted">
        {trade.status === "READY_TO_SIGN"
          ? "Ready for your signature. Review the quote, then sign in your wallet."
          : "This prepared trade stays here so you can review it."}
      </p>

      {notice ? <p className="mt-2 text-xs text-good">{notice}</p> : null}

      {trade.status === "READY_TO_SIGN" ? (
        <button
          type="button"
          onClick={() => {
            setError("");
            setOpen(true);
          }}
          className="btn btn-primary mt-4 w-full"
        >
          Review and sign
        </button>
      ) : null}

      <ExecuteTradeModal
        trade={trade}
        open={open}
        onClose={() => {
          if (!pending) setOpen(false);
        }}
        onConfirm={handleExecute}
        pending={pending}
        error={error}
      />
    </article>
  );
}

function Metric({ label, value }) {
  return (
    <div className="inset px-3 py-2">
      <p className="text-[11px] text-faint">{label}</p>
      <p className="num mt-0.5 text-sm font-semibold">{value}</p>
    </div>
  );
}
