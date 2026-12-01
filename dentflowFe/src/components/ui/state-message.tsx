import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "empty" | "error" | "loading";

export function StateMessage({
  variant,
  title,
  description,
  children,
  className,
}: {
  variant: Variant;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface px-6 py-10 text-center",
        variant === "error" && "border-danger/30 bg-danger/5",
        className,
      )}
      role={variant === "loading" ? "status" : undefined}
    >
      <p className="font-heading text-base font-semibold">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>
      ) : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}