import { cn } from "@/lib/cn";

const styles: Record<string, { pill: string; dot: string }> = {
  pending: {
    pill: "border-border bg-background text-muted",
    dot: "bg-muted",
  },
  confirmed: {
    pill: "border-primary/15 bg-primary-soft text-primary",
    dot: "bg-primary",
  },
  in_progress: {
    pill: "border-warning/25 bg-warning-soft text-warning-text",
    dot: "bg-warning animate-pulse-dot",
  },
  completed: {
    pill: "border-accent-soft bg-accent-soft/45 text-primary",
    dot: "bg-accent",
  },
  cancelled: {
    pill: "border-border bg-border/50 text-muted",
    dot: "bg-muted",
  },
  unpaid: {
    pill: "border-warning/25 bg-warning-soft text-warning-text",
    dot: "bg-warning",
  },
  partial: {
    pill: "border-warning/25 bg-warning-soft text-warning-text",
    dot: "bg-warning",
  },
  paid: {
    pill: "border-accent-soft bg-accent-soft/45 text-primary",
    dot: "bg-accent",
  },
  overdue: {
    pill: "border-danger/20 bg-danger/10 text-danger",
    dot: "bg-danger",
  },
  void: {
    pill: "border-border bg-border/50 text-muted",
    dot: "bg-muted",
  },
  active: {
    pill: "border-accent-soft bg-accent-soft/45 text-primary",
    dot: "bg-accent",
  },
  new: {
    pill: "border-accent/25 bg-accent/15 text-primary",
    dot: "bg-accent",
  },
  inactive: {
    pill: "border-border bg-border/50 text-muted",
    dot: "bg-muted",
  },
};

export function StatusPill({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const style = styles[status] ?? {
    pill: "border-border bg-border/50 text-text",
    dot: "bg-muted",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize leading-tight",
        style.pill,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden />
      {label ?? status.replaceAll("_", " ")}
    </span>
  );
}
