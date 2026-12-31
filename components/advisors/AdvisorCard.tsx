import Link from "next/link";

import { SeriesChart } from "@/components/advisors/SeriesChart";
import { Arrow, AVAILABILITY, CatalogImage, currentAvailability, Drawdown, Growth, GROWTH_DOWN, GROWTH_UP, NotProvided, ProfitFactor, ProviderLink, SampleTag } from "@/components/advisors/parts";
import { ctaAttributes } from "@/lib/analytics";
import { PROVIDER_HOSTS, safeLink, type AdvisorCard as Advisor } from "@/lib/catalog";
import { monitoringPeriod, stateText, withFigures } from "@/lib/performance";

/** One advisor in the catalog and on developer pages. Every card has the same structure and
 *  height, whether or not figures may be shown yet. */
export function AdvisorCard({ advisor, linkDeveloper = true }: { advisor: Advisor; linkDeveloper?: boolean }) {
  const figures = withFigures(advisor.performance);
  const sample = advisor.demonstration === true;
  // The source of a sample is fictional too: there is no page to open.
  const source = sample ? null : safeLink(advisor.performance?.sourceUrl, PROVIDER_HOSTS);
  const href = `/advisors/${advisor.slug}`;
  const { developer } = advisor;

  return (
    <article className="flex h-full flex-col rounded-[14px] border border-[#c6d1e5] bg-white p-[18px] shadow-[0_1px_3px_rgba(23,56,127,0.08),0_12px_26px_-14px_rgba(23,56,127,0.38)] transition-[border-color,box-shadow] duration-300 hover:border-[#93aee8] hover:shadow-[0_2px_4px_rgba(23,56,127,0.10),0_18px_34px_-14px_rgba(23,56,127,0.5)]">
      {sample ? (
        <p className="-mx-[18px] -mt-[18px] mb-4 flex items-center gap-2 rounded-t-[13px] border-b border-[#e0b070] bg-[#fff6e8] px-[18px] py-[9px] text-[11.5px] leading-[15px] text-[#5c3300]">
          <SampleTag /> Fictional advisor and figures
        </p>
      ) : null}
      <header className="flex items-center gap-3">
        <CatalogImage src={advisor.image} name={advisor.name} size={46} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-black leading-[19px] tracking-[-0.015em]">
            <Link href={href} {...ctaAttributes("catalog_card", "advisor_detail", advisor.slug)} className="hover:underline hover:underline-offset-4">
              {advisor.name}
            </Link>
          </h2>
          <p className="mt-[3px] text-[12px] leading-[16px] text-[#555]">
            by{" "}
            {linkDeveloper && developer.slug ? (
              <Link href={`/developers/${developer.slug}`} {...ctaAttributes("catalog_card_developer", "developer")} className="font-bold text-[#17387f] hover:underline hover:underline-offset-[3px]">
                {developer.displayName}
              </Link>
            ) : (
              <span className="font-bold text-black">{developer.displayName}</span>
            )}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[#d5dce9] px-[8px] py-[4px] text-[10.5px] font-bold leading-none text-[#3b4354]">
          {advisor.platforms.join(" / ")}
        </span>
      </header>

      {figures ? (
        <>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11.5px] leading-none text-[#5f6775]">{sample ? "Sample growth" : "All-time growth"}</p>
              <p className="mt-[6px] text-[26px] font-black leading-none tracking-[-0.03em]">
                <Growth value={figures.growthPct} />
              </p>
            </div>
            <p className="text-right text-[11.5px] leading-[15px] text-[#5f6775]">{monitoringPeriod(figures.startedOn, figures.asOf!)}</p>
          </div>
          <div className="mt-3">
            {figures.spark && figures.spark.length > 1 ? (
              <SeriesChart
                compact
                sample={sample}
                height={68}
                label={`Growth of ${advisor.name}`}
                series={[{ key: "growth", label: "Growth", color: figures.growthPct < 0 ? GROWTH_DOWN : GROWTH_UP, points: figures.spark }]}
              />
            ) : (
              // No daily history from this source: its other reported figures instead of an empty chart.
              <dl className="grid h-[68px] grid-cols-2 items-center divide-x divide-[#dbe3f1] rounded-[9px] bg-[#f4f7fd] text-[15px] font-bold tabular-nums">
                <div className="px-3">
                  <dt className="text-[11px] font-normal text-[#5f6775]">Total trades</dt>
                  <dd className="mt-[3px]">{figures.totalTrades?.toLocaleString("en-US") ?? <NotProvided />}</dd>
                </div>
                <div className="px-3">
                  <dt className="text-[11px] font-normal text-[#5f6775]">Avg. monthly</dt>
                  <dd className="mt-[3px]">{typeof figures.monthlyGrowthPct === "number" ? <Growth value={figures.monthlyGrowthPct} /> : <NotProvided />}</dd>
                </div>
              </dl>
            )}
          </div>
          <dl className="mt-3 grid grid-cols-[1fr_0.8fr_1.25fr] gap-2 border-t border-[#e1e6ef] pt-3 text-[14px] font-bold">
            <div>
              <dt className="text-[11px] font-normal text-[#5f6775]">Max drawdown</dt>
              <dd className="mt-[6px]"><Drawdown value={figures.maxDrawdownPct} level={figures.drawdownLevel} /></dd>
            </div>
            <div>
              <dt className="text-[11px] font-normal text-[#5f6775]">Profit factor</dt>
              <dd className="mt-[6px]"><ProfitFactor value={figures.profitFactor} /></dd>
            </div>
            <div>
              <dt className="text-[11px] font-normal text-[#5f6775]">Monitoring</dt>
              <dd className="mt-[3px]">{source ? <ProviderLink href={source} provider={figures.provider} label="Original track record" /> : sample ? "Fictional" : figures.provider}</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="mt-4 flex min-h-[150px] flex-1 flex-col justify-center rounded-[10px] border border-dashed border-[#c6d1e5] bg-[#fafbfe] p-4">
          <p className="text-[14px] font-bold">Performance data pending</p>
          <p className="mt-1 text-[12px] leading-[17px] text-[#555]">
            Figures appear here after ForexLAB has received authorized monitoring data. Nothing is estimated in the meantime.
          </p>
          {source ? (
            <p className="mt-3">
              <ProviderLink href={source} provider={advisor.performance!.provider} label="Original track record" text="Track record" />
            </p>
          ) : null}
        </div>
      )}

      {/* Only a warning about the figures; the scope of the account is explained on the advisor's page. */}
      {!figures ? (
        <p className="mt-3 text-[11.5px] leading-[16px] text-[#5f6775]">{advisor.shortDescription}</p>
      ) : figures.state === "stale" || figures.accountKind === "demo" ? (
        <p className="mt-3 text-[11.5px] leading-[16px] text-[#8a4b00]">{stateText(figures)}</p>
      ) : null}

      <footer className="mt-auto flex items-center justify-between gap-3 pt-4">
        <span className="text-[12px] text-[#5f6775]">{sample ? "Not a real product" : AVAILABILITY[currentAvailability(advisor)]}</span>
        <Link href={href} {...ctaAttributes("catalog_card", "advisor_detail", advisor.slug)} className="fx-btn fx-btn--primary fx-btn--sm" aria-label={`${sample ? "View Sample" : "View Advisor"}: ${advisor.name}`}>
          {sample ? "View Sample" : "View Advisor"} <Arrow />
        </Link>
      </footer>
    </article>
  );
}
