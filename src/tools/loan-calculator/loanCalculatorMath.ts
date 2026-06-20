import {
  calculateDurationMonths,
  isValidNumber,
  isWholeNumber,
  MONTHS_PER_YEAR,
  roundCurrency,
} from "../shared/financeMath";
import {
  addMonthsToYearMonth,
  formatMonthYear,
  getYearMonthDistance,
  isReasonableYearMonth,
  parseYearMonth,
} from "../shared/financeDate";
import type {
  LoanAnalysis,
  LoanComparison,
  LoanInputs,
  LoanMonthlyScheduleRow,
  LoanScenario,
  LoanTimingOption,
  LoanValidationErrors,
  LoanYearlyAggregate,
  NormalizedLoanInputs,
} from "./types";

const MAX_LOAN_MONTHS = 50 * MONTHS_PER_YEAR;
const BALANCE_EPSILON = 0.009;

export function analyzeLoanInputs(inputs: LoanInputs): LoanAnalysis {
  const baseErrors = validateBaseLoanInputs(inputs);

  if (hasErrors(baseErrors)) {
    return { errors: baseErrors, comparison: null };
  }

  const normalizedInputs = normalizeLoanInputs(inputs);
  const baseline = generateLoanScenario(normalizedInputs, false);
  const extraPaymentErrors = validateExtraPayments(normalizedInputs);

  if (hasErrors(extraPaymentErrors)) {
    return { errors: extraPaymentErrors, comparison: null };
  }

  const withExtras = generateLoanScenario(normalizedInputs, true);
  const interestSaved = roundCurrency(
    Math.max(0, baseline.totalInterest - withExtras.totalInterest),
  );
  const comparison: LoanComparison = {
    baseline,
    withExtras,
    timingOptions: generateTimingOptions(normalizedInputs, baseline),
    loanAmount: normalizedInputs.loanAmount,
    upfrontFeeAmount: normalizedInputs.upfrontFeeAmount,
    startingEquityPercent:
      normalizedInputs.price > 0
        ? (normalizedInputs.downPayment / normalizedInputs.price) * 100
        : 0,
    interestSaved,
    timeSavedMonths: Math.max(0, baseline.payoffMonth - withExtras.payoffMonth),
  };

  return { errors: {}, comparison };
}

