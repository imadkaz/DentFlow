"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export type KpiDeltaTone = "positive" | "warning" | "danger" | "neutral";

export type KpiVisual =
  | {
      type: "area";
      points: number[];
      highlightIndex?: number;
      smooth?: boolean;
    }
  | {
      type: "radial";
      percent: number;
      icon: ReactNode;
    }
  | {
      type: "bar-line";
      bars: number[];
      line: number[];
      highlightIndex?: number;
    };

type KpiStatCardProps = {
  label: string;
  value: ReactNode;
  deltaValue?: ReactNode;
  deltaLabel?: string;
  deltaTone?: KpiDeltaTone;
  pill?: ReactNode;
  visual: KpiVisual;
  delayMs?: number;
  className?: string;
};

const DELTA_TONE_CLASS: Record<KpiDeltaTone, string> = {
  positive: "text-primary",
  warning: "text-warning",
  danger: "text-danger",
  neutral: "text-text",
};

export function KpiStatCard({
  label,
  value,
  deltaValue,
  deltaLabel,
  deltaTone = "positive",
  pill,
  visual,
  delayMs = 0,
  className,
}: KpiStatCardProps) {
  return (
    <Card
      className={cn(
        "animate-fade-up flex flex-col justify-between gap-2.5 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[var(--shadow-card-hover)]",
        className,
      )}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-normal text-muted">{label}</p>
          {pill}
        </div>
        <p className="font-heading text-[28px] font-bold leading-tight tracking-tight text-primary">
          {value}
        </p>
        {(deltaValue || deltaLabel) && (
          <p className="text-xs text-muted">
            {deltaValue ? (
              <span className={cn("font-semibold", DELTA_TONE_CLASS[deltaTone])}>
                {deltaValue}
              </span>
            ) : null}
            {deltaValue && deltaLabel ? " " : null}
            {deltaLabel}
          </p>
        )}
      </div>

      <div className="mt-1 flex h-[96px] w-full items-end justify-center">
        {visual.type === "area" ? (
          <MiniAreaSparkline
            points={visual.points}
            highlightIndex={visual.highlightIndex}
            smooth={visual.smooth}
          />
        ) : visual.type === "radial" ? (
          <MiniRadialRing percent={visual.percent} icon={visual.icon} />
        ) : (
          <MiniBarLineChart
            bars={visual.bars}
            line={visual.line}
            highlightIndex={visual.highlightIndex}
          />
        )}
      </div>
    </Card>
  );
}

function MiniAreaSparkline({
  points,
  highlightIndex,
  smooth = true,
}: {
  points: number[];
  highlightIndex?: number;
  smooth?: boolean;
}) {
  const gradId = useId();
  const safe = points.length >= 2 ? points : [10, 20, 15, 25, 30];
  const width = 220;
  const height = 96;
  const padY = 10;
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const range = max - min || 1;

  const coords = safe.map((val, i) => ({
    x: (i / (safe.length - 1)) * width,
    y: height - padY - ((val - min) / range) * (height - padY * 2),
  }));

  let linePath = `M ${coords[0].x} ${coords[0].y}`;
  if (smooth) {
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const midX = (curr.x + next.x) / 2;
      linePath += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }
  } else {
    for (let i = 1; i < coords.length; i++) {
      linePath += ` L ${coords[i].x} ${coords[i].y}`;
    }
  }

  const hiIdx = Math.min(
    safe.length - 1,
    Math.max(0, highlightIndex ?? Math.floor(safe.length * 0.7)),
  );
  const hi = coords[hiIdx];

  // Area stops at the focal point (matching the reference kit's clipped gradient wash)
  let areaPath = `M ${coords[0].x} ${coords[0].y}`;
  if (smooth) {
    for (let i = 0; i < hiIdx; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const midX = (curr.x + next.x) / 2;
      areaPath += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }
  } else {
    for (let i = 1; i <= hiIdx; i++) {
      areaPath += ` L ${coords[i].x} ${coords[i].y}`;
    }
  }
  areaPath += ` L ${hi.x} ${height} L ${coords[0].x} ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-full w-full overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.24" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {/* Faint dashed horizontal reference guides */}
      {[18, 52, 86].map((y) => (
        <line
          key={y}
          x1={0}
          x2={width}
          y1={y}
          y2={y}
          stroke="var(--border)"
          strokeDasharray="3 3"
          strokeWidth={1}
        />
      ))}

      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Focal vertical hairline + ring dot */}
      <line
        x1={hi.x}
        x2={hi.x}
        y1={12}
        y2={height - 4}
        stroke="var(--accent)"
        strokeOpacity={0.45}
        strokeWidth={1.25}
      />
      <circle
        cx={hi.x}
        cy={hi.y}
        r={5.5}
        fill="var(--primary)"
        fillOpacity={0.2}
      />
      <circle
        cx={hi.x}
        cy={hi.y}
        r={3.2}
        fill="var(--primary)"
        stroke="var(--surface)"
        strokeWidth={1.5}
      />
    </svg>
  );
}

function MiniRadialRing({
  percent,
  icon,
}: {
  percent: number;
  icon: ReactNode;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const size = 94;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative flex size-[94px] items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeOpacity={0.75}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <span className="absolute flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary">
        {icon}
      </span>
    </div>
  );
}

function MiniBarLineChart({
  bars,
  line,
  highlightIndex,
}: {
  bars: number[];
  line: number[];
  highlightIndex?: number;
}) {
  const width = 220;
  const height = 96;
  const count = Math.max(bars.length, 1);
  const maxBar = Math.max(...bars, 1);
  const maxLine = Math.max(...line, 1);
  const barW = 11;
  const step = width / count;
  const hiIdx = highlightIndex ?? Math.max(0, count - 2);

  const lineCoords = line.map((val, i) => ({
    x: i * step + step / 2,
    y: height - 10 - (val / maxLine) * (height - 26),
  }));

  const polyline = lineCoords.map((c) => `${c.x},${c.y}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-full w-full overflow-visible"
      aria-hidden
    >
      {[16, 52, 88].map((y) => (
        <line
          key={y}
          x1={0}
          x2={width}
          y1={y}
          y2={y}
          stroke="var(--border)"
          strokeDasharray="3 3"
          strokeWidth={1}
        />
      ))}

      {bars.map((val, i) => {
        const barH = Math.max(12, (val / maxBar) * (height - 20));
        const x = i * step + (step - barW) / 2;
        const y = height - barH - 4;
        const isHi = i === hiIdx;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={barH}
            rx={6}
            fill={isHi ? "var(--accent)" : "var(--border)"}
            fillOpacity={isHi ? 0.7 : 0.85}
          />
        );
      })}

      {lineCoords.length > 1 ? (
        <polyline
          points={polyline}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {lineCoords.map((c, i) => (
        <circle
          key={i}
          cx={c.x}
          cy={c.y}
          r={2.8}
          fill="var(--surface)"
          stroke="var(--primary)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
