import { formatAmount } from "../../../shared/format";

export default function PortfolioStats({ trades }) {
  const totalPositions = trades.length;
  const openPositions = trades.filter((trade) => trade.status === "OPEN").length;
  const portfolioValue = trades.reduce((sum, trade) => {
    const value = Number(trade.buy_price) * Number(trade.amount);
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Stat label="Positions" value={totalPositions} />
      <Stat label="Open" value={openPositions} />
      <Stat label="Cost basis" value={formatAmount(portfolioValue, 2)} />
    </div>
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
