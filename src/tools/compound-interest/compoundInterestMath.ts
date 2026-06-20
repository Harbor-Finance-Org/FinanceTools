import type {
  CompoundFrequency,
  CompoundInterestInputs,
  CompoundInterestResult,
  ContributionFrequency,
  MonthlyScheduleRow,
} from "./types";
import {
  calculateDurationMonths,
  clampNonNegative,
  DAYS_PER_YEAR,
  MONTHS_PER_YEAR,
} from "../shared/financeMath";

const MAX_MONTHS = 100 * MONTHS_PER_YEAR;
const AVERAGE_DAYS_PER_MONTH = DAYS_PER_YEAR / MONTHS_PER_YEAR;

export function generateMonthlySchedule(
  inputs: CompoundInterestInputs,
): CompoundInterestResult {
  const totalMonths = calculateTotalMonths(inputs.years, inputs.months);
  const monthlyRate = convertAprToMonthlyRate(
    inputs.annualPercentageRate,
    inputs.compoundFrequency,
  );
  const rows: MonthlyScheduleRow[] = [];
  let balance = clampNonNegative(inputs.initialAmount);
  let cumulativeContributions = 0;
  let cumulativeInterest = 0;

  for (let month = 1; month <= Math.min(totalMonths, MAX_MONTHS); month += 1) {
    const startingBalance = balance;
    const contribution = resolveMonthlyContribution(inputs, month);
    const balanceAfterContribution = startingBalance + contribution;
    const interestEarned = balanceAfterContribution * monthlyRate;
    const endingBalance = balanceAfterContribution + interestEarned;

    cumulativeContributions += contribution;
    cumulativeInterest += interestEarned;
    balance = endingBalance;

    rows.push({
      month,
      label: formatMonthLabel(month),
      startingBalance,
      contribution,
      interestEarned,
      endingBalance,
      cumulativeContributions,
      cumulativeInterest,
    });
  }

  return {
    rows,
    finalAmount: balance,
    totalContributions: cumulativeContributions,
    totalInterestEarned: balance - clampNonNegative(inputs.initialAmount) - cumulativeContributions,
    cumulativeInterest,
  };
}

export function calculateTotalMonths(years: number, months: number): number {
  return calculateDurationMonths(years, months);
}

export function convertAprToMonthlyRate(
  annualPercentageRate: number,
  compoundFrequency: CompoundFrequency,
): number {
  const annualRate = annualPercentageRate / 100;

  if (annualRate <= 0) {
    return 0;
  }

  const periodsPerYear = getCompoundingPeriodsPerYear(compoundFrequency);

  return (1 + annualRate / periodsPerYear) ** (periodsPerYear / MONTHS_PER_YEAR) - 1;
}

export function getCompoundingPeriodsPerYear(
  compoundFrequency: CompoundFrequency,
): number {
  switch (compoundFrequency) {
    case "daily":
      return DAYS_PER_YEAR;
    case "monthly":
      return MONTHS_PER_YEAR;
    case "quarterly":
      return 4;
    case "annually":
      return 1;
  }
}

export function resolveMonthlyContribution(
  inputs: CompoundInterestInputs,
  month: number,
): number {
  const customContribution = inputs.monthlyContributionOverrides[month];

  if (Number.isFinite(customContribution)) {
    return clampNonNegative(customContribution);
  }

  return calculateRecurringMonthlyContribution(
    inputs.contributionAmount,
    inputs.contributionFrequency,
    month,
  );
}

export function calculateRecurringMonthlyContribution(
  contributionAmount: number,
  contributionFrequency: ContributionFrequency,
  month: number,
): number {
  const safeContributionAmount = clampNonNegative(contributionAmount);

  switch (contributionFrequency) {
    case "none":
      return 0;
    case "daily":
      // The app does not ask for a calendar start date, so daily contributions
      // are grouped into an average month before monthly interest is applied.
      return safeContributionAmount * AVERAGE_DAYS_PER_MONTH;
    case "monthly":
      return safeContributionAmount;
    case "annually":
      return month % MONTHS_PER_YEAR === 1 ? safeContributionAmount : 0;
  }
}

function formatMonthLabel(month: number): string {
  const year = Math.floor((month - 1) / MONTHS_PER_YEAR) + 1;
  const monthInYear = ((month - 1) % MONTHS_PER_YEAR) + 1;

  return `Year ${year}, Month ${monthInYear}`;
}
