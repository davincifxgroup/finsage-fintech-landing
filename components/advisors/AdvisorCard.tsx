import Link from "next/link";

import { SeriesChart } from "@/components/advisors/SeriesChart";
import { Arrow, AVAILABILITY, CatalogImage, currentAvailability, Drawdown, ExternalLink, Growth, GROWTH_DOWN, GROWTH_UP, NotProvided } from "@/components/advisors/parts";
import { ctaAttributes } from "@/lib/analytics";
import { PROVIDER_HOSTS, safeLink, type AdvisorCard as Advisor } from "@/lib/catalog";
import { monitoringPeriod, stateText, withFigures } from "@/lib/performance";

/** One advisor in the catalog and on developer pages. Every card has the same structure and
 *  height, whether or not figures may be shown yet. */
export function AdvisorCard({ advisor, linkDeveloper = true }: { advisor: Advisor; linkDeveloper?: boolean }) {
  const figures = withFigures(advisor.performance);
  const source = safeLink(advisor.performance?.sourceUrl, PROVIDER_HOSTS);
  const href = `/advisors/${advisor.slug}`;
  const { developer } = advisor;

  return (
    <article className="flex h-full flex-col rounded-[14px] border border-[#e1e6ef] bg-white p-6 shadow-[0_10px_30px_-24px_rgba(23,56,127,0.45)] transition-[border-color,box-shadow] duration-300 hover:border-[#bccdf5] hover:shadow-[0_18px_40px_-24px_rgba(23,56,127,0.55)]">
      <header className="flex min-h-[68px] items-start gap-4">
        <CatalogImage src={advisor.image} name={advisor.name} size={56} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] font-black leading-[23px] tracking-[-0.02em]">
            <Link href={href} {...ctaAttributes("catalog_card", "advisor_detail", advisor.slug)} className="hover:underline hover:underline-offset-4">
              {advisor.name}
            </Link>
          </h2>
          <p className="mt-1 text-[13px] leading-[18px] text-[#555]">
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
        <span className="shrink-0 rounded-full border border-[#d5dce9] px-[10px] py-[5px] text-[11px] font-bold leading-none text-[#3b4354]">
          {advisor.platforms.join(" / ")}
        </span>
      </header>

      {figures ? (
        <>
          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[12px] leading-none text-[#5f6775]">All-time growth</p>
              <p className="mt-2 text-[34px] font-black leading-none tracking-[-0.03em]">
                <Growth value={figures.growthPct} />
              </p>
            </div>
            <p className="pb-[2px] text-right text-[12px] leading-[16px] text-[#5f6775]">{monitoringPeriod(figures.startedOn, figures.asOf!)}</p>
          </div>
          <div className="mt-4">
            {figures.spark && figures.spark.length > 1 ? (
              <SeriesChart
                compact
                height={96}
                label={`Growth of ${advisor.name}`}
                series={[{ key: "growth", label: "Growth", color: figures.growthPct < 0 ? GROWTH_DOWN : GROWTH_UP, points: figures.spark }]}
              />
            ) : (
              <p className="flex h-[96px] items-center justify-center rounded-[8px] border border-dashed border-[#cfd6e3] px-4 text-center text-[12px] text-[#5f6775]">
                Growth history is not available from this source.
              </p>
            )}
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-[#e8ebf0] pt-4 text-[15px] font-bold">
            <div>
              <dt className="text-[11px] font-normal text-[#5f6775]">Max drawdown</dt>
              <dd className="mt-[6px]"><Drawdown value={figures.maxDrawdownPct} level={figures.drawdownLevel} /></dd>
            </div>
            <div>
              <dt className="text-[11px] font-normal text-[#5f6775]">Profit factor</dt>
              <dd className="mt-[8px] tabular-nums">{figures.profitFactor?.toFixed(2) ?? <NotProvided />}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-normal text-[#5f6775]">Monitoring</dt>
              <dd className="mt-[8px]">{source ? <ExternalLink href={source}>{figures.provider}</ExternalLink> : figures.provider}</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="mt-6 flex min-h-[238px] flex-1 flex-col justify-center rounded-[10px] border border-dashed border-[#cfd6e3] bg-[#fafbfe] p-5">
          <p className="text-[15px] font-bold">Performance data pending</p>
          <p className="mt-2 text-[13px] leading-[20px] text-[#555]">
            Figures appear here after ForexLAB has received authorized monitoring data. Nothing is estimated in the meantime.
          </p>
          {source ? (
            <p className="mt-3 text-[13px] font-bold">
              <ExternalLink href={source}>Original track record on {advisor.performance!.provider}</ExternalLink>
            </p>
          ) : null}
        </div>
      )}

      <p className="mt-4 text-[12px] leading-[17px] text-[#5f6775]">
        {figures ? stateText(figures) : advisor.shortDescription}
        {figures?.scopeNote ? <> · {figures.scopeNote}</> : null}
      </p>

      <footer className="mt-auto flex items-center justify-between gap-4 pt-5">
        <span className="text-[12px] text-[#5f6775]">{AVAILABILITY[currentAvailability(advisor)]}</span>
        <Link href={href} {...ctaAttributes("catalog_card", "advisor_detail", advisor.slug)} className="fx-btn fx-btn--primary" aria-label={`View Advisor: ${advisor.name}`}>
          View Advisor <Arrow />
        </Link>
      </footer>
    </article>
  );
}
