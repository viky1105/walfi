import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import ActivityCard from "./ActivityCard";
import { getRecentActivity } from "../api/activityApi";
import { useSocket } from "../../../shared/context/useSocket";
import { EmptyState, ErrorState, LoadingBlock } from "../../../shared/components/ui/States";

export default function ActivityFeed({ variant = "page" }) {
  const [activities, setActivities] = useState([]);
  const [isExpanded, setIsExpanded] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const socket = useSocket();
  const panel = variant === "panel";

  async function loadActivity() {
    try {
      setError("");
      const data = await getRecentActivity();
      setActivities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Couldn't load activity.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadActivity();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!socket) return undefined;

    const onActivity = () => {
      void loadActivity();
    };

    socket.on("wallet_activity", onActivity);
    return () => {
      socket.off("wallet_activity", onActivity);
    };
  }, [socket]);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className={panel ? "text-base font-semibold" : "text-[1.65rem] font-semibold tracking-tight"}>
            {panel ? "Activity" : "Wallet activity"}
          </h2>
          <p className="mt-1 text-sm text-muted">Swaps from wallets you track.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="btn btn-ghost h-9 px-3"
        >
          {isExpanded ? "Hide" : "Show"}
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded ? (
        loading ? (
          <LoadingBlock label="Loading activity" />
        ) : error ? (
          <ErrorState body={error} onRetry={loadActivity} />
        ) : activities.length === 0 ? (
          <EmptyState
            title="No swaps yet"
            body="When a tracked wallet trades, it shows up here within a few seconds."
          />
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )
      ) : null}
    </section>
  );
}
