export default function AnalyticsCard({ title, value }) {
  return (
    <div className="panel px-4 py-3.5">
      <p className="text-xs text-muted">{title}</p>
      <h2 className="num mt-1 text-2xl font-semibold tracking-tight">{value}</h2>
    </div>
  );
}
