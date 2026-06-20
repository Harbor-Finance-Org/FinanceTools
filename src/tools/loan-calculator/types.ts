import type {
  FeeMode,
  MonthlyContributionOverrides,
  YearMonth,
  YearMonthString,
} from "../shared/financeTypes";

export type LoanInputs = {
  price: number;
  downPayment: number;
  annualPercentageRate: number;
  termYears: number;
  termMonths: number;
  upfrontFeeMode: FeeMode;
  upfrontFeeValue: number;
  firstPaymentDate: YearMonthString;
  recurringExtraPrincipal: number;
  recurringExtraStartYear: number;
  oneTimeExtraPrincipal: number;
  oneTimeExtraMonth: YearMonthString;
  monthlyExtraPrincipalOverrides: MonthlyContributionOverrides;
};

export type LoanValidationKey =
  | "price"
  | "downPayment"
  | "annualPercentageRate"
  | "term"
  | "upfrontFee"
  | "firstPaymentDate"
  | "recurringExtraPrincipal"
  | "recurringExtraStartYear"
  | "oneTimeExtraPrincipal"
  | "oneTimeExtraMonth"
  | "monthlyExtraPrincipalOverrides";

export type LoanValidationErrors = Partial<Record<LoanValidationKey, string>>;

export type NormalizedLoanInputs = LoanInputs & {
  loanAmount: number;
  termTotalMonths: number;
  upfrontFeeAmount: number;
  firstPaymentYearMonth: YearMonth;
  oneTimeExtraYearMonth: YearMonth;
  oneTimeExtraMonthNumber: number;
  recurringExtraStartMonth: number;
};

export type LoanMonthlyScheduleRow = {
  month: number;
  label: string;
  yearIndex: number;
  paymentDate: YearMonth;
  paymentDateLabel: string;
  startingBalance: number;
  scheduledPayment: number;
  interest: number;
  scheduledPrincipal: number;
  balanceAfterScheduledPrincipal: number;
  requestedExtraPrincipal: number;
  extraPrincipal: number;
  totalPayment: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativeScheduledPrincipal: number;
  cumulativeExtraPrincipal: number;
};

export type LoanYearlyAggregate = {
  yearIndex: number;
  label: string;
  paymentCount: number;
  calendarYear: number;
  startingBalance: number;
  scheduledPayment: number;
  interest: number;
  scheduledPrincipal: number;
  extraPrincipal: number;
  totalPayment: number;
  endingBalance: number;
};

export type LoanScenario = {
  rows: LoanMonthlyScheduleRow[];
  yearlyAggregates: LoanYearlyAggregate[];
  scheduledMonthlyPayment: number;
  loanAmount: number;
  totalInterest: number;
  totalScheduledPrincipal: number;
  totalExtraPrincipal: number;
  totalPaid: number;
  payoffMonth: number;
  payoffDate: YearMonth;
  payoffDateLabel: string;
};

export type LoanTimingOption = {
  startYear: number;
  interestSaved: number;
  timeSavedMonths: number;
  payoffDateLabel: string;
};

export type LoanComparison = {
  baseline: LoanScenario;
  withExtras: LoanScenario;
  timingOptions: LoanTimingOption[];
  loanAmount: number;
  upfrontFeeAmount: number;
  startingEquityPercent: number;
  interestSaved: number;
  timeSavedMonths: number;
};

export type LoanAnalysis = {
  errors: LoanValidationErrors;
  comparison: LoanComparison | null;
};
