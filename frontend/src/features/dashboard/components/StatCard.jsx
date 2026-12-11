export default function StatCard({ title, value }) {
  return (
    <div className="panel px-4 py-3.5">
      <p className="text-xs text-muted">{title}</p>
      <p className="num mt-1 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}
