export default function ScoreBadge({ score }) {
  if (score == null || Number.isNaN(Number(score))) return null;

  let tone = "bg-bad/15 text-bad";
  if (score >= 90) tone = "bg-good/15 text-good";
  else if (score >= 75) tone = "bg-warn/15 text-warn";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      Score {score}
    </span>
  );
}
