import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownToLine, ArrowLeft, RotateCcw } from "lucide-react";
import { useCurrency } from "../../app/CurrencyContext";
import { Field } from "../../components/Field";
import {
  MonthInput,
  NumberInput,
  SelectInput,
} from "../../components/FormControls";
import {
  MonthlyBreakdownTable,
  type MonthlyBreakdownTableColumn,
} from "../../components/MonthlyBreakdownTable";
import {
  formatDuration,
  formatPercent,
} from "../shared/financeFormat";
import { analyzeLoanInputs } from "./loanCalculatorMath";
import type {
  LoanComparison,
  LoanInputs,
  LoanValidationErrors,
} from "./types";

const defaultInputs: LoanInputs = {
  price: 2_900_000,
  downPayment: 290_000,
  annualPercentageRate: 10.5,
  termYears: 20,
  termMonths: 0,
  upfrontFeeMode: "fixed",
  upfrontFeeValue: 0,
  firstPaymentDate: "2026-07",
  recurringExtraPrincipal: 4_000,
  recurringExtraStartYear: 1,
  oneTimeExtraPrincipal: 0,
  oneTimeExtraMonth: "2027-07",
  monthlyExtraPrincipalOverrides: {},
};

const INTEREST_COLOR = "#F59E0B";
const PRINCIPAL_COLOR = "#0F766E";
const EXTRA_COLOR = "#5EEAD4";
const BASELINE_COLOR = "#94A3B8";