export function validateBaseLoanInputs(
  inputs: LoanInputs,
): LoanValidationErrors {
  const errors: LoanValidationErrors = {};
  const termTotalMonths = calculateDurationMonths(
    inputs.termYears,
    inputs.termMonths,
  );
  const firstPaymentDate = parseYearMonth(inputs.firstPaymentDate);
  const oneTimeExtraMonth = parseYearMonth(inputs.oneTimeExtraMonth);

  if (!isValidNumber(inputs.price)) {
    errors.price = "Enter a valid purchase price.";
  } else if (inputs.price < 0) {
    errors.price = "Purchase price cannot be negative.";
  } else if (inputs.price === 0) {
    errors.price = "Purchase price must be greater than zero.";
  }

  if (!isValidNumber(inputs.downPayment)) {
    errors.downPayment = "Enter a valid down payment.";
  } else if (inputs.downPayment < 0) {
    errors.downPayment = "Down payment cannot be negative.";
  } else if (isValidNumber(inputs.price) && inputs.downPayment > inputs.price) {
    errors.downPayment = "Down payment cannot exceed the purchase price.";
  } else if (isValidNumber(inputs.price) && inputs.downPayment === inputs.price) {
    errors.downPayment = "Loan amount must be greater than zero.";
  }

  if (!isValidNumber(inputs.annualPercentageRate)) {
    errors.annualPercentageRate = "Enter a valid APR.";
  } else if (inputs.annualPercentageRate < 0) {
    errors.annualPercentageRate = "APR cannot be negative.";
  } else if (inputs.annualPercentageRate >= 100) {
    errors.annualPercentageRate = "APR must be below 100%.";
  }

  if (
    !isValidNumber(inputs.termYears) ||
    !isValidNumber(inputs.termMonths) ||
    !isWholeNumber(inputs.termYears) ||
    !isWholeNumber(inputs.termMonths)
  ) {
    errors.term = "Term must use whole years and months.";
  } else if (inputs.termYears < 0 || inputs.termMonths < 0) {
    errors.term = "Term cannot be negative.";
  } else if (termTotalMonths <= 0) {
    errors.term = "Term must be at least one month.";
  } else if (termTotalMonths > MAX_LOAN_MONTHS) {
    errors.term = "Term cannot be longer than 50 years.";
  }

  if (!isValidNumber(inputs.upfrontFeeValue)) {
    errors.upfrontFee = "Enter a valid upfront fee.";
  } else if (inputs.upfrontFeeValue < 0) {
    errors.upfrontFee = "Upfront fee cannot be negative.";
  } else if (
    inputs.upfrontFeeMode === "percentage" &&
    inputs.upfrontFeeValue > 100
  ) {
    errors.upfrontFee = "Percentage fee cannot be more than 100%.";
  }

  if (!firstPaymentDate || !isReasonableYearMonth(firstPaymentDate)) {
    errors.firstPaymentDate = "Enter a valid first payment month.";
  }

  if (!isValidNumber(inputs.recurringExtraPrincipal)) {
    errors.recurringExtraPrincipal = "Enter a valid recurring extra payment.";
  } else if (inputs.recurringExtraPrincipal < 0) {
    errors.recurringExtraPrincipal = "Recurring extra cannot be negative.";
  }

  if (
    !isValidNumber(inputs.recurringExtraStartYear) ||
    !isWholeNumber(inputs.recurringExtraStartYear)
  ) {
    errors.recurringExtraStartYear = "Start year must be a whole number.";
  } else if (inputs.recurringExtraStartYear < 1) {
    errors.recurringExtraStartYear = "Start year must be Year 1 or later.";
  } else if (
    termTotalMonths > 0 &&
    inputs.recurringExtraStartYear > Math.ceil(termTotalMonths / MONTHS_PER_YEAR)
  ) {
    errors.recurringExtraStartYear = "Start year cannot be after the term ends.";
  }

  if (!isValidNumber(inputs.oneTimeExtraPrincipal)) {
    errors.oneTimeExtraPrincipal = "Enter a valid one-time extra payment.";
  } else if (inputs.oneTimeExtraPrincipal < 0) {
    errors.oneTimeExtraPrincipal = "One-time extra cannot be negative.";
  }

  if (inputs.oneTimeExtraPrincipal > 0) {
    if (!oneTimeExtraMonth || !isReasonableYearMonth(oneTimeExtraMonth)) {
      errors.oneTimeExtraMonth = "Enter a valid one-time payment month.";
    } else if (firstPaymentDate) {
      const oneTimeMonthNumber =
        getYearMonthDistance(firstPaymentDate, oneTimeExtraMonth) + 1;

      if (oneTimeMonthNumber < 1) {
        errors.oneTimeExtraMonth =
          "One-time extra cannot be before the first payment.";
      } else if (termTotalMonths > 0 && oneTimeMonthNumber > termTotalMonths) {
        errors.oneTimeExtraMonth =
          "One-time extra cannot be after the scheduled term.";
      }
    }
  }

  const invalidOverride = Object.entries(
    inputs.monthlyExtraPrincipalOverrides,
  ).find(([month, amount]) => {
    const parsedMonth = Number(month);

    return (
      !isWholeNumber(parsedMonth) ||
      parsedMonth < 1 ||
      !isValidNumber(amount) ||
      amount < 0
    );
  });

  if (invalidOverride) {
    errors.monthlyExtraPrincipalOverrides =
      "Monthly extra principal edits must be valid non-negative amounts.";
  }

  return errors;
}

