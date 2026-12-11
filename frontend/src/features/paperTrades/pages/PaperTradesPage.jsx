import { useEffect, useState } from "react";
import { getPaperTrades } from "../api/paperTradeApi";
import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import PaperTradeCard from "../components/PaperTradeCard";
import { EmptyState, ErrorState, LoadingBlock, PageHeader } from "../../../shared/components/ui/States";

export default function PaperTradesPage() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getPaperTrades();
        if (!active) return;
        setTrades(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error("Failed to load paper trades", err);
        if (!active) return;
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Unable to load copy trades.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    const interval = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const readyToSign = trades.filter((trade) => trade.status === "READY_TO_SIGN").length;
  const confirmed = trades.filter((trade) => trade.status === "CONFIRMED").length;

  return (
    <DashboardLayout>
      <div className="rise space-y-6">
        <PageHeader
          title="Trades"
          description="Prepared copy trades waiting for your signature. Refreshing every few seconds."
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Total" value={trades.length} />
          <Stat label="Ready to sign" value={readyToSign} />
          <Stat label="Confirmed" value={confirmed} />
        </div>

        {loading ? (
          <LoadingBlock label="Loading trades" />
        ) : error ? (
          <ErrorState title="Couldn't load trades" body={error} />
        ) : trades.length === 0 ? (
          <EmptyState
            title="No copy trades yet"
            body="Track a wallet and turn on auto-copy. When that wallet buys, a trade shows up here for you to sign."
          />
        ) : (
          <div className="grid gap-3 xl:grid-cols-2">
            {trades.map((trade) => (
              <PaperTradeCard key={trade.id} trade={trade} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function Stat({ label, value }) {
  return (
    <div className="panel px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="num mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
