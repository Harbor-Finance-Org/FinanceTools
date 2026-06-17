import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CurrencyCode = "USD" | "MXN" | "EUR" | "GBP" | "CAD";

type CurrencyContextValue = {
  currencyCode: CurrencyCode;
  setCurrencyCode: (currencyCode: CurrencyCode) => void;
  formatCurrency: (amount: number) => string;
  formatCompactCurrency: (amount: number) => string;
};

const CURRENCY_STORAGE_KEY = "financial-tools:currency";

export const supportedCurrencies: CurrencyCode[] = [
  "USD",
  "MXN",
  "EUR",
  "GBP",
  "CAD",
];

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined,
);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currencyCode, setCurrencyCodeState] = useState<CurrencyCode>(() => {
    const storedCurrency = sessionStorage.getItem(CURRENCY_STORAGE_KEY);

    return isSupportedCurrency(storedCurrency) ? storedCurrency : "USD";
  });

  useEffect(() => {
    sessionStorage.setItem(CURRENCY_STORAGE_KEY, currencyCode);
  }, [currencyCode]);

  const value = useMemo<CurrencyContextValue>(() => {
    const standardFormatter = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2,
    });

    const compactFormatter = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      notation: "compact",
      maximumFractionDigits: 1,
    });

    return {
      currencyCode,
      setCurrencyCode: setCurrencyCodeState,
      formatCurrency: (amount: number) => standardFormatter.format(amount),
      formatCompactCurrency: (amount: number) => compactFormatter.format(amount),
    };
  }, [currencyCode]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error("useCurrency must be used inside CurrencyProvider");
  }

  return context;
}

function isSupportedCurrency(
  currencyCode: string | null,
): currencyCode is CurrencyCode {
  return supportedCurrencies.includes(currencyCode as CurrencyCode);
}
