type NumberInputProps = {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  readOnly?: boolean;
  ariaLabel?: string;
  onChange?: (value: number) => void;
};

export function NumberInput({
  value,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  readOnly = false,
  ariaLabel,
  onChange,
}: NumberInputProps) {
  return (
    <div className="relative">
      {prefix ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-ink">
          {prefix}
        </span>
      ) : null}
      <input
        type="number"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        max={max}
        step={step}
        readOnly={readOnly}
        aria-label={ariaLabel}
        onChange={(event) => onChange?.(Number(event.target.value))}
        className={`h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink shadow-control outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)] ${
          suffix ? "pr-14" : ""
        } ${
          prefix ? "pl-14" : ""
        } ${
          readOnly ? "bg-pane text-muted-ink" : ""
        }`}
      />
      {suffix ? (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-ink">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

type SelectInputProps = {
  value: string;
  options: Array<{ label: string; value: string }>;
  ariaLabel?: string;
  onChange: (value: string) => void;
};

export function SelectInput({
  value,
  options,
  ariaLabel,
  onChange,
}: SelectInputProps) {
  return (
    <select
      value={value}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink shadow-control outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

type MonthInputProps = {
  value: string;
  min?: string;
  max?: string;
  ariaLabel?: string;
  onChange: (value: string) => void;
};

export function MonthInput({
  value,
  min,
  max,
  ariaLabel,
  onChange,
}: MonthInputProps) {
  return (
    <input
      type="month"
      value={value}
      min={min}
      max={max}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink shadow-control outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]"
    />
  );
}
