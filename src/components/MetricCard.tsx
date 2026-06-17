type MetricCardProps = {
  label: string;
  value: string;
  accent?: boolean;
};

export function MetricCard({ label, value, accent = false }: MetricCardProps) {
  return (
    <article
      className={`rounded-[18px] border p-5 shadow-control ${
        accent
          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
          : "border-white/75 bg-white/85"
      }`}
    >
      <p className="text-sm font-medium text-muted-ink">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-normal text-ink">
        {value}
      </p>
    </article>
  );
}
