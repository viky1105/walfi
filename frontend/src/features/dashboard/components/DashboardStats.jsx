import { useEffect, useState } from "react";
import { getDashboardStats } from "../api/dashboardApi";
import StatCard from "./StatCard";
import { ErrorState } from "../../../shared/components/ui/States";

export default function DashboardStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  async function loadStats() {
    try {
      setError("");
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error(err);
      setError("Live stats are unavailable right now.");
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadStats();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (error) return <ErrorState title="Stats unavailable" body={error} onRetry={loadStats} />;

  if (!stats) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="panel h-[76px] animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Tracked wallets" value={stats.trackedWallets ?? "—"} />
      <StatCard title="Signals today" value={stats.signalsToday ?? "—"} />
      <StatCard title="Active alerts" value={stats.activeAlerts ?? "—"} />
      <StatCard title="Win rate" value={stats.winRate ?? "—"} />
    </div>
  );
}
