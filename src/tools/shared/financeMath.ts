export const MONTHS_PER_YEAR = 12;
export const DAYS_PER_YEAR = 365;

export function calculateDurationMonths(years: number, months: number): number {
  return Math.max(0, Math.round(safeNonNegativeNumber(years) * MONTHS_PER_YEAR + safeNonNegativeNumber(months)));
}

export function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }

  return value;
}

export function safeNonNegativeNumber(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }

  return value;
}

export function isValidNumber(value: number): boolean {
  return Number.isFinite(value);
}

export function isWholeNumber(value: number): boolean {
  return Number.isInteger(value);
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
