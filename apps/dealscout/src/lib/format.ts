export function formatCurrency(value: number): string {
  if (!isFinite(value)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, decimals = 1): string {
  if (!isFinite(value)) return "N/A";
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  if (!isFinite(value)) return "N/A";
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

export function formatMultiple(value: number): string {
  if (!isFinite(value)) return "N/A";
  return `${value.toFixed(1)}x`;
}
