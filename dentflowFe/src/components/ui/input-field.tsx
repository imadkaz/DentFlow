import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function InputField({ label, error, id, className, ...props }: Props) {
  const fieldId = id ?? props.name;
  return (
    <div>
      <label htmlFor={fieldId} className="block text-sm font-medium text-text">
        {label}
      </label>
      <input
        id={fieldId}
        className={cn(
          "mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent",
          error && "border-danger",
          className,
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${fieldId}-error`} className="mt-1 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}