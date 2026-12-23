/**
 * Pure helpers for displaying monitored performance (tests/performance). Every figure comes
 * from the Rebate API; the only calculation here is re-basing a chosen period, which the
 * page labels as a ForexLAB recalculation.
 */
export type Point = [day: string, value: number];

export type PerformanceState = "live" | "current" | "recorded" | "stale" | "pending" | "link_only";

export type Performance = {
  provider: string;
  sourceUrl: string;
  accountLabel: string;
  scopeNote: string;
  state: PerformanceState;
  /** Everything below is present only when figures may be shown. */
  origin?: "api" | "export" | "recorded";
  accountKind?: "real" | "demo" | "unverified";
  asOf?: string;
  updatedAt?: string | null;
  startedOn?: string | null;
  growthPct?: number;
  maxDrawdownPct?: number | null;
  drawdownLevel?: 1 | 2 | 3 | 4 | 5 | null;
  drawdownBasis?: "equity" | "balance" | "provider";
  profitFactor?: number | null;
  totalTrades?: number | null;
  monthlyGrowthPct?: number | null;
  spark?: Point[];
};

export type YearReturns = { year: number; months: (number | null)[]; total: number };

export type Track = {
  origin: "api" | "export" | "recorded";
  growth: Point[];
  equity: Point[];
  drawdown: Point[];
  returns: YearReturns[];
};

export type PerformanceDetail = Performance & { track?: Track | null };

/** Performance with displayable figures, or null (pending, link only, no source). */
export function withFigures<T extends Performance>(performance: T | null | undefined) {
  return performance && typeof performance.growthPct === "number" ? (performance as T & { growthPct: number }) : null;
}

export function formatPercent(value: number, { sign = true, digits = 2, unit = true } = {}): string {
  const text = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const isZero = Number(Math.abs(value).toFixed(digits)) === 0;
  return `${isZero ? "" : value < 0 ? "−" : sign ? "+" : ""}${text}${unit ? "%" : ""}`;
}

export function formatDay(day: string, month: "short" | "long" = "short"): string {
  return new Date(`${day.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month, day: "numeric", timeZone: "UTC" });
}

/** "2023–2026", or "Jul – Dec 2026" within one year. */
export function monitoringPeriod(startedOn: string | null | undefined, asOf: string): string {
  if (!startedOn) return `Until ${formatDay(asOf)}`;
  const [from, to] = [startedOn.slice(0, 4), asOf.slice(0, 4)];
  if (from !== to) return `${from}–${to}`;
  const month = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return startedOn.slice(0, 7) === asOf.slice(0, 7) ? `${month(asOf)} ${to}` : `${month(startedOn)} – ${month(asOf)} ${to}`;
}

/** One line on how current the figures are and what kind of account they describe. "Live"
 *  only for a real account that the provider's official API confirmed recently. */
export function stateText(performance: Performance): string {
  const day = performance.asOf ? formatDay(performance.asOf) : "";
  if (performance.accountKind === "demo") return `Demo account · figures from ${day}`;
  switch (performance.state) {
    case "live":
      return `Live account · updated ${day}`;
    case "current":
      return `Updated ${day} · account type not verified`;
    case "recorded":
      return `As of ${day}`;
    case "stale":
      return `Data delayed · last figures from ${day}`;
    default:
      return "Performance data pending";
  }
}

/** Who produced the figures, in plain words. */
export function originText(performance: Performance): string {
  switch (performance.origin) {
    case "api":
      return `Reported by ${performance.provider} through its official API.`;
    case "export":
      return `Calculated by ForexLAB from the account history exported by its owner. Results can differ from the figures shown on ${performance.provider}.`;
    case "recorded":
      return `Figures as published on ${performance.provider}, recorded by ForexLAB.`;
    default:
      return "";
  }
}

export const PERIODS = [
  { key: "1M", months: 1 },
  { key: "3M", months: 3 },
  { key: "6M", months: 6 },
  { key: "1Y", months: 12 },
  { key: "All", months: null },
] as const;
export type PeriodKey = (typeof PERIODS)[number]["key"];

/** The calendar day `months` before `day` (the last day of a shorter month). */
export function monthsBefore(day: string, months: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 - months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date, lastDay));
  return target.toISOString().slice(0, 10);
}

/** First day of the period, or null when the history is shorter than it. */
export function periodStart(points: Point[], months: number | null): string | null {
  if (points.length < 2) return null;
  if (months === null) return points[0][0];
  const start = monthsBefore(points[points.length - 1][0], months);
  return start >= points[0][0] ? start : null;
}

/**
 * Cumulative growth re-based to the start of a period: (1 + g) / (1 + g₀) − 1, where g₀ is
 * the last observation on or before `start`. No values are added between observations.
 */
export function rebase(points: Point[], start: string): Point[] {
  let base = 0;
  while (base + 1 < points.length && points[base + 1][0] <= start) base += 1;
  const origin = 1 + points[base][1] / 100;
  return points.slice(base).map(([day, value]) => [day, ((1 + value / 100) / origin - 1) * 100]);
}

export function since(points: Point[], start: string): Point[] {
  let first = 0;
  while (first + 1 < points.length && points[first + 1][0] <= start) first += 1;
  return points.slice(first);
}

/** Round axis values covering [low, high]. */
export function axisTicks(low: number, high: number, count = 4): number[] {
  if (!(high > low)) return [low];
  const rough = (high - low) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? 10 * power;
  const ticks: number[] = [];
  for (let n = Math.floor(low / step); n <= Math.ceil(high / step); n += 1) ticks.push(Number((n * step).toPrecision(12)));
  return ticks;
}