export function generateLoanScenario(
  inputs: NormalizedLoanInputs,
  includeExtras: boolean,
): LoanScenario {
  const scheduledMonthlyPayment = calculateScheduledMonthlyPayment(
    inputs.loanAmount,
    inputs.annualPercentageRate,
    inputs.termTotalMonths,
  );
  const monthlyRate = inputs.annualPercentageRate / 100 / MONTHS_PER_YEAR;
  const rows: LoanMonthlyScheduleRow[] = [];
  let balance = inputs.loanAmount;
  let cumulativeInterest = 0;
  let cumulativeScheduledPrincipal = 0;
  let cumulativeExtraPrincipal = 0;

  for (
    let month = 1;
    month <= inputs.termTotalMonths && balance > BALANCE_EPSILON;
    month += 1
  ) {
    const startingBalance = roundCurrency(balance);
    const paymentDate = addMonthsToYearMonth(
      inputs.firstPaymentYearMonth,
      month - 1,
    );
    const interest = roundCurrency(startingBalance * monthlyRate);
    const remainingWithInterest = roundCurrency(startingBalance + interest);
    const isFinalScheduledMonth = month === inputs.termTotalMonths;
    const scheduledPayment = isFinalScheduledMonth
      ? remainingWithInterest
      : Math.min(scheduledMonthlyPayment, remainingWithInterest);
    const scheduledPrincipal = roundCurrency(
      Math.min(startingBalance, Math.max(0, scheduledPayment - interest)),
    );
    const balanceAfterScheduledPrincipal = roundCurrency(
      Math.max(0, startingBalance - scheduledPrincipal),
    );
    const requestedExtraPrincipal = includeExtras
      ? resolveRequestedExtraPrincipal(inputs, month)
      : 0;
    const extraPrincipal = roundCurrency(
      Math.min(requestedExtraPrincipal, balanceAfterScheduledPrincipal),
    );
    const endingBalance = roundCurrency(
      Math.max(0, balanceAfterScheduledPrincipal - extraPrincipal),
    );
    const totalPayment = roundCurrency(scheduledPayment + extraPrincipal);
    const yearIndex = Math.floor((month - 1) / MONTHS_PER_YEAR) + 1;
    const monthInYear = ((month - 1) % MONTHS_PER_YEAR) + 1;

    cumulativeInterest = roundCurrency(cumulativeInterest + interest);
    cumulativeScheduledPrincipal = roundCurrency(
      cumulativeScheduledPrincipal + scheduledPrincipal,
    );
    cumulativeExtraPrincipal = roundCurrency(
      cumulativeExtraPrincipal + extraPrincipal,
    );

    rows.push({
      month,
      label: `Year ${yearIndex}, Month ${monthInYear}`,
      yearIndex,
      paymentDate,
      paymentDateLabel: formatMonthYear(paymentDate),
      startingBalance,
      scheduledPayment: roundCurrency(scheduledPayment),
      interest,
      scheduledPrincipal,
      balanceAfterScheduledPrincipal,
      requestedExtraPrincipal,
      extraPrincipal,
      totalPayment,
      endingBalance,
      cumulativeInterest,
      cumulativeScheduledPrincipal,
      cumulativeExtraPrincipal,
    });

    balance = endingBalance;
  }

  const lastRow = rows[rows.length - 1];

  return {
    rows,
    yearlyAggregates: aggregateLoanRowsByYear(rows),
    scheduledMonthlyPayment,
    loanAmount: inputs.loanAmount,
    totalInterest: lastRow?.cumulativeInterest ?? 0,
    totalScheduledPrincipal: lastRow?.cumulativeScheduledPrincipal ?? 0,
    totalExtraPrincipal: lastRow?.cumulativeExtraPrincipal ?? 0,
    totalPaid: roundCurrency(
      rows.reduce((total, row) => total + row.totalPayment, 0),
    ),
    payoffMonth: lastRow?.month ?? 0,
    payoffDate: lastRow?.paymentDate ?? inputs.firstPaymentYearMonth,
    payoffDateLabel: lastRow?.paymentDateLabel ?? formatMonthYear(inputs.firstPaymentYearMonth),
  };
}

export function calculateScheduledMonthlyPayment(
  loanAmount: number,
  annualPercentageRate: number,
  termTotalMonths: number,
): number {
  if (termTotalMonths <= 0) {
    return 0;
  }

  const monthlyRate = annualPercentageRate / 100 / MONTHS_PER_YEAR;

  if (monthlyRate === 0) {
    return roundCurrency(loanAmount / termTotalMonths);
  }

  const discountFactor = 1 - (1 + monthlyRate) ** -termTotalMonths;

  return roundCurrency((loanAmount * monthlyRate) / discountFactor);
}

function normalizeLoanInputs(inputs: LoanInputs): NormalizedLoanInputs {
  const loanAmount = roundCurrency(inputs.price - inputs.downPayment);
  const termTotalMonths = calculateDurationMonths(
    inputs.termYears,
    inputs.termMonths,
  );
  const firstPaymentYearMonth = parseYearMonth(inputs.firstPaymentDate);
  const parsedOneTimeExtraMonth = parseYearMonth(inputs.oneTimeExtraMonth);
  const oneTimeExtraYearMonth =
    parsedOneTimeExtraMonth ?? firstPaymentYearMonth ?? { year: 2026, month: 7 };
  const oneTimeExtraMonthNumber =
    firstPaymentYearMonth && parsedOneTimeExtraMonth
      ? getYearMonthDistance(firstPaymentYearMonth, parsedOneTimeExtraMonth) + 1
      : 1;
  const upfrontFeeAmount =
    inputs.upfrontFeeMode === "percentage"
      ? roundCurrency((loanAmount * inputs.upfrontFeeValue) / 100)
      : roundCurrency(inputs.upfrontFeeValue);

  return {
    ...inputs,
    loanAmount,
    termTotalMonths,
    upfrontFeeAmount,
    firstPaymentYearMonth: firstPaymentYearMonth ?? { year: 2026, month: 7 },
    oneTimeExtraYearMonth,
    oneTimeExtraMonthNumber,
    recurringExtraStartMonth:
      (inputs.recurringExtraStartYear - 1) * MONTHS_PER_YEAR + 1,
  };
}

