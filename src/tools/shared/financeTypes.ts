export type ContributionFrequency = "none" | "daily" | "monthly" | "annually";

export type CompoundFrequency = "daily" | "monthly" | "quarterly" | "annually";

export type MonthlyContributionOverrides = Record<number, number>;

export type FeeMode = "fixed" | "percentage";

export type YearMonthString = string;

export type YearMonth = {
  year: number;
  month: number;
};

export type CurrencyFormatter = (value: number) => string;
