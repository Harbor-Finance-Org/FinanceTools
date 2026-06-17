import { ReactNode } from "react";

type FieldProps = {
  label: string;
  helperText?: string;
  error?: string;
  children: ReactNode;
};

export function Field({ label, helperText, error, children }: FieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <span className="mt-2 block">{children}</span>
      {error ? (
        <span className="mt-2 block text-sm font-medium text-red-600">
          {error}
        </span>
      ) : helperText ? (
        <span className="mt-2 block text-sm leading-5 text-muted-ink">
          {helperText}
        </span>
      ) : null}
    </label>
  );
}
