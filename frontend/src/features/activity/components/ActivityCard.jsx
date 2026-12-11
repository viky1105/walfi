import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatAmount } from "../../../shared/format";

export default function ActivityCard({ activity }) {
  const isBuy = activity.side === "BUY";
  const date = activity.created_at ? new Date(activity.created_at) : null;
  const time =
    date && !Number.isNaN(date.getTime())
      ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "—";

  return (
    <article className="panel p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isBuy ? "bg-good/15 text-good" : "bg-bad/15 text-bad"
            }`}
          >
            {isBuy ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{activity.token_symbol || "Token"}</h3>
            <p className="truncate text-xs text-muted">
              {activity.tracked_wallets?.nickname || "Tracked wallet"}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            isBuy ? "bg-good/15 text-good" : "bg-bad/15 text-bad"
          }`}
        >
          {activity.side || "—"}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Info label="Amount" value={formatAmount(activity.amount)} />
        <Info label="Price" value={`${formatAmount(activity.price)} SOL`} />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-good" />
          Live
        </span>
        <span>{time}</span>
      </div>
    </article>
  );
}

function Info({ label, value }) {
  return (
    <div className="inset px-3 py-2">
      <p className="text-[11px] text-faint">{label}</p>
      <p className="num mt-0.5 text-sm font-semibold">{value}</p>
    </div>
  );
}
