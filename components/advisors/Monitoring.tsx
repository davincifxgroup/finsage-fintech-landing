"use client";

import { createContext, useContext, useState } from "react";

type Choice = { chosen: string; choose: (key: string) => void };
const MonitoringChoice = createContext<Choice | null>(null);

function useChoice(): Choice {
  const choice = useContext(MonitoringChoice);
  if (!choice) throw new Error("Monitoring parts must be inside <Monitoring>.");
  return choice;
}

/** Holds which monitored account of an advisor is shown, for the figures and the chart alike. */
export function Monitoring({ first, children }: { first: string; children: React.ReactNode }) {
  const [chosen, choose] = useState(first);
  return <MonitoringChoice.Provider value={{ chosen, choose }}>{children}</MonitoringChoice.Provider>;
}

/** Buttons for the advisor's accounts. Absent when there is only one. */
export function MonitoringSwitch({ accounts, controls }: { accounts: { key: string; label: string }[]; controls: string }) {
  const { chosen, choose } = useChoice();
  if (accounts.length < 2) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="text-[12px] text-[#5f6775]">Monitored account</span>
      <div role="group" aria-label="Monitored account" className="flex flex-wrap gap-2">
        {accounts.map((account) => (
          <button
            key={account.key}
            type="button"
            aria-pressed={account.key === chosen}
            aria-controls={controls}
            onClick={() => choose(account.key)}
            className="fx-btn fx-btn--sm fx-btn--choice"
          >
            {account.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The panel of the chosen account. */
export function MonitoringPanel({ id, panels }: { id: string; panels: { key: string; panel: React.ReactNode }[] }) {
  const { chosen } = useChoice();
  const shown = panels.find((item) => item.key === chosen) ?? panels[0];
  return <div key={shown.key} id={id}>{shown.panel}</div>;
}
