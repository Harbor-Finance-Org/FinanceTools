import { MONTHS_PER_YEAR } from "./financeMath";
import type { YearMonth, YearMonthString } from "./financeTypes";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function parseYearMonth(value: YearMonthString): YearMonth | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return null;
  }

  return { year, month };
}

export function formatYearMonthInput(yearMonth: YearMonth): YearMonthString {
  return `${yearMonth.year}-${String(yearMonth.month).padStart(2, "0")}`;
}

export function formatMonthYear(yearMonth: YearMonth): string {
  return `${MONTH_LABELS[yearMonth.month - 1]} ${yearMonth.year}`;
}

export function addMonthsToYearMonth(
  start: YearMonth,
  monthOffset: number,
): YearMonth {
  const zeroBasedMonth = start.month - 1 + monthOffset;
  const year = start.year + Math.floor(zeroBasedMonth / MONTHS_PER_YEAR);
  const month = ((zeroBasedMonth % MONTHS_PER_YEAR) + MONTHS_PER_YEAR) % MONTHS_PER_YEAR + 1;

  return { year, month };
}

export function getYearMonthDistance(
  start: YearMonth,
  end: YearMonth,
): number {
  return (end.year - start.year) * MONTHS_PER_YEAR + (end.month - start.month);
}

export function isReasonableYearMonth(yearMonth: YearMonth): boolean {
  return yearMonth.year >= 1900 && yearMonth.year <= 2200;
}
