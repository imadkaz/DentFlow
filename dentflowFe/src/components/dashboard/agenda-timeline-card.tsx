"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { AppointmentStatus, AppointmentWithPatient } from "@/types";

const STATUS_BAR_CLASS: Record<AppointmentStatus, string> = {
  in_progress: "bg-warning",
  confirmed: "bg-primary",
  completed: "bg-accent",
  pending: "bg-primary/40",
  cancelled: "bg-border",
};

type AgendaTimelineCardProps = {
  title?: string;
  appointments: AppointmentWithPatient[];
  maxItems?: number;
  footerHref?: string;
  className?: string;
};

export function AgendaTimelineCard({
  title = "Today",
  appointments,
  maxItems = 4,
  footerHref = "/appointments",
  className,
}: AgendaTimelineCardProps) {
  const visible = appointments.slice(0, maxItems);
  const remaining = Math.max(0, appointments.length - visible.length);

  return (
    <Card className={cn("flex flex-col justify-between p-5", className)}>
      <div>
        <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-text">
          {title}
        </h2>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted">
            No appointments scheduled.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border/75">
            {visible.map((appt) => (
              <li
                key={appt.id}
                className="flex items-stretch gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="w-[44px] shrink-0 pt-0.5 font-mono text-xs text-muted">
                  {format(new Date(appt.starts_at), "HH:mm")}
                </span>
                <span
                  className={cn(
                    "w-[2px] shrink-0 self-stretch rounded-[2px]",
                    STATUS_BAR_CLASS[appt.status] ?? "bg-primary/40",
                  )}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/patients/${appt.patient_id}`}
                    className="block truncate text-sm font-semibold text-text no-underline hover:text-primary hover:underline"
                  >
                    {appt.patient_name}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {appt.procedure} · {appt.duration_min} min
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {remaining > 0 ? (
        <div className="pt-3">
          <Link
            href={footerHref}
            className="text-xs text-muted no-underline transition-colors hover:text-primary hover:underline"
          >
            {remaining} more · view all
          </Link>
        </div>
      ) : null}
    </Card>
  );
}