export function LoanCalculatorPage() {
  const [inputs, setInputs] = useState<LoanInputs>(defaultInputs);
  const {
    currencyCode,
    formatCurrency,
    formatCompactCurrency,
  } = useCurrency();
  const loanAnalysis = useMemo(() => analyzeLoanInputs(inputs), [inputs]);
  const comparison = loanAnalysis.comparison;
  const loanAmountPreview = Math.max(
    0,
    Number.isFinite(inputs.price - inputs.downPayment)
      ? inputs.price - inputs.downPayment
      : 0,
  );

  function updateInput<Key extends keyof LoanInputs>(
    key: Key,
    value: LoanInputs[Key],
  ) {
    setInputs((currentInputs) => ({
      ...currentInputs,
      [key]: value,
    }));
  }

  function updateMonthlyExtraPrincipal(month: number, value: number) {
    setInputs((currentInputs) => ({
      ...currentInputs,
      monthlyExtraPrincipalOverrides: {
        ...currentInputs.monthlyExtraPrincipalOverrides,
        [month]: Math.max(0, Number.isFinite(value) ? value : 0),
      },
    }));
  }

  function fillDownMonthlyExtraPrincipal(
    startMonth: number,
    value: number,
    visibleRows: LoanBreakdownRow[],
  ) {
    const sanitizedValue = Math.max(0, Number.isFinite(value) ? value : 0);

    setInputs((currentInputs: LoanInputs) => {
      const monthlyExtraPrincipalOverrides = {
        ...currentInputs.monthlyExtraPrincipalOverrides,
      };

      visibleRows
        .filter((row) => row.month >= startMonth)
        .forEach((row) => {
          monthlyExtraPrincipalOverrides[row.month] = sanitizedValue;
        });

      return {
        ...currentInputs,
        monthlyExtraPrincipalOverrides,
      };
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <Link
        to="/"
        className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-muted-ink transition hover:bg-white hover:text-ink focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Tools
      </Link>

      <LoanInputPanel
        inputs={inputs}
        errors={loanAnalysis.errors}
        currencyCode={currencyCode}
        loanAmountPreview={loanAmountPreview}
        regularPayment={comparison?.baseline.scheduledMonthlyPayment ?? 0}
        startingEquityPercent={comparison?.startingEquityPercent ?? 0}
        onReset={() => setInputs(defaultInputs)}
        onChange={updateInput}
      />

      {comparison ? (
        <>
          <ResultSummary
            comparison={comparison}
            formatCurrency={formatCurrency}
          />

          <section className="grid gap-5 xl:grid-cols-2">
            <PaymentAnatomyChart
              comparison={comparison}
              formatCurrency={formatCurrency}
              formatCompactCurrency={formatCompactCurrency}
            />
            <BalanceComparisonChart
              comparison={comparison}
              formatCurrency={formatCurrency}
              formatCompactCurrency={formatCompactCurrency}
            />
          </section>

          <TimingSection
            comparison={comparison}
            selectedStartYear={inputs.recurringExtraStartYear}
            recurringExtraPrincipal={inputs.recurringExtraPrincipal}
            formatCurrency={formatCurrency}
            formatCompactCurrency={formatCompactCurrency}
          />

          <LoanBreakdownTable
            comparison={comparison}
            formatCurrency={formatCurrency}
            currencyCode={currencyCode}
            onExtraPrincipalChange={updateMonthlyExtraPrincipal}
            onFillDownExtraPrincipal={fillDownMonthlyExtraPrincipal}
          />
        </>
      ) : (
        <ValidationSummary errors={loanAnalysis.errors} />
      )}

      <p className="text-sm leading-6 text-muted-ink">
        Early loan payments are mostly interest because the balance is still
        large. Extra principal reduces the balance immediately, which lowers
        future interest and can pull the payoff date forward.
      </p>
    </div>
  );
}

type LoanInputPanelProps = {
  inputs: LoanInputs;
  errors: LoanValidationErrors;
  currencyCode: string;
  loanAmountPreview: number;
  regularPayment: number;
  startingEquityPercent: number;
  onReset: () => void;
  onChange: <Key extends keyof LoanInputs>(
    key: Key,
    value: LoanInputs[Key],
  ) => void;
};

function LoanInputPanel({
  inputs,
  errors,
  currencyCode,
  loanAmountPreview,
  regularPayment,
  startingEquityPercent,
  onReset,
  onChange,
}: LoanInputPanelProps) {
  return (
    <section className="overflow-hidden rounded-[22px] border border-white/80 bg-white/90 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-4 bg-[#050816] px-5 py-6 text-white sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#5EEAD4]">
            Your loan
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
            Adjust the numbers
          </h1>
          <p className="mt-2 text-sm leading-6 text-white/72">
            Every result below updates as you type.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm shadow-control">
            <p className="text-white/64">Starting equity</p>
            <p className="mt-1 text-lg font-semibold text-white">
              {formatPercent(startingEquityPercent, 1)}
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#5EEAD4] focus:ring-offset-2 focus:ring-offset-[#050816]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-3">
        <InputGroup number={1} title="Purchase">
          <Field label="Price" error={errors.price}>
            <NumberInput
              value={inputs.price}
              min={0}
              step={10_000}
              prefix="$"
              suffix={currencyCode}
              onChange={(value) => onChange("price", value)}
            />
          </Field>
          <Field label="Down payment" error={errors.downPayment}>
            <NumberInput
              value={inputs.downPayment}
              min={0}
              step={10_000}
              prefix="$"
              suffix={currencyCode}
              onChange={(value) => onChange("downPayment", value)}
            />
          </Field>
          <Field label="Loan amount" helperText="Price minus down payment.">
            <NumberInput
              value={loanAmountPreview}
              prefix="$"
              suffix={currencyCode}
              readOnly
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[150px_minmax(0,1fr)]">
            <Field label="Upfront fee type">
              <SelectInput
                value={inputs.upfrontFeeMode}
                onChange={(value) =>
                  onChange(
                    "upfrontFeeMode",
                    value as LoanInputs["upfrontFeeMode"],
                  )
                }
                options={[
                  { label: "Fixed", value: "fixed" },
                  { label: "Percent", value: "percentage" },
                ]}
              />
            </Field>
            <Field label="Upfront fee" error={errors.upfrontFee}>
              <NumberInput
                value={inputs.upfrontFeeValue}
                min={0}
                step={inputs.upfrontFeeMode === "percentage" ? 0.1 : 500}
                prefix={inputs.upfrontFeeMode === "fixed" ? "$" : undefined}
                suffix={
                  inputs.upfrontFeeMode === "percentage"
                    ? "%"
                    : currencyCode
                }
                onChange={(value) => onChange("upfrontFeeValue", value)}
              />
            </Field>
          </div>
        </InputGroup>

        <InputGroup number={2} title="Loan terms">
          <Field
            label="Annual interest rate"
            helperText="APR divided by 12 for monthly interest."
            error={errors.annualPercentageRate}
          >
            <NumberInput
              value={inputs.annualPercentageRate}
              min={0}
              step={0.1}
              suffix="%"
              onChange={(value) => onChange("annualPercentageRate", value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Term years" error={errors.term}>
              <NumberInput
                value={inputs.termYears}
                min={0}
                step={1}
                suffix="years"
                onChange={(value) => onChange("termYears", value)}
              />
            </Field>
            <Field label="Term months">
              <NumberInput
                value={inputs.termMonths}
                min={0}
                step={1}
                suffix="months"
                onChange={(value) => onChange("termMonths", value)}
              />
            </Field>
          </div>
          <Field label="First payment month" error={errors.firstPaymentDate}>
            <MonthInput
              value={inputs.firstPaymentDate}
              onChange={(value) => onChange("firstPaymentDate", value)}
            />
          </Field>
          <Field label="Regular payment" helperText="Baseline scheduled payment.">
            <NumberInput
              value={regularPayment}
              prefix="$"
              suffix={currencyCode}
              readOnly
            />
          </Field>
        </InputGroup>

        <InputGroup number={3} title="Extra principal">
          <Field
            label="Extra each month"
            helperText="Applied directly to principal."
            error={errors.recurringExtraPrincipal}
          >
            <NumberInput
              value={inputs.recurringExtraPrincipal}
              min={0}
              step={500}
              prefix="$"
              suffix={currencyCode}
              onChange={(value) =>
                onChange("recurringExtraPrincipal", value)
              }
            />
          </Field>
          <Field
            label="Start monthly extras in year"
            error={errors.recurringExtraStartYear}
          >
            <NumberInput
              value={inputs.recurringExtraStartYear}
              min={1}
              step={1}
              prefix="Year"
              onChange={(value) =>
                onChange("recurringExtraStartYear", value)
              }
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Field
              label="One-time extra"
              error={errors.oneTimeExtraPrincipal}
            >
              <NumberInput
                value={inputs.oneTimeExtraPrincipal}
                min={0}
                step={500}
                prefix="$"
                suffix={currencyCode}
                onChange={(value) =>
                  onChange("oneTimeExtraPrincipal", value)
                }
              />
            </Field>
            <Field label="Payment month" error={errors.oneTimeExtraMonth}>
              <MonthInput
                value={inputs.oneTimeExtraMonth}
                onChange={(value) => onChange("oneTimeExtraMonth", value)}
              />
            </Field>
          </div>
        </InputGroup>
      </div>
    </section>
  );
}

function InputGroup({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#CCFBF1] text-sm font-semibold text-[#0F766E]">
          {number}
        </span>
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function ResultSummary({
  comparison,
  formatCurrency,
}: {
  comparison: LoanComparison;
  formatCurrency: (value: number) => string;
}) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
            Your result
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
            Small payments, long-term effect
          </h2>
        </div>
        <p className="text-sm font-medium text-muted-ink">
          Regular payment:{" "}
          <span className="font-semibold text-ink">
            {formatCurrency(comparison.baseline.scheduledMonthlyPayment)}
          </span>
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <InsightCard
          label="Interest saved"
          value={formatCurrency(comparison.interestSaved)}
          helper="Interest the lender never gets to charge."
          accent
        />
        <InsightCard
          label="Time saved"
          value={formatDuration(comparison.timeSavedMonths)}
          helper={`Paid off by ${comparison.withExtras.payoffDateLabel}.`}
          accent
        />
        <InsightCard
          label="Extra principal paid"
          value={formatCurrency(comparison.withExtras.totalExtraPrincipal)}
          helper="Every extra dollar goes directly toward the balance."
        />
        <InsightCard
          label="Base payoff"
          value={comparison.baseline.payoffDateLabel}
          helper={`${formatDuration(comparison.baseline.payoffMonth)} of payments.`}
        />
        <InsightCard
          label="Upfront fee"
          value={formatCurrency(comparison.upfrontFeeAmount)}
          helper="Shown separately; it does not increase the loan balance."
        />
        <InsightCard
          label="Interest without extras"
          value={formatCurrency(comparison.baseline.totalInterest)}
          helper="Your baseline cost of borrowing."
        />
        <InsightCard
          label="Interest with extras"
          value={formatCurrency(comparison.withExtras.totalInterest)}
          helper="After your selected principal payments."
        />
      </div>
    </section>
  );
}

function InsightCard({
  label,
  value,
  helper,
  accent = false,
}: {
  label: string;
  value: string;
  helper: string;
  accent?: boolean;
}) {
  return (
    <article
      className={`rounded-[18px] border p-5 shadow-control ${
        accent
          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
          : "border-white/75 bg-white/85"
      }`}
    >
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-ink">
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-normal text-ink">
        {value}
      </p>
      <p className="mt-2 text-sm leading-5 text-muted-ink">{helper}</p>
    </article>
  );
}

function PaymentAnatomyChart({
  comparison,
  formatCurrency,
  formatCompactCurrency,
}: {
  comparison: LoanComparison;
  formatCurrency: (value: number) => string;
  formatCompactCurrency: (value: number) => string;
}) {
  const data = comparison.withExtras.yearlyAggregates.map((year) => ({
    label: `Y${year.yearIndex}`,
    interest: year.interest,
    scheduledPrincipal: year.scheduledPrincipal,
    extraPrincipal: year.extraPrincipal,
  }));

  return (
    <ChartCard
      eyebrow="Payment anatomy"
      title="Early payments are mostly interest"
      description="Each bar is one year of payments. Interest is largest at the beginning because the lender charges it on a larger remaining balance."
    >
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#64748B", fontSize: 12 }}
              minTickGap={16}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#64748B", fontSize: 12 }}
              tickFormatter={(value) => formatCompactCurrency(Number(value))}
              width={78}
            />
            <Tooltip
              formatter={(value, name) => [
                formatCurrency(Number(value ?? 0)),
                anatomyLabel(String(name)),
              ]}
              contentStyle={tooltipStyle}
            />
            <Legend />
            <Bar
              dataKey="interest"
              name="Interest"
              stackId="payments"
              fill={INTEREST_COLOR}
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="scheduledPrincipal"
              name="Scheduled principal"
              stackId="payments"
              fill={PRINCIPAL_COLOR}
            />
            <Bar
              dataKey="extraPrincipal"
              name="Extra principal"
              stackId="payments"
              fill={EXTRA_COLOR}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyChart message="Add a valid term to see yearly payments." />
      )}
    </ChartCard>
  );
}

function BalanceComparisonChart({
  comparison,
  formatCurrency,
  formatCompactCurrency,
}: {
  comparison: LoanComparison;
  formatCurrency: (value: number) => string;
  formatCompactCurrency: (value: number) => string;
}) {
  const data = buildBalanceChartData(comparison);

  return (
    <ChartCard
      eyebrow="Balance over time"
      title="Extra principal creates distance"
      description="Both loans start in the same place. The gap is balance you no longer owe, so future interest cannot be charged on it."
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#64748B", fontSize: 12 }}
            minTickGap={24}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#64748B", fontSize: 12 }}
            tickFormatter={(value) => formatCompactCurrency(Number(value))}
            width={78}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value ?? 0)),
              name === "withExtras" ? "With extras" : "Without extras",
            ]}
            contentStyle={tooltipStyle}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="withExtras"
            name="With extras"
            stroke={PRINCIPAL_COLOR}
            strokeWidth={3}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="withoutExtras"
            name="Without extras"
            stroke={BASELINE_COLOR}
            strokeWidth={3}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function TimingSection({
  comparison,
  selectedStartYear,
  recurringExtraPrincipal,
  formatCurrency,
  formatCompactCurrency,
}: {
  comparison: LoanComparison;
  selectedStartYear: number;
  recurringExtraPrincipal: number;
  formatCurrency: (value: number) => string;
  formatCompactCurrency: (value: number) => string;
}) {
  const selectedOption =
    comparison.timingOptions.find(
      (option) => option.startYear === selectedStartYear,
    ) ?? comparison.timingOptions[0];
  const nextOption = comparison.timingOptions.find(
    (option) => option.startYear === selectedStartYear + 1,
  );
  const data = comparison.timingOptions.map((option) => ({
    ...option,
    label: `Y${option.startYear}`,
  }));

  return (
    <section className="rounded-[22px] border border-white/80 bg-white/85 p-5 shadow-panel backdrop-blur">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
            Timing
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-ink">
            Starting earlier saves more
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-ink">
            The same extra principal matters more when it is paid while the
            balance is high. Waiting gives interest more months to compound
            against you.
          </p>
          <div className="mt-5 h-[280px]">
            {recurringExtraPrincipal > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    minTickGap={16}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={(value) =>
                      formatCompactCurrency(Number(value))
                    }
                    width={78}
                  />
                  <Tooltip
                    formatter={(value, name, item) => {
                      const payload = item.payload as {
                        timeSavedMonths: number;
                        payoffDateLabel: string;
                      };

                      return [
                        `${formatCurrency(Number(value ?? 0))} saved, ${formatDuration(
                          payload.timeSavedMonths,
                        )} faster`,
                        name === "interestSaved"
                          ? `Payoff ${payload.payoffDateLabel}`
                          : String(name),
                      ];
                    }}
                    contentStyle={tooltipStyle}
                  />
                  <Bar dataKey="interestSaved" name="Interest saved" radius={[4, 4, 0, 0]}>
                    {data.map((option) => (
                        <Cell
                        key={option.startYear}
                        fill={
                          option.startYear === selectedStartYear
                            ? PRINCIPAL_COLOR
                            : EXTRA_COLOR
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="Add a recurring extra payment to compare start years." />
            )}
          </div>
        </div>

        <div className="grid content-start gap-3">
          <TimingMetric
            label={`Start in Year ${selectedOption?.startYear ?? selectedStartYear}`}
            value={formatCurrency(selectedOption?.interestSaved ?? 0)}
            helper={`${formatDuration(
              selectedOption?.timeSavedMonths ?? 0,
            )} faster payoff.`}
            accent
          />
          <TimingMetric
            label="If you wait one more year"
            value={nextOption ? formatCurrency(nextOption.interestSaved) : "—"}
            helper={
              nextOption
                ? `${formatDuration(nextOption.timeSavedMonths)} faster payoff.`
                : "No later start year remains in the term."
            }
          />
          <TimingMetric
            label="Total extra paid"
            value={formatCurrency(comparison.withExtras.totalExtraPrincipal)}
            helper="Actual extra principal after final-balance caps."
          />
        </div>
      </div>
    </section>
  );
}

function TimingMetric({
  label,
  value,
  helper,
  accent = false,
}: {
  label: string;
  value: string;
  helper: string;
  accent?: boolean;
}) {
  return (
    <article
      className={`rounded-[16px] border p-4 ${
        accent
          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
          : "border-line bg-white"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-ink">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm text-muted-ink">{helper}</p>
    </article>
  );
}

function LoanBreakdownTable({
  comparison,
  formatCurrency,
  currencyCode,
  onExtraPrincipalChange,
  onFillDownExtraPrincipal,
}: {
  comparison: LoanComparison;
  formatCurrency: (value: number) => string;
  currencyCode: string;
  onExtraPrincipalChange: (month: number, value: number) => void;
  onFillDownExtraPrincipal: (
    startMonth: number,
    value: number,
    visibleRows: LoanBreakdownRow[],
  ) => void;
}) {
  const rows = buildBreakdownRows(comparison);
  const columns: Array<
    MonthlyBreakdownTableColumn<LoanBreakdownRow, LoanBreakdownYear>
  > = [
    {
      key: "period",
      header: "Period",
      className: "whitespace-nowrap",
      render: (row) => row.paymentDateLabel,
    },
    {
      key: "principal",
      header: "Principal",
      className: "whitespace-nowrap text-muted-ink",
      render: (row) => formatCurrency(row.principal),
      renderSummary: (summary) => formatCurrency(summary.principal),
    },
    {
      key: "interest",
      header: "Interest",
      className: "whitespace-nowrap text-muted-ink",
      render: (row) => formatCurrency(row.interest),
      renderSummary: (summary) => formatCurrency(summary.interest),
    },
    {
      key: "extraPrincipal",
      header: "Extra principal",
      className: "min-w-[260px] font-medium text-[#0F766E]",
      render: (row) => (
        <div className="flex items-center gap-2">
          <label className="relative block w-36">
            <span className="sr-only">
              Extra principal for {row.paymentDateLabel}
            </span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-ink">
              $
            </span>
            <input
              type="number"
              min={0}
              step={100}
              value={roundForInput(row.requestedExtraPrincipal)}
              onChange={(event) =>
                onExtraPrincipalChange(row.month, Number(event.target.value))
              }
              className="h-9 w-full rounded-lg border border-line bg-white pl-7 pr-12 text-sm font-semibold text-ink outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]"
            />
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-normal text-muted-ink">
              {currencyCode}
            </span>
          </label>
          <button
            type="button"
            onClick={() =>
              onFillDownExtraPrincipal(
                row.month,
                row.requestedExtraPrincipal,
                rows,
              )
            }
            className="inline-flex h-9 items-center gap-1 px-2.5 text-xs font-semibold text-[var(--color-accent)] hover:underline"
            aria-label={`Fill ${formatCurrency(
              row.requestedExtraPrincipal,
            )} down from ${row.paymentDateLabel}`}
            title="Fill this amount down the remaining rows"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
            Fill
          </button>
        </div>
      ),
      renderSummary: (summary) => formatCurrency(summary.extraPrincipal),
    },
    {
      key: "totalPayment",
      header: "Total payment",
      className: "whitespace-nowrap text-muted-ink",
      render: (row) => formatCurrency(row.totalPayment),
      renderSummary: (summary) => formatCurrency(summary.totalPayment),
    },
    {
      key: "remainingBalance",
      header: "Remaining balance",
      className: "whitespace-nowrap font-medium text-ink",
      render: (row) => formatCurrency(row.remainingBalance),
      renderSummary: (summary) => formatCurrency(summary.remainingBalance),
    },
    {
      key: "cumulativeInterest",
      header: "Cumulative interest",
      className: "whitespace-nowrap text-muted-ink",
      render: (row) => formatCurrency(row.cumulativeInterest),
      renderSummary: (summary) => formatCurrency(summary.cumulativeInterest),
    },
  ];

  return (
    <MonthlyBreakdownTable<LoanBreakdownRow, LoanBreakdownYear>
      title="Payment breakdown"
      description="Edit extra principal in any row. Fill copies that amount to the selected row and the rows below it, then the cards and charts above recalculate."
      rows={rows}
      columns={columns}
      getMonth={(row) => row.month}
      getRowKey={(row) => row.month}
      getGroupKey={(row) => String(row.yearIndex)}
      getGroupLabel={(groupKey) => `Year ${groupKey}`}
      getGroupSubtitle={(_, groupRows) => `${groupRows.length} payments`}
      getGroupSummary={summarizeBreakdownRows}
      rowCountLabel={`${comparison.withExtras.rows.length} projected payments`}
      minWidthClassName="min-w-[1120px]"
      defaultExpandedGroupCount={2}
    />
  );
}

function ChartCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="min-h-[430px] rounded-[22px] border border-white/80 bg-white/85 shadow-panel backdrop-blur">
      <div className="border-b border-line/70 p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-normal text-ink">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-ink">{description}</p>
      </div>
      <div className="h-[300px] p-5">{children}</div>
    </section>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-line px-6 text-center text-sm font-medium text-muted-ink">
      {message}
    </div>
  );
}

function ValidationSummary({ errors }: { errors: LoanValidationErrors }) {
  const messages = Object.values(errors).filter(Boolean);

  return (
    <section className="rounded-[22px] border border-red-200 bg-red-50 p-5 text-red-900 shadow-control">
      <h2 className="text-lg font-semibold">Fix these inputs</h2>
      <ul className="mt-3 grid gap-2 text-sm">
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </section>
  );
}

type BalanceChartRow = {
  label: string;
  withoutExtras: number;
  withExtras: number;
};

function buildBalanceChartData(comparison: LoanComparison): BalanceChartRow[] {
  const maxYears = Math.max(
    comparison.baseline.yearlyAggregates.length,
    comparison.withExtras.yearlyAggregates.length,
  );

  return Array.from({ length: maxYears + 1 }, (_, index) => {
    if (index === 0) {
      return {
        label: "Y0",
        withoutExtras: comparison.loanAmount,
        withExtras: comparison.loanAmount,
      };
    }

    return {
      label: `Y${index}`,
      withoutExtras:
        comparison.baseline.yearlyAggregates[index - 1]?.endingBalance ?? 0,
      withExtras:
        comparison.withExtras.yearlyAggregates[index - 1]?.endingBalance ?? 0,
    };
  });
}

type LoanBreakdownRow = {
  month: number;
  yearIndex: number;
  paymentDateLabel: string;
  principal: number;
  interest: number;
  requestedExtraPrincipal: number;
  extraPrincipal: number;
  totalPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
};

type LoanBreakdownYear = Omit<LoanBreakdownRow, "month" | "paymentDateLabel"> & {
  paymentCount: number;
};

function buildBreakdownRows(comparison: LoanComparison): LoanBreakdownRow[] {
  return comparison.withExtras.rows.map((row) => ({
    month: row.month,
    yearIndex: row.yearIndex,
    paymentDateLabel: row.paymentDateLabel,
    principal: row.scheduledPrincipal,
    interest: row.interest,
    requestedExtraPrincipal: row.requestedExtraPrincipal,
    extraPrincipal: row.extraPrincipal,
    totalPayment: row.totalPayment,
    remainingBalance: row.endingBalance,
    cumulativeInterest: row.cumulativeInterest,
  }));
}

function summarizeBreakdownRows(rows: LoanBreakdownRow[]): LoanBreakdownYear {
  const lastRow = rows[rows.length - 1];

  return {
    yearIndex: rows[0]?.yearIndex ?? 0,
    paymentCount: rows.length,
    principal: sumRows(rows, "principal"),
    interest: sumRows(rows, "interest"),
    requestedExtraPrincipal: sumRows(rows, "requestedExtraPrincipal"),
    extraPrincipal: sumRows(rows, "extraPrincipal"),
    totalPayment: sumRows(rows, "totalPayment"),
    remainingBalance: lastRow?.remainingBalance ?? 0,
    cumulativeInterest: lastRow?.cumulativeInterest ?? 0,
  };
}

function sumRows(
  rows: LoanBreakdownRow[],
  key: keyof Pick<
    LoanBreakdownRow,
    | "principal"
    | "interest"
    | "requestedExtraPrincipal"
    | "extraPrincipal"
    | "totalPayment"
  >,
): number {
  return rows.reduce((total, row) => total + row[key], 0);
}

function roundForInput(value: number): number {
  return Math.round(value * 100) / 100;
}

function anatomyLabel(name: string): string {
  switch (name) {
    case "interest":
      return "Interest";
    case "scheduledPrincipal":
      return "Scheduled principal";
    case "extraPrincipal":
      return "Extra principal";
    default:
      return name;
  }
}

const tooltipStyle = {
  borderRadius: 14,
  border: "1px solid #D9D9DE",
  boxShadow: "0 18px 55px rgba(28, 35, 45, 0.12)",
};
