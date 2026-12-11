import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy, Trash2, Wallet } from "lucide-react";

import ScoreBadge from "./ScoreBadge";
import { deleteWallet } from "../api/walletApi";
import { Modal } from "../../../shared/components/ui/States";
import { copyText, formatAmount, shortAddress } from "../../../shared/format";

export default function WalletCard({ wallet, score, onWalletDeleted }) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleDelete() {
    try {
      setDeleting(true);
      setError("");
      await deleteWallet(wallet.id);
      setConfirming(false);
      await onWalletDeleted();
    } catch (err) {
      console.error("Unable to delete wallet.", err);
      setError(err.response?.data?.message || "Couldn't delete this wallet. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  async function copyAddress(event) {
    event.stopPropagation();
    try {
      await copyText(wallet.wallet_address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (err) {
      console.error(err);
    }
  }

  const hasScore = score && score.score != null;

  return (
    <>
      <article className="panel p-4 transition hover:border-line-strong">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(`/dashboard/wallets/${wallet.id}`)}
            className="flex min-w-0 items-center gap-3 text-left"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-accent">
              <Wallet size={18} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{wallet.nickname}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-good">
                <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-good" />
                Watching
              </span>
            </span>
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={copyAddress}
              className="rounded-full p-2 text-muted hover:bg-white/5 hover:text-ink"
              aria-label={`Copy ${wallet.nickname} address`}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setConfirming(true);
              }}
              className="rounded-full p-2 text-muted hover:bg-bad/10 hover:text-bad"
              aria-label={`Stop tracking ${wallet.nickname}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/dashboard/wallets/${wallet.id}`)}
          className="inset mt-4 block w-full px-3 py-2.5 text-left"
        >
          <span className="text-[11px] uppercase tracking-wide text-faint">Address</span>
          <span className="mt-1 block truncate font-mono text-[13px] text-muted">
            <span className="sm:hidden">{shortAddress(wallet.wallet_address, 6)}</span>
            <span className="hidden sm:inline">{wallet.wallet_address}</span>
          </span>
        </button>

        {hasScore ? (
          <div className="mt-4">
            <ScoreBadge score={score.score} />
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Metric title="Win rate" value={`${formatAmount(score.winRate, 0)}%`} />
              <Metric title="Activity" value={formatAmount(score.activityScore, 0)} />
              <Metric title="Consistency" value={formatAmount(score.consistencyScore, 0)} />
            </div>
          </div>
        ) : null}
      </article>

      <Modal
        open={confirming}
        title={`Stop tracking ${wallet.nickname}?`}
        onClose={() => {
          if (!deleting) setConfirming(false);
        }}
      >
        <p className="text-sm leading-6 text-muted">
          This removes the wallet plus its activity, alerts, and prepared copy trades. It does not touch funds.
        </p>
        {error ? <p className="mt-3 text-sm text-bad">{error}</p> : null}
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setConfirming(false)} disabled={deleting}>
            Keep
          </button>
          <button type="button" className="btn btn-danger flex-1" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Removing…" : "Stop tracking"}
          </button>
        </div>
      </Modal>
    </>
  );
}

function Metric({ title, value }) {
  return (
    <div className="inset px-2 py-2 text-center">
      <p className="text-[11px] text-faint">{title}</p>
      <p className="num mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}
