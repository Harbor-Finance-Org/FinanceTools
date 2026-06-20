import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { useCurrency } from "../../app/CurrencyContext";
import { Field } from "../../components/Field";
import { NumberInput, SelectInput } from "../../components/FormControls";
import { MetricCard } from "../../components/MetricCard";
import {
  MonthlyBreakdownTable,
  type MonthlyBreakdownTableColumn,
} from "../../components/MonthlyBreakdownTable";
import { getAccentColor } from "../../app/accentColor";
import {
  calculateTotalMonths,
  generateMonthlySchedule,
} from "./compoundInterestMath";
import type {
  CompoundFrequency,
  CompoundInterestInputs,
  ContributionFrequency,
  MonthlyContributionOverrides,
  MonthlyScheduleRow,
} from "./types";

const defaultInputs: CompoundInterestInputs = {
  initialAmount: 10000,
  annualPercentageRate: 7,
  contributionAmount: 500,
  contributionFrequency: "monthly",
  compoundFrequency: "monthly",
  years: 5,
  months: 0,
  monthlyContributionOverrides: {},
};

const quickTimeframes = [
  { label: "6 months", years: 0, months: 6 },
  { label: "1 year", years: 1, months: 0 },
  { label: "3 years", years: 3, months: 0 },
  { label: "5 years", years: 5, months: 0 },
  { label: "10 years", years: 10, months: 0 },
];

