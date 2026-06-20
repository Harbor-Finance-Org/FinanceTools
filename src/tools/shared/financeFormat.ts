import type { CurrencyFormatter } from "./financeTypes";

export function formatMoney(
  value: number,
  formatCurrency: CurrencyFormatter,
): string {
  return formatCurrency(value);
}

export function formatSignedMoney(
  value: number,
  formatCurrency: CurrencyFormatter,
): string {
  if (value > 0) {
    return `+${formatCurrency(value)}`;
  }

  return formatCurrency(value);
}

export function formatPercent(
  value: number,
  maximumFractionDigits = 2,
): string {
  return `${new Intl.NumberFormat(undefined, {
    maximumFractionDigits,
  }).format(value)}%`;
}

export function formatDuration(totalMonths: number): string {
  const roundedMonths = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(roundedMonths / 12);
  const months = roundedMonths % 12;

  if (years === 0) {
    return `${months}m`;
  }

  if (months === 0) {
    return `${years}y`;
  }

  return `${years}y ${months}m`;
}
