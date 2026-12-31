"use client";

import { useEffect, useId, useRef, useState } from "react";

import { axisTicks, formatDay, formatPercent, type Point } from "@/lib/performance";

export type Series = { key: string; label: string; color: string; points: Point[] };

const COMPACT = { top: 8, right: 6, bottom: 8, left: 6 };
const FULL = { top: 14, right: 14, bottom: 30, left: 62 };

const money = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
const time = (day: string) => Date.parse(`${day}T00:00:00Z`);

/**
 * Line chart of dated observations: straight segments between real points, nothing smoothed
 * or filled in. `compact` is the card version without axes. Reading works with the pointer,
 * touch and the arrow keys. The first series has the gradient under it.
 */
export function SeriesChart({
  series,
  label,
  height,
  compact = false,
  unit = "percent",
  signed = true,
  invert = false,
  axisLabel,
  surface = "#ffffff",
  sample = false,
}: {
  series: Series[];
  label: string;
  height: number;
  compact?: boolean;
  unit?: "percent" | "money";
  signed?: boolean;
  /** Zero at the top and values growing downwards (drawdown). */
  invert?: boolean;
  axisLabel?: string;
  surface?: string;
  /** Demonstration data: written across the plot itself, so a screenshot keeps the label. */
  sample?: boolean;
}) {
  const gradient = useId();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(compact ? 320 : 720);
  const [reading, setReading] = useState<number | null>(null);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry.contentRect.width))));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const main = series[0].points;
  const format = (value: number) => (unit === "money" ? money(value) : formatPercent(value, { sign: signed }));
  const pad = compact ? COMPACT : FULL;
  const values = series.flatMap((item) => item.points.map(([, value]) => value));
  const base = unit === "percent" ? [0] : [];
  let low = Math.min(...values, ...base);
  let high = Math.max(...values, ...base);
  if (low === high) high = low + 1;
  // The axis starts at a round value, except when a small dip below zero would leave a large
  // empty band: then it ends just under the lowest value.
  const allTicks = compact ? [] : axisTicks(low, high);
  if (!compact) {
    const step = allTicks[1] - allTicks[0];
    const spare = low < 0 && low - allTicks[0] > step / 2;
    [low, high] = [spare ? low - step / 8 : allTicks[0], allTicks[allTicks.length - 1]];
  }
  const ticks = allTicks.filter((tick) => tick >= low);

  const start = time(main[0][0]);
  const span = time(main[main.length - 1][0]) - start || 1;
  const [left, right, top, bottom] = [pad.left, width - pad.right, pad.top, height - pad.bottom];
  const x = (day: string) => left + ((time(day) - start) / span) * (right - left);
  const y = (value: number) => {
    const share = (value - low) / (high - low);
    return invert ? top + share * (bottom - top) : bottom - share * (bottom - top);
  };
  const path = (points: Point[]) => `M${points.map(([day, value]) => `${x(day).toFixed(1)} ${y(value).toFixed(1)}`).join("L")}`;
  const floor = invert ? y(0) : bottom;

  // Dates spread evenly over the axis; fewer on a phone. They are labels, not data.
  const dateCount = width < 420 ? 2 : width < 640 ? 3 : 5;
  const longSpan = span > 200 * 86400000;
  const dates = compact
    ? []
    : Array.from({ length: dateCount }, (_, index) => {
        const day = new Date(start + (span * index) / (dateCount - 1));
        const text = day.toLocaleDateString("en-US", longSpan ? { month: "short", year: "numeric", timeZone: "UTC" } : { month: "short", day: "numeric", timeZone: "UTC" });
        return { at: left + ((right - left) * index) / (dateCount - 1), text, index };
      });

  const index = reading === null ? null : Math.min(reading, main.length - 1);
  const day = index === null ? null : main[index][0];
  const read = day === null ? [] : series.flatMap((item) => {
    const point = item.points.find(([other]) => other === day);
    return point ? [{ item, point }] : [];
  });

  const onPointer = (event: React.PointerEvent) => {
    const at = event.clientX - (box.current?.getBoundingClientRect().left ?? 0);
    const wanted = start + ((at - left) / (right - left)) * span;
    let nearest = 0;
    main.forEach(([other], i) => {
      if (Math.abs(time(other) - wanted) < Math.abs(time(main[nearest][0]) - wanted)) nearest = i;
    });
    setReading(nearest);
  };

  const onKey = (event: React.KeyboardEvent) => {
    const from = index ?? main.length - 1;
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: main.length - 1 }[event.key];
    if (event.key === "Escape") setReading(null);
    if (next === undefined) return;
    event.preventDefault();
    setReading(Math.max(0, Math.min(main.length - 1, next)));
  };

  const last = main[main.length - 1];
  const tipAt = day === null ? 0 : Math.max(84, Math.min(width - 84, x(day)));

  return (
    <div ref={box} className="relative w-full" style={{ height }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        tabIndex={0}
        aria-label={`${sample ? "Sample data, not a real result. " : ""}${label}, ${formatDay(main[0][0])} to ${formatDay(last[0])}. Last value ${format(last[1])}. Use the arrow keys to read values.`}
        className="chart-plot block touch-pan-y rounded-[4px]"
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setReading(null)}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setReading(main.length - 1)}
        onBlur={() => setReading(null)}
        onKeyDown={onKey}
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1={invert ? "1" : "0"} x2="0" y2={invert ? "0" : "1"}>
            <stop offset="0%" stopColor={series[0].color} stopOpacity="0.26" />
            <stop offset="100%" stopColor={series[0].color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? "#b9c0cc" : "#e8ebf0"} />
            <text x={left - 10} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="#5f6775">
              {unit === "money" ? tick.toLocaleString("en-US") : `${tick < 0 ? "−" : ""}${Math.abs(tick).toLocaleString("en-US")}%`}
            </text>
          </g>
        ))}
        {compact && unit === "percent" ? <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke="#d5dae3" /> : null}
        {dates.map((date) => (
          <text
            key={date.index}
            x={date.at}
            y={height - 8}
            fontSize="11"
            fill="#5f6775"
            textAnchor={date.index === 0 ? "start" : date.index === dates.length - 1 ? "end" : "middle"}
          >
            {date.text}
          </text>
        ))}

        <g key={`${main[0][0]}-${last[0]}`} className="chart-reveal">
          <path d={`${path(main)}L${x(last[0]).toFixed(1)} ${floor.toFixed(1)}L${x(main[0][0]).toFixed(1)} ${floor.toFixed(1)}Z`} fill={`url(#${gradient})`} />
          {series.map((item) => (
            <path key={item.key} d={path(item.points)} fill="none" stroke={item.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          ))}
        </g>

        {sample ? (
          <text
            x={(left + right) / 2}
            y={(top + bottom) / 2 + (compact ? 6 : 12)}
            textAnchor="middle"
            fontSize={compact ? 17 : Math.min(34, width / 14)}
            fontWeight="900"
            letterSpacing="0.06em"
            fill="#8a4b00"
            fillOpacity="0.42"
            pointerEvents="none"
          >
            {compact ? "SAMPLE" : "SAMPLE · NOT REAL"}
          </text>
        ) : null}

        {day !== null ? (
          <g pointerEvents="none">
            <line x1={x(day)} x2={x(day)} y1={top} y2={bottom} stroke="#7b8494" />
            {read.map(({ item, point }) => (
              <circle key={item.key} cx={x(point[0])} cy={y(point[1])} r="4.5" fill={item.color} stroke={surface} strokeWidth="2" />
            ))}
          </g>
        ) : null}
      </svg>
      {axisLabel ? <span className="sr-only">Vertical axis: {axisLabel}. Horizontal axis: date.</span> : null}

      {day !== null ? (
        <div
          role="status"
          className="pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-[#101828] px-3 py-2 text-[12px] leading-[17px] text-white shadow-[0_8px_20px_-8px_rgba(16,24,40,0.5)]"
          style={{ left: tipAt, bottom: compact ? "calc(100% + 2px)" : undefined, top: compact ? undefined : 0 }}
        >
          <span className="block text-white/80">{formatDay(day)}</span>
          {read.map(({ item, point }) => (
            <span key={item.key} className="flex items-center gap-2">
              {series.length > 1 ? <span aria-hidden="true" className="h-[3px] w-3 rounded-full" style={{ background: item.color }} /> : null}
              {series.length > 1 ? `${item.label} ` : ""}
              <strong>{format(point[1])}</strong>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
