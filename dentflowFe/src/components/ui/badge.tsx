import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-tight transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-white",
        secondary: "border-primary/10 bg-primary-soft/80 text-primary",
        accent: "border-accent/15 bg-accent/8 text-primary",
        outline: "border-border bg-surface text-text",
        warning: "border-warning/15 bg-warning/8 text-warning-text",
        destructive: "border-danger/15 bg-danger/8 text-danger",
        muted: "border-border/70 bg-background text-muted",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
