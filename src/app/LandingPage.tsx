import { ArrowRight, CircleDollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import type { ToolDefinition } from "../data/tools";

type LandingPageProps = {
  tools: ToolDefinition[];
};

export function LandingPage({ tools }: LandingPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12">
      <section className="flex flex-col gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/70 bg-white shadow-control">
          <CircleDollarSign className="h-6 w-6 text-ink" aria-hidden="true" />
        </div>
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-ink">
            Personal finance tools
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal text-ink sm:text-5xl">
            Clear calculators for everyday money decisions.
          </h1>
        </div>
      </section>

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Available finance tools"
      >
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </section>
    </div>
  );
}

function ToolCard({ tool }: { tool: ToolDefinition }) {
  const isAvailable = tool.status === "available";
  const statusClasses = isAvailable
    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
    : "border-line bg-white text-muted-ink";

  const cardContent = (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">{tool.name}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-ink">
            {tool.description}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses}`}
        >
          {isAvailable ? "Available" : "Coming soon"}
        </span>
      </div>

      <div className="mt-8 flex items-center justify-between text-sm font-medium">
        <span className={isAvailable ? "text-ink" : "text-muted-ink"}>
          {isAvailable ? "Open tool" : "Planned"}
        </span>
        {isAvailable ? (
          <ArrowRight className="h-4 w-4 text-ink" aria-hidden="true" />
        ) : null}
      </div>
    </>
  );

  const cardClasses =
    "min-h-[210px] rounded-[18px] border border-white/75 bg-white/80 p-5 shadow-panel backdrop-blur transition";

  if (!isAvailable || !tool.path) {
    return (
      <article className={`${cardClasses} opacity-80`}>{cardContent}</article>
    );
  }

  return (
    <Link
      to={tool.path}
      className={`${cardClasses} hover:-translate-y-0.5 hover:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2`}
    >
      {cardContent}
    </Link>
  );
}