function validateExtraPayments(
  inputs: NormalizedLoanInputs,
): LoanValidationErrors {
  const errors: LoanValidationErrors = {};
  const recurringStartScenario = generateLoanScenario(
    { ...inputs, recurringExtraPrincipal: 0, oneTimeExtraPrincipal: 0 },
    false,
  );
  const recurringStartRow =
    recurringStartScenario.rows[inputs.recurringExtraStartMonth - 1];

  if (
    inputs.recurringExtraPrincipal > 0 &&
    recurringStartRow &&
    inputs.recurringExtraPrincipal >
      recurringStartRow.balanceAfterScheduledPrincipal + BALANCE_EPSILON
  ) {
    errors.recurringExtraPrincipal =
      "Recurring extra is larger than the balance left in its first active month.";
  }

  if (inputs.oneTimeExtraPrincipal <= 0) {
    return errors;
  }

  const recurringOnlyScenario = generateLoanScenario(
    { ...inputs, oneTimeExtraPrincipal: 0 },
    true,
  );
  const oneTimeRow =
    recurringOnlyScenario.rows[inputs.oneTimeExtraMonthNumber - 1];

  if (!oneTimeRow) {
    errors.oneTimeExtraMonth =
      "One-time extra happens after the loan is already paid off.";
  } else if (
    inputs.oneTimeExtraPrincipal >
    oneTimeRow.balanceAfterScheduledPrincipal + BALANCE_EPSILON
  ) {
    errors.oneTimeExtraPrincipal =
      "One-time extra is larger than the balance left that month.";
  }

  return errors;
}

function resolveRequestedExtraPrincipal(
  inputs: NormalizedLoanInputs,
  month: number,
): number {
  const monthlyOverride = inputs.monthlyExtraPrincipalOverrides[month];

  if (Number.isFinite(monthlyOverride)) {
    return roundCurrency(Math.max(0, monthlyOverride));
  }

  const recurringExtra =
    month >= inputs.recurringExtraStartMonth
      ? inputs.recurringExtraPrincipal
      : 0;
  const oneTimeExtra =
    month === inputs.oneTimeExtraMonthNumber ? inputs.oneTimeExtraPrincipal : 0;

  return roundCurrency(recurringExtra + oneTimeExtra);
}

function aggregateLoanRowsByYear(
  rows: LoanMonthlyScheduleRow[],
): LoanYearlyAggregate[] {
  const groupedRows = new Map<number, LoanMonthlyScheduleRow[]>();

  rows.forEach((row) => {
    const existingRows = groupedRows.get(row.yearIndex) ?? [];
    existingRows.push(row);
    groupedRows.set(row.yearIndex, existingRows);
  });

  return Array.from(groupedRows.entries()).map(([yearIndex, yearRows]) => {
    const firstRow = yearRows[0];
    const lastRow = yearRows[yearRows.length - 1];

    return {
      yearIndex,
      label: `Year ${yearIndex}`,
      paymentCount: yearRows.length,
      calendarYear: firstRow.paymentDate.year,
      startingBalance: firstRow.startingBalance,
      scheduledPayment: roundCurrency(
        yearRows.reduce((total, row) => total + row.scheduledPayment, 0),
      ),
      interest: roundCurrency(
        yearRows.reduce((total, row) => total + row.interest, 0),
      ),
      scheduledPrincipal: roundCurrency(
        yearRows.reduce((total, row) => total + row.scheduledPrincipal, 0),
      ),
      extraPrincipal: roundCurrency(
        yearRows.reduce((total, row) => total + row.extraPrincipal, 0),
      ),
      totalPayment: roundCurrency(
        yearRows.reduce((total, row) => total + row.totalPayment, 0),
      ),
      endingBalance: lastRow.endingBalance,
    };
  });
}

function generateTimingOptions(
  inputs: NormalizedLoanInputs,
  baseline: LoanScenario,
): LoanTimingOption[] {
  const maxStartYear = Math.ceil(inputs.termTotalMonths / MONTHS_PER_YEAR);

  return Array.from({ length: maxStartYear }, (_, index) => {
    const startYear = index + 1;
    const scenario = generateLoanScenario(
      {
        ...inputs,
        recurringExtraStartYear: startYear,
        recurringExtraStartMonth: (startYear - 1) * MONTHS_PER_YEAR + 1,
      },
      true,
    );

    return {
      startYear,
      interestSaved: roundCurrency(
        Math.max(0, baseline.totalInterest - scenario.totalInterest),
      ),
      timeSavedMonths: Math.max(0, baseline.payoffMonth - scenario.payoffMonth),
      payoffDateLabel: scenario.payoffDateLabel,
    };
  });
}

function hasErrors(errors: LoanValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}