export function CompoundInterestPage() {
  const [inputs, setInputs] = useState<CompoundInterestInputs>(defaultInputs);
  const { formatCurrency, formatCompactCurrency } = useCurrency();
  const accentColor = getAccentColor();
  const totalMonths = calculateTotalMonths(inputs.years, inputs.months);
  const result = useMemo(() => generateMonthlySchedule(inputs), [inputs]);
  const validationMessages = getValidationMessages(inputs, totalMonths);
  const chartData = useMemo(
    () =>
      result.rows.map((row) => ({
        month: row.month,
        label: row.label,
        totalContributions: inputs.initialAmount + row.cumulativeContributions,
        compoundedValue: row.endingBalance,
      })),
    [inputs.initialAmount, result.rows],
  );

  function updateInput<Key extends keyof CompoundInterestInputs>(
    key: Key,
    value: CompoundInterestInputs[Key],
  ) {
    setInputs((currentInputs) => ({
      ...currentInputs,
      [key]: value,
    }));
  }

  function updateMonthlyContribution(month: number, value: string) {
    const parsedContribution = Number(value);

    setInputs((currentInputs) => {
      const monthlyContributionOverrides: MonthlyContributionOverrides = {
        ...currentInputs.monthlyContributionOverrides,
      };

      if (value === "" || !Number.isFinite(parsedContribution)) {
        delete monthlyContributionOverrides[month];
      } else {
        monthlyContributionOverrides[month] = Math.max(0, parsedContribution);
      }

      return {
        ...currentInputs,
        monthlyContributionOverrides,
      };
    });
  }

  function clearMonthlyContributionOverride(month: number) {
    setInputs((currentInputs) => {
      const monthlyContributionOverrides = {
        ...currentInputs.monthlyContributionOverrides,
      };
      delete monthlyContributionOverrides[month];

      return {
        ...currentInputs,
        monthlyContributionOverrides,
      };
    });
  }

  const breakdownColumns: Array<MonthlyBreakdownTableColumn<MonthlyScheduleRow>> =
    [
      {
        key: "month",
        header: "Month",
        className: "whitespace-nowrap",
        render: (row) => row.label,
      },
      {
        key: "startingBalance",
        header: "Starting balance",
        className: "whitespace-nowrap text-muted-ink",
        render: (row) => formatCurrency(row.startingBalance),
      },
      {
        key: "contribution",
        header: "Contribution",
        className: "min-w-[180px]",
        render: (row) => {
          const hasOverride = Number.isFinite(
            inputs.monthlyContributionOverrides[row.month],
          );

          return (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step={50}
                value={
                  hasOverride
                    ? inputs.monthlyContributionOverrides[row.month]
                    : roundForInput(row.contribution)
                }
                onChange={(event) =>
                  updateMonthlyContribution(row.month, event.target.value)
                }
                className={`h-9 w-28 rounded-lg border px-2 text-sm font-medium text-ink outline-none transition focus:ring-2 focus:ring-[var(--color-accent)] ${
                  hasOverride
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                    : "border-line bg-white"
                }`}
                aria-label={`Contribution for ${row.label}`}
              />
              {hasOverride ? (
                <button
                  type="button"
                  onClick={() => clearMonthlyContributionOverride(row.month)}
                  className="rounded-full px-2 py-1 text-xs font-medium text-muted-ink transition hover:bg-pane hover:text-ink focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                >
                  Clear
                </button>
              ) : null}
            </div>
          );
        },
      },
      {
        key: "interestEarned",
        header: "Interest earned",
        className: "whitespace-nowrap text-muted-ink",
        render: (row) => formatCurrency(row.interestEarned),
      },
      {
        key: "endingBalance",
        header: "Ending balance",
        className: "whitespace-nowrap font-medium text-ink",
        render: (row) => formatCurrency(row.endingBalance),
      },
      {
        key: "cumulativeContributions",
        header: "Cumulative contributions",
        className: "whitespace-nowrap text-muted-ink",
        render: (row) => formatCurrency(row.cumulativeContributions),
      },
      {
        key: "cumulativeInterest",
        header: "Cumulative interest",
        className: "whitespace-nowrap text-muted-ink",
        render: (row) => formatCurrency(row.cumulativeInterest),
      },
    ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <Link
        to="/"
        className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-muted-ink transition hover:bg-white hover:text-ink focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Tools
      </Link>

      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-ink">
            Calculator
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
            Compound Interest with Contributions
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-ink sm:text-base">
            Model recurring contributions, compounding assumptions, and one-off
            monthly changes in one schedule.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInputs(defaultInputs)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink shadow-control transition hover:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Final compounded amount"
          value={formatCurrency(result.finalAmount)}
          accent
        />
        <MetricCard
          label="Total contributions"
          value={formatCurrency(result.totalContributions)}
        />
        <MetricCard
          label="Total interest earned"
          value={formatCurrency(result.totalInterestEarned)}
        />
        <MetricCard
          label="Cumulative interest"
          value={formatCurrency(result.cumulativeInterest)}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <section className="rounded-[22px] border border-white/80 bg-white/85 p-5 shadow-panel backdrop-blur">
          <h2 className="text-lg font-semibold text-ink">Inputs</h2>
          <div className="mt-5 grid gap-5">
            <Field
              label="Initial amount"
              error={validationMessages.initialAmount}
            >
              <NumberInput
                value={inputs.initialAmount}
                min={0}
                step={100}
                onChange={(value) => updateInput("initialAmount", value)}
              />
            </Field>

            <Field
              label="Expected APR"
              helperText="Annual percentage rate before compounding."
              error={validationMessages.annualPercentageRate}
            >
              <NumberInput
                value={inputs.annualPercentageRate}
                min={0}
                step={0.1}
                suffix="%"
                onChange={(value) =>
                  updateInput("annualPercentageRate", value)
                }
              />
            </Field>

            <Field
              label="Contribution amount"
              error={validationMessages.contributionAmount}
            >
              <NumberInput
                value={inputs.contributionAmount}
                min={0}
                step={50}
                onChange={(value) => updateInput("contributionAmount", value)}
              />
            </Field>

            <Field
              label="Contribution frequency"
              helperText="Daily contributions are grouped into average monthly contributions for the schedule."
            >
              <SelectInput
                value={inputs.contributionFrequency}
                onChange={(value) =>
                  updateInput(
                    "contributionFrequency",
                    value as ContributionFrequency,
                  )
                }
                options={[
                  { label: "None", value: "none" },
                  { label: "Daily", value: "daily" },
                  { label: "Monthly", value: "monthly" },
                  { label: "Annually", value: "annually" },
                ]}
              />
            </Field>

            <Field
              label="Compound frequency"
              helperText="APR is converted into the equivalent monthly rate for table rows."
            >
              <SelectInput
                value={inputs.compoundFrequency}
                onChange={(value) =>
                  updateInput("compoundFrequency", value as CompoundFrequency)
                }
                options={[
                  { label: "Daily", value: "daily" },
                  { label: "Monthly", value: "monthly" },
                  { label: "Quarterly", value: "quarterly" },
                  { label: "Annually", value: "annually" },
                ]}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Years" error={validationMessages.timeframe}>
                <NumberInput
                  value={inputs.years}
                  min={0}
                  step={1}
                  onChange={(value) => updateInput("years", value)}
                />
              </Field>
              <Field label="Months">
                <NumberInput
                  value={inputs.months}
                  min={0}
                  step={1}
                  onChange={(value) => updateInput("months", value)}
                />
              </Field>
            </div>

            <div>
              <p className="text-sm font-medium text-ink">Quick timeframe</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {quickTimeframes.map((timeframe) => {
                  const isActive =
                    timeframe.years === inputs.years &&
                    timeframe.months === inputs.months;

                  return (
                    <button
                      key={timeframe.label}
                      type="button"
                      onClick={() =>
                        setInputs((currentInputs) => ({
                          ...currentInputs,
                          years: timeframe.years,
                          months: timeframe.months,
                        }))
                      }
                      className={`rounded-full border px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 ${
                        isActive
                          ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-accent-contrast"
                          : "border-line bg-white text-ink hover:border-[var(--color-accent)]"
                      }`}
                    >
                      {timeframe.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="min-h-[420px] rounded-[22px] border border-white/80 bg-white/85 p-5 shadow-panel backdrop-blur">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Growth chart</h2>
              <p className="mt-1 text-sm text-muted-ink">
                Contributions compared with compounded value.
              </p>
            </div>
            <p className="text-sm font-medium text-muted-ink">
              {totalMonths} months
            </p>
          </div>

          <div className="mt-6 h-[340px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
                >
                  <CartesianGrid stroke="#E5E5EA" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#6E6E73", fontSize: 12 }}
                    minTickGap={24}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#6E6E73", fontSize: 12 }}
                    tickFormatter={(value) =>
                      formatCompactCurrency(Number(value))
                    }
                    width={72}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatCurrency(Number(value ?? 0)),
                      name === "Total Contributions"
                        ? "Total contributions"
                        : "Compounded value",
                    ]}
                    labelFormatter={(label) => `Month ${label}`}
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid #D9D9DE",
                      boxShadow: "0 18px 55px rgba(28, 35, 45, 0.12)",
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="totalContributions"
                    name="Total Contributions"
                    stroke="var(--color-contribution)"
                    fill="var(--color-contribution)"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="compoundedValue"
                    name="Compounded value"
                    stroke={accentColor}
                    fill={accentColor}
                    fillOpacity={0.24}
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-line text-sm font-medium text-muted-ink">
                Enter a timeframe greater than zero.
              </div>
            )}
          </div>
        </section>
      </div>

      <MonthlyBreakdownTable
        title="Monthly breakdown"
        description="Edit a month to override that contribution only."
        rows={result.rows}
        columns={breakdownColumns}
        getMonth={(row) => row.month}
        getRowKey={(row) => row.month}
        emptyMessage="Enter a timeframe greater than zero."
        expandAllByDefault
      />
    </div>
  );
}

function getValidationMessages(
  inputs: CompoundInterestInputs,
  totalMonths: number,
) {
  return {
    initialAmount:
      inputs.initialAmount < 0 ? "Initial amount cannot be negative." : "",
    annualPercentageRate:
      inputs.annualPercentageRate < 0 ? "APR cannot be negative." : inputs.annualPercentageRate >= 100 ? "APR cannot be more than 100%" : "",
    contributionAmount:
      inputs.contributionAmount < 0 ? "Contribution cannot be negative." : "",
    timeframe: totalMonths <= 0 ? "Timeframe must be at least one month." : totalMonths >= 1200 ? "Timeframe cannot be more than 100 years" : ""
  };
}

function roundForInput(value: number): number {
  return Math.round(value * 100) / 100;
}
