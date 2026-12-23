"use client";

import { useState } from "react";

import { SeriesChart } from "@/components/advisors/SeriesChart";
import { GROWTH_DOWN, GROWTH_UP } from "@/components/advisors/parts";
import { formatDay, formatPercent, PERIODS, periodStart, rebase, since, type PeriodKey, type Track } from "@/lib/performance";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pill = (on: boolean) =>
  `min-h-[36px] rounded-full border px-4 text-[12px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] ${
    on ? "border-[#1d4fd7] bg-[#eaf0ff] text-[#17387f]" : "border-[#d5dce9] bg-white text-[#3b4354] enabled:hover:border-[#2563eb]"
  }`;

/** Interactive monitored history: growth (and equity when the source has it), drawdown and
 *  calendar returns. */
export function TrackRecord({ track, name }: { track: Track; name: string }) {
  const [period, setPeriod] = useState<PeriodKey>("All");
  const [hidden, setHidden] = useState<string[]>([]);

  const start = periodStart(track.growth, PERIODS.find((item) => item.key === period)!.months) ?? track.growth[0][0];
  const cut = (points: Track["growth"]) => (period === "All" ? points : rebase(points, start));
  const growth = cut(track.growth);
  const result = growth[growth.length - 1][1];
  const all = [
    { key: "growth", label: "Growth", color: result < 0 ? GROWTH_DOWN : GROWTH_UP, points: growth },
    ...(track.equity.length > 1 ? [{ key: "equity", label: "Equity", color: "#2563eb", points: cut(track.equity) }] : []),
  ];
  const visible = all.filter((item) => !hidden.includes(item.key));
  const drawdown = period === "All" ? track.drawdown : since(track.drawdown, start);

  const toggle = (key: string) =>
    setHidden((now) => (now.includes(key) ? now.filter((item) => item !== key) : now.length + 1 < all.length ? [...now, key] : now));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
          {PERIODS.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={period === item.key}
              disabled={periodStart(track.growth, item.months) === null}
              title={periodStart(track.growth, item.months) === null ? "The history is shorter than this period" : undefined}
              onClick={() => setPeriod(item.key)}
              className={pill(period === item.key)}
            >
              {item.key}
            </button>
          ))}
        </div>
        {all.length > 1 ? (
          <div role="group" aria-label="Shown data" className="flex flex-wrap gap-2">
            {all.map((item) => (
              <button key={item.key} type="button" aria-pressed={!hidden.includes(item.key)} onClick={() => toggle(item.key)} className={`${pill(!hidden.includes(item.key))} inline-flex items-center gap-2`}>
                <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: item.color }} />
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <p className="mt-5 text-[13px] leading-[20px] text-[#444]" aria-live="polite">
        {period === "All" ? "Growth since the start of monitoring" : `Growth over the selected period, from ${formatDay(growth[0][0])}`}:{" "}
        <strong className={result < 0 ? "growth-negative" : "growth-positive"}>{formatPercent(result)}</strong>
        {period === "All" ? null : <span className="text-[#5f6775]"> · recalculated by ForexLAB from the daily data</span>}
      </p>
      <div className="mt-3">
        <SeriesChart series={visible} height={320} label={`Growth of ${name}`} axisLabel="growth in percent" />
      </div>

      <h3 className="mt-10 text-[16px] font-bold">Drawdown</h3>
      <p className="mt-1 text-[13px] leading-[20px] text-[#5f6775]">
        Distance from the highest point of the daily growth curve so far, calculated by ForexLAB. Losses within a day are not
        visible here, so the maximum drawdown reported above can be larger.
      </p>
      <div className="mt-3">
        <SeriesChart
          invert
          signed={false}
          series={[{ key: "drawdown", label: "Drawdown", color: "#cf3a33", points: drawdown }]}
          height={180}
          label={`Drawdown of ${name}`}
          axisLabel="drawdown in percent"
        />
      </div>

      <h3 className="mt-10 text-[16px] font-bold">Monthly and annual returns</h3>
      <p className="mt-1 text-[13px] leading-[20px] text-[#5f6775]">
        In percent, calculated by ForexLAB from the same daily data. The first and the last month can be partial; a dash means no observations.
      </p>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Monthly and annual returns, scrollable">
        <table className="w-full min-w-[660px] border-collapse text-right text-[11.5px] tabular-nums">
          <thead>
            <tr className="text-[#5f6775]">
              <th scope="col" className="border-b border-black/15 py-2 pr-3 text-left font-normal">Year</th>
              {MONTHS.map((month) => (
                <th key={month} scope="col" className="border-b border-black/15 px-1 py-2 font-normal">{month}</th>
              ))}
              <th scope="col" className="border-b border-black/15 py-2 pl-1 font-bold text-black">Total</th>
            </tr>
          </thead>
          <tbody>
            {track.returns.map((row) => (
              <tr key={row.year}>
                <th scope="row" className="border-b border-black/10 py-[10px] pr-3 text-left font-bold">{row.year}</th>
                {row.months.map((value, month) => (
                  <td key={MONTHS[month]} className={`border-b border-black/10 px-1 ${value === null ? "text-[#8a91a0]" : value < 0 ? "growth-negative" : "growth-positive"}`}>
                    {value === null ? "—" : formatPercent(value, { digits: 1, unit: false })}
                  </td>
                ))}
                <td className={`border-b border-black/10 pl-1 font-bold ${row.total < 0 ? "growth-negative" : "growth-positive"}`}>{formatPercent(row.total, { digits: 1, unit: false })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
