import { useEffect, useState } from "react";
import { getPortfolio } from "../api/portfolioApi";
import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import PortfolioStats from "../components/PortfolioStats";
import PortfolioCard from "../components/PortfolioCard";
import { EmptyState, ErrorState, LoadingBlock, PageHeader } from "../../../shared/components/ui/States";

export default function PortfolioPage() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPortfolio() {
    try {
      setError("");
      const data = await getPortfolio();
      setTrades(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Couldn't load your positions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadPortfolio();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <DashboardLayout>
      <div className="rise space-y-6">
        <PageHeader
          title="Portfolio"
          description="Positions detected from copied and tracked activity. This is a record of what was bought, not a live mark-to-market."
        />
        {loading ? (
          <LoadingBlock label="Loading portfolio" />
        ) : error ? (
          <ErrorState body={error} onRetry={loadPortfolio} />
        ) : (
          <>
            <PortfolioStats trades={trades} />
            {trades.length === 0 ? (
              <EmptyState
                title="No positions yet"
                body="Positions show up after a tracked swap is recorded."
              />
            ) : (
              <div className="grid gap-3 xl:grid-cols-2">
                {trades.map((trade) => (
                  <PortfolioCard key={trade.id} trade={trade} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
