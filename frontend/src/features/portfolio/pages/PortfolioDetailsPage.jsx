import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy } from "lucide-react";

import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import { getTrade } from "../api/portfolioApi";
import { ErrorState, LoadingBlock } from "../../../shared/components/ui/States";
import { copyText, formatAmount, shortAddress } from "../../../shared/format";

export default function PortfolioDetailsPage() {
  const { id } = useParams();
  const [trade, setTrade] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    async function loadTrade() {
      try {
        const data = await getTrade(id);
        setTrade(data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Couldn't load this position.");
      }
    }

    loadTrade();
  }, [id]);

  async function copy(value, key) {
    try {
      await copyText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1600);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <DashboardLayout>
      <div className="rise mx-auto max-w-2xl">
        <Link to="/dashboard/portfolio" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft size={16} />
          Portfolio
        </Link>
        {error ? (
          <ErrorState body={error} />
        ) : !trade ? (
          <LoadingBlock label="Loading position" />
        ) : (
          <>
            <h1 className="text-[1.65rem] font-semibold tracking-tight">
              {trade.token_symbol || "Position"}
            </h1>
            <p className="mt-1 text-sm text-muted">{trade.status || "Unknown status"}</p>
            <dl className="panel mt-5 divide-y divide-white/8">
              <Detail label="Status" value={trade.status || "—"} />
              <Detail label="Amount" value={formatAmount(trade.amount)} />
              <Detail label="Buy price" value={formatAmount(trade.buy_price)} />
              <Detail
                label="Contract"
                value={trade.contract_address ? shortAddress(trade.contract_address, 6) : "—"}
                action={
                  trade.contract_address ? (
                    <CopyButton
                      copied={copied === "contract"}
                      onClick={() => copy(trade.contract_address, "contract")}
                    />
                  ) : null
                }
              />
              <Detail
                label="Signature"
                value={trade.signature ? shortAddress(trade.signature, 6) : "—"}
                action={
                  trade.signature ? (
                    <a
                      className="text-xs text-accent hover:underline"
                      href={`https://solscan.io/tx/${trade.signature}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Solscan
                    </a>
                  ) : null
                }
              />
            </dl>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function Detail({ label, value, action }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="flex items-center gap-2 font-medium">
        <span className="num">{value}</span>
        {action}
      </dd>
    </div>
  );
}

function CopyButton({ copied, onClick }) {
  return (
    <button type="button" onClick={onClick} className="text-muted hover:text-ink" aria-label="Copy">
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}
