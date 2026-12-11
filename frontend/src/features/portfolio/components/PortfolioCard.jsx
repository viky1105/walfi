import { useNavigate } from "react-router-dom";
import { formatAmount } from "../../../shared/format";

export default function PortfolioCard({ trade }) {
  const value = Number(trade.buy_price) * Number(trade.amount);
  const navigate = useNavigate();
  const open = trade.status === "OPEN";

  return (
    <article className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">
            {trade.token_symbol || trade.symbol || "Unknown token"}
          </h2>
          <p className="mt-0.5 text-xs text-muted">{trade.status || "Unknown"}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            open ? "bg-good/15 text-good" : "bg-white/5 text-muted"
          }`}
        >
          {trade.status || "—"}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Metric label="Size" value={formatAmount(trade.amount)} />
        <Metric label="Buy price" value={formatAmount(trade.buy_price)} />
      </div>
      <div className="inset mt-2 px-3 py-2">
        <p className="text-[11px] text-faint">Cost</p>
        <p className="num mt-0.5 text-sm font-semibold">{formatAmount(value, 2)}</p>
      </div>
      <button
        type="button"
        onClick={() => navigate(`/dashboard/portfolio/${trade.id}`)}
        className="btn btn-ghost mt-4 w-full"
      >
        View position
      </button>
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
