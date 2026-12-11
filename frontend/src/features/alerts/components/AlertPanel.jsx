import { useEffect, useState } from "react";
import { getAlerts } from "../api/alertApi";
import { EmptyState, ErrorState } from "../../../shared/components/ui/States";

export default function AlertPanel() {
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadAlerts() {
    try {
      setError("");
      const data = await getAlerts();
      setAlerts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Couldn't load alerts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadAlerts();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="panel p-4">
      <h2 className="text-base font-semibold">Alerts</h2>
      <p className="mt-1 text-sm text-muted">Signals from the wallets you follow.</p>
      <div className="mt-4">
        {loading ? (
          <div className="h-16 animate-pulse rounded-xl bg-white/5" />
        ) : error ? (
          <ErrorState body={error} onRetry={loadAlerts} />
        ) : alerts.length === 0 ? (
          <EmptyState title="No alerts yet" body="New swaps from tracked wallets will be listed here." />
        ) : (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div key={alert.id} className="inset px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold">{alert.title}</h3>
                  {!alert.is_read ? (
                    <span className="rounded-full bg-good/15 px-2 py-0.5 text-[11px] font-semibold text-good">
                      New
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-muted">{alert.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
