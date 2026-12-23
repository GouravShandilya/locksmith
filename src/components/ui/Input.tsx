import type { InputHTMLAttributes, SelectHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";

const field =
  "h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

interface FieldProps {
  label?: string;
  error?: string;
  hint?: string;
}

function Field({ label, error, hint, children }: FieldProps & { children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-[13px] font-medium text-fg">{label}</span>}
      {children}
      {error ? (
        <span className="block text-xs text-danger">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldProps {
  ref?: Ref<HTMLInputElement>;
}

export function Input({ label, error, hint, className, ...rest }: InputProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      <input className={cn(field, error && "border-danger", className)} {...rest} />
    </Field>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldProps {
  ref?: Ref<HTMLSelectElement>;
}

export function Select({ label, error, hint, className, children, ...rest }: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      <select
        className={cn(field, "cursor-pointer", error && "border-danger", className)}
        {...rest}
      >
        {children}
      </select>
    </Field>
  );
}
