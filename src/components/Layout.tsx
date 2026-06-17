import { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  supportedCurrencies,
  useCurrency,
  type CurrencyCode,
} from "../app/CurrencyContext";

type LayoutProps = {
  children: ReactNode;
};

export function Layout({ children }: LayoutProps) {
  const { currencyCode, setCurrencyCode } = useCurrency();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.96),_rgba(245,245,247,0.94)_42%,_rgba(235,238,242,0.92))]">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-[var(--surface-glass)] backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-3 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center">
              <img src="/src/assets/favicon/favicon.svg" alt="Harbor Icon"/>
            </span>
            <span className="hidden sm:inline">Harbor</span>
          </Link>

          <div className="flex items-center gap-3">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 ${
                  isActive
                    ? "bg-white text-ink shadow-control"
                    : "text-muted-ink hover:text-ink"
                }`
              }
            >
              Tools
            </NavLink>

            <label className="relative block">
              <span className="sr-only">Currency</span>
              <select
                value={currencyCode}
                onChange={(event) =>
                  setCurrencyCode(event.target.value as CurrencyCode)
                }
                className="h-10 appearance-none rounded-full border border-line bg-white py-0 pl-4 pr-9 text-sm font-medium text-ink shadow-control outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]"
              >
                {supportedCurrencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink"
                aria-hidden="true"
              />
            </label>
          </div>
        </nav>
      </header>

      <main>{children}</main>
    </div>
  );
}
