import clsx from 'clsx';

/** Dependency-free SVG charts. Colors come from the theme tokens. */

export interface Bar {
  label: string;
  value: number;
  highlight?: boolean;
}

export function BarChart({ bars, height = 180 }: { bars: Bar[]; height?: number }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  const ticks = [max, Math.floor(max / 2), 0];
  return (
    <div role="img" aria-label={`Bar chart: ${bars.map((b) => `${b.label} ${b.value}`).join(', ')}`} className="flex gap-3">
      <div className="flex flex-col justify-between pb-6 text-right text-[11px] text-muted" style={{ height }}>
        {ticks.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
      <div className="flex-1">
        <div className="relative flex items-end gap-1.5 border-b border-line" style={{ height: height - 24 }}>
          {[0, 1].map((i) => (
            <div key={i} aria-hidden className="absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `${(i + 1) * 33.3}%` }} />
          ))}
          {bars.map((b) => (
            <div key={b.label} className="relative flex h-full flex-1 items-end justify-center">
              <div
                title={`${b.label}: ${b.value}`}
                className={clsx('w-full max-w-7 rounded-t-md transition-all', b.highlight ? 'bg-brand' : 'bg-sky')}
                style={{ height: `${(b.value / max) * 100}%`, minHeight: b.value > 0 ? 4 : 0 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1.5">
          {bars.map((b, i) => (
            <span
              key={b.label + i}
              className={clsx('flex-1 truncate text-center text-[11px]', b.highlight ? 'font-semibold text-ink' : 'text-muted', bars.length > 14 && i % 3 !== 0 && 'invisible')}
            >
              {b.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const SLICE_COLORS = ['#2d5fd3', '#6f95e4', '#a9c4ef', '#d4e1f7', '#9aa6b8'];

export function sliceColor(i: number) {
  return SLICE_COLORS[i % SLICE_COLORS.length]!;
}

export function Donut({ slices }: { slices: { label: string; value: number }[] }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const r = 15.915; // circumference = 100, so dash lengths are percentages
  let offset = 25; // start at 12 o'clock

  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 42 42" className="size-36 shrink-0" role="img" aria-label="Share of procedures">
        <circle cx="21" cy="21" r={r} fill="none" stroke="#eaeef6" strokeWidth="6" />
        {total > 0 &&
          slices.map((s, i) => {
            const pct = (s.value / total) * 100;
            const el = (
              <circle
                key={s.label}
                cx="21"
                cy="21"
                r={r}
                fill="none"
                stroke={sliceColor(i)}
                strokeWidth="6"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeDashoffset={offset}
              />
            );
            offset -= pct;
            return el;
          })}
        <text x="21" y="22.5" textAnchor="middle" className="fill-ink text-[7px] font-semibold">
          {total}
        </text>
      </svg>
      <ul className="min-w-0 flex-1 space-y-2 text-sm">
        {slices.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: sliceColor(i) }} aria-hidden />
            <span className="min-w-0 flex-1 truncate">{s.label}</span>
            <span className="tabular-nums text-muted">{total ? Math.round((s.value / total) * 100) : 0}%</span>
          </li>
        ))}
        {slices.length === 0 && <li className="text-muted">No data yet</li>}
      </ul>
    </div>
  );
}
