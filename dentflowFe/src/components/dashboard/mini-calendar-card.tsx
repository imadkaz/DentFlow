"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

type MiniCalendarCardProps = {
  eventDates?: Date[];
  selectedDate?: Date;
  onSelectDate?: (date: Date) => void;
  className?: string;
};

export function MiniCalendarCard({
  eventDates = [],
  selectedDate,
  onSelectDate,
  className,
}: MiniCalendarCardProps) {
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(selectedDate ?? today),
  );
  const [internalSelected, setInternalSelected] = useState<Date>(
    selectedDate ?? today,
  );

  const activeDate = selectedDate ?? internalSelected;

  const days = useMemo(() => {
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);
    return eachDayOfInterval({ start, end });
  }, [viewMonth]);

  // Monday-first offset (0 = Mon ... 6 = Sun)
  const leadingBlankCount = useMemo(() => {
    const dow = getDay(startOfMonth(viewMonth));
    return dow === 0 ? 6 : dow - 1;
  }, [viewMonth]);

  const eventDayKeys = useMemo(() => {
    const set = new Set<string>();
    for (const d of eventDates) {
      set.add(format(d, "yyyy-MM-dd"));
    }
    return set;
  }, [eventDates]);

  const monthEventCount = useMemo(
    () => eventDates.filter((d) => isSameMonth(d, viewMonth)).length,
    [eventDates, viewMonth],
  );

  const handleSelect = (day: Date) => {
    setInternalSelected(day);
    onSelectDate?.(day);
  };

  return (
    <Card className={cn("flex flex-col justify-between p-5", className)}>
      <div>
        {/* Header: Month + circular nav buttons */}
        <div className="flex items-center justify-between pb-3">
          <h2 className="font-heading text-sm font-bold text-text">
            {format(viewMonth, "MMMM yyyy")}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              className="inline-flex size-6 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className="inline-flex size-6 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              aria-label="Next month"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Weekday labels */}
        <div className="grid grid-cols-7 gap-0.5 pt-2 pb-1.5">
          {WEEKDAYS.map((day, idx) => (
            <span
              key={`${day}-${idx}`}
              className="text-center text-[10px] font-medium text-muted"
            >
              {day}
            </span>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: leadingBlankCount }).map((_, i) => (
            <span key={`blank-${i}`} className="h-8" aria-hidden />
          ))}

          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const isSelected = isSameDay(day, activeDate);
            const isToday = isSameDay(day, today);
            const hasEvent = eventDayKeys.has(key);

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelect(day)}
                className={cn(
                  "relative flex h-8 flex-col items-center justify-center rounded-[8px] text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary",
                  isSelected
                    ? "bg-primary font-semibold text-white"
                    : isToday
                      ? "bg-primary-soft text-primary font-semibold"
                      : "text-text hover:bg-primary-soft/60",
                )}
                aria-label={format(day, "MMMM d, yyyy")}
                aria-pressed={isSelected}
              >
                <span>{format(day, "d")}</span>
                {hasEvent ? (
                  <span
                    className={cn(
                      "absolute bottom-[4px] size-[3px] rounded-full",
                      isSelected ? "bg-white" : "bg-primary/65",
                    )}
                    aria-hidden
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <p className="pt-4 text-xs text-muted">
        {monthEventCount}{" "}
        {monthEventCount === 1 ? "appointment" : "appointments"} this month
      </p>
    </Card>
  );
}
