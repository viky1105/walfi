import { useEffect, useState } from "react";
import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import { getAnalytics } from "../api/analyticsApi";
import AnalyticsCard from "../components/AnalyticsCard";
import { ErrorState, LoadingBlock, PageHeader } from "../../../shared/components/ui/States";
import { formatAmount } from "../../../shared/format";

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setError("");
      const data = await getAnalytics();
      setStats(data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Couldn't load analytics.");
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadAnalytics();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <DashboardLayout>
      <div className="rise">
        <PageHeader
          title="Analytics"
          description="A count of recorded trades and volume. These numbers come from your account, not a public leaderboard."
        />
        {error ? (
          <ErrorState body={error} onRetry={loadAnalytics} />
        ) : !stats ? (
          <LoadingBlock label="Loading analytics" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <AnalyticsCard title="Total trades" value={stats.totalTrades ?? "—"} />
            <AnalyticsCard title="Open positions" value={stats.openPositions ?? "—"} />
            <AnalyticsCard title="Closed positions" value={stats.closedPositions ?? "—"} />
            <AnalyticsCard
              title="Total volume"
              value={Number.isFinite(Number(stats.totalVolume)) ? formatAmount(stats.totalVolume, 2) : "—"}
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
