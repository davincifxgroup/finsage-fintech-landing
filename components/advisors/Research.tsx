import { SeriesChart } from "@/components/advisors/SeriesChart";
import { BacktestReports } from "@/components/advisors/BacktestReports";
import { InfoTip } from "@/components/advisors/InfoTip";
import { Drawdown, NotProvided, ProfitFactor, SampleNotice, SampleTag } from "@/components/advisors/parts";
import { curveSeries, formatDate, reportHref, type Backtest, type Review } from "@/lib/catalog";
import { formatPercent, resultTone } from "@/lib/performance";

const BASIS = { equity: "by equity", balance: "by closed balance", provider: "provider’s method" };

function Pending({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[10px] border border-dashed border-[#cfd6e3] bg-[#fafbfe] p-6">
      <p className="text-[16px] font-bold">Research Pending</p>
      <p className="mt-2 max-w-[620px] text-[14px] leading-[22px] text-[#555]">{children}</p>
    </div>
  );
}

/** ForexLAB's own findings; the developer's statements are in a separate section. */
export function IndependentReview({ review, sample = false }: { review: Review | null; sample?: boolean }) {
  if (!review) {
    return <Pending>ForexLAB has not completed its own review of this advisor yet. The description above comes from the developer.</Pending>;
  }
  const texts = [
    ["Trading logic", review.tradingLogic],
    ["Risk", review.riskAnalysis],
    ["Grid and martingale", [review.gridMartingale, review.gridMartingaleNote].filter(Boolean).join(". ")],
    ["Sensitivity to trading conditions", review.sensitivity],
    ["Test results", review.testingResults],
  ].filter(([, text]) => text);
  return (
    <div>
      {sample ? <SampleNotice className="mb-5">An example of how a review looks. ForexLAB has not reviewed any real product here.</SampleNotice> : (
      <p className="text-[13px] text-[#5f6775]">
        Researched by ForexLAB · {formatDate(review.reviewedOn)}
        {review.version ? ` · version ${review.version}` : ""}
      </p>
      )}
      <p className="mt-4 whitespace-pre-line text-[18px] leading-[28px]">{review.conclusion}</p>
      {review.strengths.length + review.weaknesses.length > 0 ? (
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {([["Strengths", review.strengths], ["Weaknesses", review.weaknesses]] as const).map(([title, items]) =>
            items.length > 0 ? (
              <div key={title} className="rounded-[10px] bg-[#f5f7fc] p-5">
                <h3 className="text-[14px] font-bold">{title}</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-[21px] text-[#333]">
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ) : null,
          )}
        </div>
      ) : null}
      <dl className="mt-7 space-y-6">
        {texts.map(([title, text]) => (
          <div key={title}>
            <dt className="text-[14px] font-bold">{title}</dt>
            <dd className="mt-2 whitespace-pre-line text-[15px] leading-[25px] text-[#333]">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Historical tests run by ForexLAB: simulated results, kept apart from live monitoring. */
export function Backtests({ tests, sample = false }: { tests: Backtest[]; sample?: boolean }) {
  if (tests.length === 0) {
    return <Pending>Independent backtests of this advisor have not been published yet.</Pending>;
  }
  // "EURUSD H1"; the full title when two tests would read the same.
  const short = tests.map((test) => [test.symbol, test.timeframe].filter(Boolean).join(" "));
  const reports = tests.map((test, index) => ({
    key: `${index}-${test.title}`,
    label: short[index] && short.filter((name) => name === short[index]).length === 1 ? short[index] : test.title,
    title: test.title,
    report: reportHref(test.reportUrl),
    panel: <Report test={test} sample={sample} />,
  }));
  return (
    <div>
      {sample ? <SampleNotice className="mb-5">Fictional tests, reports and figures. Nothing here was tested.</SampleNotice> : null}
      <p className="text-[14px] leading-[22px] text-[#555]">
        Simulated results from historical data, not trading on an account. They are not combined with the monitored track record.
      </p>
      <BacktestReports items={reports} />
    </div>
  );
}

const ratio = (kind: "calmar" | "sortino", value: number | null | undefined) =>
  typeof value === "number" ? <span key={kind} className={`tabular-nums ${resultTone(kind, value)}`}>{formatPercent(value, { sign: false, unit: false })}</span> : null;

const EXPLAINED: Record<string, string> = {
  "Calmar ratio":
    "Growth compared with drawdown: average yearly growth divided by the maximum drawdown. At 1.00 the two are equal; higher is better. Calculated by ForexLAB from this test.",
  "Sortino ratio":
    "Return compared with losses: average monthly return divided by the size of the losing months, annualized. Higher is better. Calculated by ForexLAB from closed trades, so open losses are not included.",
};

/** The figures, chart and notes of one test. */
function Report({ test, sample }: { test: Backtest; sample: boolean }) {
  const { balance, equity } = curveSeries(test.curve);
  const facts: [string, React.ReactNode][] = [
    ["Net profit", test.netProfitPct === null ? <NotProvided key="n" /> : <span key="n" className={`tabular-nums ${resultTone("netProfit", test.netProfitPct)}`}>{formatPercent(test.netProfitPct)}</span>],
    ["Max drawdown", <span key="d"><Drawdown value={test.maxDrawdownPct} level={test.drawdownLevel} />{test.maxDrawdownPct === null ? null : <span className="ml-2 text-[12px] font-normal text-[#5f6775]">{BASIS[test.drawdownBasis]}</span>}</span>],
    ["Profit factor", <ProfitFactor key="p" value={test.profitFactor} />],
    ["Trades", test.totalTrades?.toLocaleString("en-US") ?? <NotProvided key="t" />],
    ["Test period", `${formatDate(test.periodStart)} – ${formatDate(test.periodEnd)}`],
    ["Instrument", [test.symbol, test.timeframe].filter(Boolean).join(", ")],
    ["EA version", test.version],
    ["History quality", test.historyQuality],
    ["Data provider", test.dataProvider],
    ["Commission", test.commission],
    ["Spread", test.spread],
    ["Tested on", formatDate(test.testedOn)],
    ["Calmar ratio", ratio("calmar", test.calmarRatio)],
    ["Sortino ratio", ratio("sortino", test.sortinoRatio)],
  ];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[18px] font-black tracking-[-0.02em]">{test.title}</h3>
        <span className="flex items-center gap-2">
          {sample ? <SampleTag /> : null}
          <span className="rounded-full border border-[#d5dce9] px-[10px] py-[5px] text-[11px] font-bold leading-none">Backtest · {test.platform}</span>
        </span>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[14px] font-bold md:grid-cols-4">
        {facts.map(([label, value]) =>
          value ? (
            <div key={label}>
              <dt className="flex items-center gap-[6px] text-[12px] font-normal text-[#5f6775]">
                {label}
                {EXPLAINED[label] ? <InfoTip label={`What is the ${label}?`}>{EXPLAINED[label]}</InfoTip> : null}
              </dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      {balance.length > 1 ? (
        <div className="mt-6">
          <p className="mb-2 flex flex-wrap gap-5 text-[12px] text-[#5f6775]">
            <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-[#5b4bc4]" />Balance</span>
            {equity.length > 1 ? <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-[#c2410c]" />Equity</span> : null}
          </p>
          <SeriesChart
            sample={sample}
            unit="money"
            height={260}
            label={`Backtest balance, ${test.title}`}
            axisLabel="account balance in the test"
            series={[
              { key: "balance", label: "Balance", color: "#5b4bc4", points: balance },
              ...(equity.length > 1 ? [{ key: "equity", label: "Equity", color: "#c2410c", points: equity }] : []),
            ]}
          />
        </div>
      ) : null}
      {test.notes ? <p className="mt-5 whitespace-pre-line text-[14px] leading-[22px] text-[#333]">{test.notes}</p> : null}
    </>
  );
}
