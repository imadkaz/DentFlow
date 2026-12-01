"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  Plus,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { useCurrentMembership } from "@/context/membership-context";
import { appointmentsApi, dashboardApi } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";
import { Card, CardHeader } from "@/components/ui/card";
import { StateMessage } from "@/components/ui/state-message";
import { StatusPill } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, Skeleton } from "@/components/ui/primitives";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Can } from "@/components/auth/can";
import { AnimatedNumber } from "@/components/dashboard/animated-number";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { KpiStatCard } from "@/components/dashboard/kpi-stat-card";
import { MiniCalendarCard } from "@/components/dashboard/mini-calendar-card";
import { AgendaTimelineCard } from "@/components/dashboard/agenda-timeline-card";
import type { AppointmentStatus } from "@/types";

const NEXT_STATUS: Partial<Record<AppointmentStatus, AppointmentStatus[]>> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const ACTION_LABEL: Record<AppointmentStatus, string> = {
  pending: "Mark pending",
  confirmed: "Confirm",
  in_progress: "Start visit",
  completed: "Complete",
  cancelled: "Cancel",
};

type ScheduleFilter = "all" | "upcoming" | "in_progress" | "completed";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { clinicId, clinic, role, user } = useCurrentMembership();
  const doctorId = role === "doctor" ? user?.id : undefined;
  const qc = useQueryClient();
  const [filter, setFilter] = useState<ScheduleFilter>("all");

  const summary = useQuery({
    queryKey: queryKeys.dashboard(clinicId ?? "", doctorId),
    queryFn: () => dashboardApi.summary(clinicId!, doctorId),
    enabled: Boolean(clinicId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsApi.update(id, { status }, clinicId!),
    onSuccess: () => {
      toast.success("Appointment status updated");
      void qc.invalidateQueries({
        queryKey: queryKeys.dashboard(clinicId!, doctorId),
      });
    },
    onError: () => toast.error("Could not update appointment"),
  });

  const schedule = useMemo(
    () => summary.data?.today_schedule ?? [],
    [summary.data?.today_schedule],
  );

  const counts = useMemo(() => {
    const upcoming = schedule.filter(
      (a) => a.status === "pending" || a.status === "confirmed",
    ).length;
    const inProgress = schedule.filter((a) => a.status === "in_progress").length;
    const completed = schedule.filter((a) => a.status === "completed").length;
    const activeTotal = upcoming + inProgress + completed;
    const completionPct =
      activeTotal > 0 ? Math.round((completed / activeTotal) * 100) : 0;
    return { upcoming, inProgress, completed, activeTotal, completionPct };
  }, [schedule]);

  const filteredSchedule = useMemo(() => {
    if (filter === "all") return schedule;
    if (filter === "upcoming") {
      return schedule.filter(
        (a) => a.status === "pending" || a.status === "confirmed",
      );
    }
    return schedule.filter((a) => a.status === filter);
  }, [schedule, filter]);

  if (summary.isLoading) {
    return <DashboardSkeleton />;
  }

  if (summary.isError || !summary.data) {
    return (
      <div className="p-4 lg:p-6">
        <StateMessage
          variant="error"
          title="Could not load dashboard"
          description="Try again shortly."
        />
      </div>
    );
  }

  const d = summary.data;
  const currency = clinic?.currency ?? "USD";

  return (
    <div className="flex flex-1 flex-col">
      {/* Page header */}
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-text">
                {getGreeting()}
                {user?.first_name ? `, ${user.first_name}` : ""}
              </h1>
              <Badge variant="secondary" className="gap-1.5 font-normal">
                <Calendar className="size-3" />
                {format(new Date(), "EEEE, MMM d")}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              Here&apos;s what&apos;s happening at{" "}
              <span className="font-medium text-text">
                {clinic?.name ?? "your clinic"}
              </span>{" "}
              today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Can area="patients_edit">
              <Button asChild variant="secondary" size="sm">
                <Link
                  href="/patients/new"
                  className="no-underline hover:no-underline"
                >
                  <UserPlus className="size-4" />
                  Add patient
                </Link>
              </Button>
            </Can>
            <Can area="appointments">
              <Button asChild size="sm">
                <Link
                  href="/appointments/new"
                  className="text-white no-underline hover:no-underline"
                >
                  <Plus className="size-4" />
                  New appointment
                </Link>
              </Button>
            </Can>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        {/* KPI Stat Cards Row — styled after Dashboard Components + Studio Kit */}
        <section
          aria-label="Key clinic metrics"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiStatCard
            label="Collected today"
            value={
              <AnimatedNumber
                value={Number.parseFloat(d.collected_today) || 0}
                format={(n) => formatMoney(n.toFixed(2), currency)}
              />
            }
            deltaValue={`+${d.recent_payments.length}`}
            deltaLabel="payments logged"
            deltaTone="positive"
            delayMs={0}
            visual={{
              type: "area",
              points: [
                28,
                32,
                30,
                48,
                56,
                58,
                64,
                78,
                Math.max(82, Math.min(96, Number.parseFloat(d.collected_today) > 0 ? 92 : 70)),
              ],
              highlightIndex: 6,
              smooth: true,
            }}
          />

          <KpiStatCard
            label="Today's appointments"
            value={<AnimatedNumber value={d.today_appointments} />}
            deltaValue={`${counts.completed} done`}
            deltaLabel={`· ${counts.upcoming + counts.inProgress} remaining`}
            deltaTone="positive"
            delayMs={60}
            visual={{
              type: "area",
              points: [24, 30, 26, 62, 34, 44, 32, 30, 74, 52, 68, 42, 58],
              highlightIndex: 10,
              smooth: false,
            }}
          />

          <KpiStatCard
            label="Daily chair progress"
            value={`${counts.completionPct}%`}
            deltaValue={counts.inProgress}
            deltaLabel={`in chair · ${counts.upcoming} upcoming`}
            deltaTone="warning"
            delayMs={120}
            visual={{
              type: "radial",
              percent: counts.completionPct || 12,
              icon: <CalendarClock className="size-4" />,
            }}
          />

          <KpiStatCard
            label="Outstanding balances"
            value={
              <AnimatedNumber
                value={Number.parseFloat(d.outstanding_balance) || 0}
                format={(n) => formatMoney(n.toFixed(2), currency)}
              />
            }
            deltaValue={
              d.overdue_invoices > 0
                ? `${d.overdue_invoices} overdue`
                : "All caught up"
            }
            deltaLabel={`· ${d.patients_with_balance} patients`}
            deltaTone={d.overdue_invoices > 0 ? "danger" : "positive"}
            pill={
              d.overdue_invoices > 0 ? (
                <Link
                  href="/billing"
                  className="inline-flex items-center gap-1 rounded-full border border-danger/15 bg-danger/8 px-2 py-0.5 text-[10px] font-medium text-danger no-underline hover:underline"
                >
                  <AlertTriangle className="size-2.5" />
                  Review
                </Link>
              ) : (
                <Badge variant="accent" className="px-2 py-0 text-[10px]">
                  <CheckCircle2 className="size-2.5" />
                  Clear
                </Badge>
              )
            }
            delayMs={180}
            visual={{
              type: "bar-line",
              bars: [84, 73, 48, 64, 79, 64, 48, 64, 37],
              line: [68, 42, 38, 56, 48, 54, 36, 40, 24],
              highlightIndex: 7,
            }}
          />
        </section>

        {/* Interactive Clinic Analytics Charts */}
        <DashboardCharts
          schedule={schedule}
          recentPayments={d.recent_payments}
          collectedToday={d.collected_today}
          currency={currency}
        />

        {/* Main Bento Workspace */}
        <div className="grid gap-6 xl:grid-cols-3">
          {/* Today's Schedule */}
          <Card
            className="animate-fade-up overflow-hidden p-0 xl:col-span-2"
            style={{ animationDelay: "340ms" }}
          >
            <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="font-heading text-base font-semibold text-text">
                  Today&apos;s schedule
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Live patient queue and one-click status updates
                </p>
              </div>

              <Tabs
                value={filter}
                onValueChange={(v) => setFilter(v as ScheduleFilter)}
              >
                <TabsList>
                  <TabsTrigger value="all">
                    All
                    <span className="ml-1 rounded-md bg-border/60 px-1.5 text-[10px] text-text">
                      {schedule.length}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="upcoming">
                    Upcoming
                    <span className="ml-1 rounded-md bg-border/60 px-1.5 text-[10px] text-text">
                      {counts.upcoming}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="in_progress">In chair</TabsTrigger>
                  <TabsTrigger value="completed">Done</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {filteredSchedule.length === 0 ? (
              <div className="p-6">
                <StateMessage
                  variant="empty"
                  title={
                    schedule.length === 0
                      ? "No appointments scheduled today"
                      : "No appointments in this filter"
                  }
                  description={
                    schedule.length === 0
                      ? "Create a new appointment to populate today's chair schedule."
                      : "Switch tabs above to view other appointments."
                  }
                  className="border-0 shadow-none"
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Time</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Procedure</TableHead>
                    <TableHead className="hidden md:table-cell">Doctor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSchedule.map((row) => {
                    const nextActions = NEXT_STATUS[row.status] ?? [];
                    const primaryNext = nextActions[0];
                    const secondaryActions = nextActions.slice(1);

                    return (
                      <TableRow key={row.id}>
                        <TableCell className="whitespace-nowrap">
                          <div className="font-mono text-xs font-semibold text-text">
                            {format(new Date(row.starts_at), "HH:mm")}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-muted">
                            <Clock className="size-3" />
                            {row.duration_min}m
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <Avatar className="size-8 text-[11px]">
                              {initialsFromName(row.patient_name)}
                            </Avatar>
                            <Link
                              href={`/patients/${row.patient_id}`}
                              className="font-medium text-text no-underline hover:text-primary hover:underline"
                            >
                              {row.patient_name}
                            </Link>
                          </div>
                        </TableCell>
                        <TableCell className="text-text">
                          {row.procedure}
                        </TableCell>
                        <TableCell className="hidden text-muted md:table-cell">
                          {row.doctor_name}
                        </TableCell>
                        <TableCell>
                          <StatusPill status={row.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {primaryNext ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={statusMutation.isPending}
                                onClick={() =>
                                  statusMutation.mutate({
                                    id: row.id,
                                    status: primaryNext,
                                  })
                                }
                              >
                                {ACTION_LABEL[primaryNext]}
                              </Button>
                            ) : null}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8 text-muted hover:text-text"
                                  aria-label={`More actions for ${row.patient_name}`}
                                >
                                  <MoreHorizontal className="size-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link
                                    href={`/patients/${row.patient_id}`}
                                    className="text-text no-underline hover:no-underline"
                                  >
                                    View patient profile
                                  </Link>
                                </DropdownMenuItem>
                                {secondaryActions.length > 0 ? (
                                  <>
                                    <DropdownMenuSeparator />
                                    {secondaryActions.map((st) => (
                                      <DropdownMenuItem
                                        key={st}
                                        onClick={() =>
                                          statusMutation.mutate({
                                            id: row.id,
                                            status: st,
                                          })
                                        }
                                        className={
                                          st === "cancelled"
                                            ? "text-danger focus:bg-danger/10 focus:text-danger"
                                            : undefined
                                        }
                                      >
                                        {ACTION_LABEL[st]}
                                      </DropdownMenuItem>
                                    ))}
                                  </>
                                ) : null}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}

            <div className="flex items-center justify-between border-t border-border bg-background/40 px-5 py-3 text-xs text-muted sm:px-6">
              <span>
                Showing {filteredSchedule.length} of {schedule.length}{" "}
                appointments
              </span>
              <Link
                href="/appointments"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Full schedule
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </Card>

          {/* Right Column: Mini Calendar + Agenda Timeline + Recent Payments */}
          <div
            className="animate-fade-up flex flex-col gap-6"
            style={{ animationDelay: "400ms" }}
          >
            <MiniCalendarCard
              eventDates={schedule.map((a) => new Date(a.starts_at))}
            />

            <AgendaTimelineCard
              title="Today"
              appointments={schedule}
              maxItems={4}
              footerHref="/appointments"
            />

            <Card className="flex flex-1 flex-col">
              <CardHeader
                title="Recent payments"
                compact
                action={
                  <Link
                    href="/billing"
                    className="inline-flex items-center gap-1 text-xs text-muted no-underline transition-colors hover:text-primary hover:underline"
                  >
                    View all
                    <ArrowRight className="size-3" />
                  </Link>
                }
              />
              {d.recent_payments.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">
                  No payments recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-border/75">
                  {d.recent_payments.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar className="size-8 bg-primary-soft text-[11px] text-primary">
                          {initialsFromName(p.patient_name)}
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text">
                            {p.patient_name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className="px-2 py-0 text-[10px] capitalize"
                            >
                              {p.method}
                            </Badge>
                            <span className="font-mono text-[10px] text-muted">
                              {format(new Date(p.paid_at), "MMM d, HH:mm")}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-sm font-semibold text-primary">
                        +{formatMoney(p.amount, currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>
      <div className="flex flex-col gap-6 p-4 lg:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[236px] rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-12">
          <Skeleton className="h-72 rounded-2xl xl:col-span-5" />
          <Skeleton className="h-72 rounded-2xl xl:col-span-4" />
          <Skeleton className="h-72 rounded-2xl xl:col-span-3" />
        </div>
        <div className="grid gap-6 xl:grid-cols-3">
          <Skeleton className="h-96 rounded-2xl xl:col-span-2" />
          <div className="flex flex-col gap-6">
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
