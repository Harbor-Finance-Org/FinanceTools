import type {
  CompoundFrequency,
  ContributionFrequency,
  MonthlyContributionOverrides,
} from "../shared/financeTypes";

export type {
  CompoundFrequency,
  ContributionFrequency,
  MonthlyContributionOverrides,
} from "../shared/financeTypes";

export type CompoundInterestInputs = {
  initialAmount: number;
  annualPercentageRate: number;
  contributionAmount: number;
  contributionFrequency: ContributionFrequency;
  compoundFrequency: CompoundFrequency;
  years: number;
  months: number;
  monthlyContributionOverrides: MonthlyContributionOverrides;
};

export type MonthlyScheduleRow = {
  month: number;
  label: string;
  startingBalance: number;
  contribution: number;
  interestEarned: number;
  endingBalance: number;
  cumulativeContributions: number;
  cumulativeInterest: number;
};

export type CompoundInterestResult = {
  rows: MonthlyScheduleRow[];
  finalAmount: number;
  totalContributions: number;
  totalInterestEarned: number;
  cumulativeInterest: number;
};
