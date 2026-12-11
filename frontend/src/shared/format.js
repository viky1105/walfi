export function shortAddress(value, size = 4) {
  if (!value) return "";
  if (value.length <= size * 2 + 2) return value;
  return `${value.slice(0, size)}…${value.slice(-size)}`;
}

export function formatAmount(value, digits = 6) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export async function copyText(value) {
  await navigator.clipboard.writeText(value);
}
