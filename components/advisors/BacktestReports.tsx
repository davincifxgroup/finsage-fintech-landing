"use client";

import { useState } from "react";

export type ReportItem = { key: string; label: string; title: string; report: string | null; panel: React.ReactNode };

/** One backtest at a time. The buttons next to the download switch the whole card: figures,
 *  chart, notes and the file that is downloaded. */
export function BacktestReports({ items }: { items: ReportItem[] }) {
  const [chosen, setChosen] = useState(items[0].key);
  const item = items.find((other) => other.key === chosen) ?? items[0];
  return (
    <div className="mt-6 rounded-[14px] border border-[#e1e6ef] p-5 sm:p-7">
      <div key={item.key} id="backtest-report">{item.panel}</div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {item.report ? (
          <a href={item.report} className="fx-btn fx-btn--secondary">
            Download Original Report<span className="sr-only">: {item.title}</span>
          </a>
        ) : null}
        {items.length > 1 ? (
          <div role="group" aria-label="Backtest reports" className="flex flex-wrap gap-2">
            {items.map((other) => (
              <button
                key={other.key}
                type="button"
                title={other.title}
                aria-pressed={other.key === item.key}
                aria-controls="backtest-report"
                onClick={() => setChosen(other.key)}
                className="fx-btn fx-btn--choice"
              >
                {other.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">{items.length > 1 ? `Shown report: ${item.title}` : ""}</p>
    </div>
  );
}
