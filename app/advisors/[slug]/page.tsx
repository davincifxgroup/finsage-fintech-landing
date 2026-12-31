import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Arrow, AVAILABILITY, currentAvailability, CatalogImage, DemoLink, Drawdown, Growth, NotProvided, ProfitFactor, ProviderLink, SampleNotice, SampleTag } from "@/components/advisors/parts";
import { Monitoring, MonitoringPanel, MonitoringSwitch } from "@/components/advisors/Monitoring";
import { Backtests, IndependentReview } from "@/components/advisors/Research";
import { TrackRecord } from "@/components/advisors/TrackRecord";
import { AnalyticsPage } from "@/components/analytics/AnalyticsPage";
import { DotLabel, SubpageBackdrop, SubpageHeader } from "@/components/catalog/SubpageHeader";
import { Footer } from "@/components/shared/Footer";
import { OnboardingAction } from "@/components/shared/OnboardingAction";
import { ctaAttributes } from "@/lib/analytics";
import { formatDate, getPublishedAdvisor, PROVIDER_HOSTS, safeAnalysisUrl, safeLink, type AdvisorDetail } from "@/lib/catalog";
import { formatDay, formatPercent, monitoringPeriod, stateText, withFigures, type PerformanceDetail } from "@/lib/performance";
import { ACCESS_URL, advisorTitle, links, selectAdvisorUrl } from "@/lib/site";

type Params = { slug: string };

/*
  No generateStaticParams: that would register this route for static generation with
  on-demand fallback, which conflicts with uncached (revalidate 0) catalog fetches and
  fails at runtime with DYNAMIC_SERVER_USAGE. Pages render on request; the catalog
  fetch itself is cached for ACCESS_CATALOG_REVALIDATE_SECONDS (default 60).
*/

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const advisor = await getPublishedAdvisor((await params).slug);
  if (!advisor) return { title: "Advisor not found | ForexLAB Access" };
  const title = advisorTitle(advisor);
  if (advisor.demonstration) return { title, description: SAMPLE_TEXT, robots: { index: false, follow: false } };
  const description = `${advisor.shortDescription} Monitored track record and independent research. No upfront license payment.`;
  const url = `/advisors/${advisor.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

const SAMPLE_TEXT = "This advisor, its developer and every figure, chart, test and review on this page are fictional. They show how the page works and are not results of any real product.";

/** Structured data without an offer, a price or a rating: none is published. */
function structuredData(advisor: AdvisorDetail) {
  const { developer } = advisor;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: advisor.name,
    description: advisor.shortDescription,
    applicationCategory: "FinanceApplication",
    operatingSystem: advisor.platforms.map((platform) => (platform === "MT4" ? "MetaTrader 4" : "MetaTrader 5")).join(", "),
    url: `${ACCESS_URL}/advisors/${advisor.slug}`,
    ...(advisor.currentVersion ? { softwareVersion: advisor.currentVersion } : {}),
    author: { "@type": "Person", name: developer.displayName, ...(developer.slug ? { url: `${ACCESS_URL}/developers/${developer.slug}` } : {}) },
  }).replace(/</g, "\\u003c");
}

const DRAWDOWN_BASIS = { equity: "by equity", balance: "by closed balance", provider: "provider’s method" };

function Metric({ label, children, note }: { label: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="bg-white p-5">
      <dt className="text-[12px] text-[#5f6775]">{label}</dt>
      <dd className="mt-2 text-[22px] font-black leading-[28px] tracking-[-0.02em] tabular-nums">{children}</dd>
      {note ? <dd className="mt-1 text-[11px] leading-[15px] text-[#5f6775]">{note}</dd> : null}
    </div>
  );
}

function Block({ label, children, id }: { label: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="grid gap-5 border-t border-black/15 py-10 lg:grid-cols-[260px_1fr] lg:gap-12 lg:py-12">
      <h2 className="self-start lg:pt-[3px]"><DotLabel>{label}</DotLabel></h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Prose({ text }: { text: string }) {
  return <p className="whitespace-pre-line text-[15px] leading-[25px] text-[#333]">{text}</p>;
}

/** The key figures of one monitored account, with their source and the public note on it. */
function AccountFigures({ performance, sample }: { performance: PerformanceDetail | null; sample: boolean }) {
  const figures = withFigures(performance);
  const source = sample ? null : safeLink(performance?.sourceUrl, PROVIDER_HOSTS);
  return (
    <>
      {figures ? (
        <>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-[#e1e6ef] bg-[#e1e6ef] sm:grid-cols-3 lg:grid-cols-6">
            <Metric label="All-time growth"><Growth value={figures.growthPct} /></Metric>
            <Metric label="Max drawdown" note={figures.maxDrawdownPct === null ? undefined : DRAWDOWN_BASIS[figures.drawdownBasis ?? "provider"]}>
              <Drawdown value={figures.maxDrawdownPct} level={figures.drawdownLevel} />
            </Metric>
            <Metric label="Profit factor"><ProfitFactor value={figures.profitFactor} /></Metric>
            <Metric label="Monitoring period" note={figures.startedOn ? `since ${formatDay(figures.startedOn)}` : undefined}>
              <span className="text-[17px]">{monitoringPeriod(figures.startedOn, figures.asOf!)}</span>
            </Metric>
            <Metric label="Total trades">{figures.totalTrades?.toLocaleString("en-US") ?? <NotProvided />}</Metric>
            <Metric label="Monthly growth" note={typeof figures.monthlyGrowthPct === "number" ? "average" : undefined}>
              {typeof figures.monthlyGrowthPct === "number" ? formatPercent(figures.monthlyGrowthPct) : <NotProvided />}
            </Metric>
          </dl>
          {/* The dates are in the figures and under the chart; only a warning is repeated here. */}
          {figures.state === "stale" || figures.accountKind === "demo" ? (
            <p className="mt-4 text-[12px] font-bold leading-[19px] text-[#8a4b00]">{stateText(figures)}</p>
          ) : null}
          {source ? (
            <p className="mt-3">
              <ProviderLink href={source} provider={figures.provider} label="Original track record" text="Track record" />
            </p>
          ) : null}
        </>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[#cfd6e3] bg-[#fafbfe] p-6">
          <p className="text-[16px] font-bold">Performance data pending</p>
          <p className="mt-2 max-w-[680px] text-[14px] leading-[22px] text-[#555]">
            ForexLAB shows figures only after it has received authorized monitoring data. Nothing is estimated in the meantime.
          </p>
          {source ? (
            <p className="mt-3">
              <ProviderLink href={source} provider={performance!.provider} label="Original track record" text="Track record" />
            </p>
          ) : null}
        </div>
      )}
      {performance?.scopeNote ? (
        <p className="mt-4 rounded-[10px] border-l-[3px] border-[#2563eb] bg-[#f3f7ff] px-4 py-3 text-[13px] leading-[20px] text-[#333]">{performance.scopeNote}</p>
      ) : null}
    </>
  );
}

/** The day-by-day history of one monitored account. */
function AccountTrack({ performance, name, sample }: { performance: PerformanceDetail | null; name: string; sample: boolean }) {
  const figures = withFigures(performance);
  return performance?.track && figures ? (
    <>
      <TrackRecord sample={sample} track={performance.track} name={`${name}${figures.accountLabel ? `, ${figures.accountLabel}` : ""}`} />
      <p className="mt-6 text-[12px] leading-[19px] text-[#5f6775]">
        Source: {sample ? "fictional sample" : figures.provider}{figures.accountLabel ? ` · ${figures.accountLabel}` : ""}. Data through{" "}
        {formatDay(performance.track.growth[performance.track.growth.length - 1][0])}
        {figures.updatedAt ? `; last successful update ${formatDay(figures.updatedAt)}` : ""}.
      </p>
    </>
  ) : (
    <p className="text-[14px] leading-[22px] text-[#555]">The day-by-day history is not available from this source.</p>
  );
}

export default async function AdvisorPage({ params }: { params: Promise<Params> }) {
  const advisor = await getPublishedAdvisor((await params).slug);
  if (!advisor) {
    notFound();
  }
  const analysisUrl = safeAnalysisUrl(advisor.analysisUrl);
  const sample = advisor.demonstration === true;
  const productUrl = sample ? null : safeLink(advisor.mql5ProductUrl, ["mql5.com"]);
  const mt4ProductUrl = sample ? null : safeLink(advisor.mql5Mt4ProductUrl, ["mql5.com"]);
  const { developer } = advisor;
  // The main account first, then the further ones. They are shown one at a time, never combined.
  const accounts = [advisor.performance, ...(advisor.otherAccounts ?? [])].map((performance, index) => ({
    key: performance?.sourceUrl ?? `account-${index}`,
    label: performance?.accountLabel || `Account ${index + 1}`,
    performance,
  }));
  const availability = currentAvailability(advisor);
  const isOpen = availability === "open" && !sample;
  const facts = [
    ["Platform", advisor.platforms.map((platform) => (platform === "MT4" ? "MetaTrader 4" : "MetaTrader 5")).join(", ")],
    ["Instruments", advisor.instruments.join(", ")],
    ["Timeframes", advisor.timeframes.join(", ")],
    ["Trading style", advisor.tradingStyle],
    ["Current version", advisor.currentVersion],
  ].filter(([, value]) => value);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-white [font-family:Lato,Arial,sans-serif]">
      {sample ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(advisor) }} />}
      <SubpageBackdrop />
      <SubpageHeader />
      <AnalyticsPage route="advisor" catalogMode="live" slug={advisor.slug} title={advisorTitle(advisor)} />

      <Monitoring first={accounts[0].key}>
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-8 lg:px-[60px]">
        <Link href="/advisors" {...ctaAttributes("advisor_detail_back", "catalog")} className="mt-10 inline-flex text-[13px] font-bold lg:mt-14">
          ← All advisors
        </Link>

        {sample ? <SampleNotice className="mt-6">{SAMPLE_TEXT}</SampleNotice> : null}

        <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <CatalogImage src={advisor.image} name={advisor.name} size={176} />
            <h1 className="mt-6 text-[42px] font-black leading-[0.98] tracking-[-0.045em] sm:text-[56px] lg:text-[66px]">{advisor.name}</h1>
            <div className="mt-5 flex items-center gap-3 text-[14px] text-[#555]">
              <CatalogImage src={developer.avatar} name={developer.displayName} size={32} round />
              <span>
                by{" "}
                {developer.slug ? (
                  <Link href={`/developers/${developer.slug}`} {...ctaAttributes("advisor_detail_developer", "developer")} className="font-bold text-[#17387f] hover:underline hover:underline-offset-4">
                    {developer.displayName}
                  </Link>
                ) : (
                  <span className="font-bold text-black">{developer.displayName}</span>
                )}
              </span>
            </div>
            <p className="mt-6 max-w-[620px] text-[17px] leading-[27px] text-[#333]">{advisor.shortDescription}</p>
            <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 text-[14px] sm:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label} className={label === "Trading style" ? "col-span-2 sm:col-span-1" : undefined}>
                  <dt className="text-[12px] text-[#5f6775]">{label}</dt>
                  <dd className="mt-1 font-bold leading-[20px]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside aria-label="Access" className="rounded-[14px] border border-[#dbe4f7] bg-gradient-to-b from-[#f4f8ff] to-white p-7 lg:sticky lg:top-8">
            <p className="text-[24px] font-black leading-[27px] tracking-[-0.03em]">No upfront license payment</p>
            <p className="mt-4 text-[13px] leading-[20px] text-[#333]">
              Broker partner commission funds the service. Access continues while your account stays eligible; it is not ownership
              and not permanent. Access accounts do not earn cashback.
            </p>
            <p className="mt-5 rounded-[9px] border border-[#e1e6ef] bg-white px-4 py-3 text-[12px] leading-[18px] text-[#444]">
              {sample
                ? "This is a sample page. There is no such advisor to select."
                : isOpen
                ? "Select this advisor in your ForexLAB dashboard, then choose the trading account. ForexLAB confirms the account, and the developer issues a license bound to it."
                : availability === "paused"
                  ? "New selections are paused. Existing licenses are not affected."
                  : "This is a research profile. License selection for this advisor is not open yet."}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              {isOpen ? (
                <OnboardingAction
                  href={selectAdvisorUrl(advisor.slug)}
                  analytics={{ placement: "advisor_detail_get_advisor", destination: "dashboard", advisorSlug: advisor.slug }}
                  className="fx-btn fx-btn--primary"
                >
                  Get This Advisor <Arrow />
                </OnboardingAction>
              ) : (
                <span role="link" aria-disabled="true" className="fx-btn fx-btn--primary">{sample ? "Not a real product" : AVAILABILITY[availability]}</span>
              )}
              {accounts.some((item) => item.performance?.track) ? (
                <a href="#track-record" {...ctaAttributes("advisor_detail_track_record", "track_record", advisor.slug)} className={`fx-btn ${isOpen ? "fx-btn--secondary" : "fx-btn--primary"}`}>
                  View Track Record <Arrow />
                </a>
              ) : null}
              {isOpen ? (
                <a href={links.register} {...ctaAttributes("advisor_detail_create_account", "register")} className="fx-btn fx-btn--secondary">
                  Create Account
                </a>
              ) : null}
            </div>
            {productUrl ? (
              <dl className="mt-5 grid gap-2 text-[12px] text-[#444]">
                <div className="flex items-center justify-between gap-2">
                  <dt>Product page</dt>
                  <dd className="flex">
                    <ProviderLink logoOnly href={productUrl} provider="MQL5" label="Original product page" />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt>Free demo</dt>
                  <dd className="flex flex-wrap justify-end gap-1.5">
                    {/* On MQL5 every platform is a product of its own. */}
                    <DemoLink productUrl={productUrl} platform={mt4ProductUrl || advisor.platforms.includes("MT5") ? "MT5" : "MT4"} />
                    {mt4ProductUrl ? <DemoLink productUrl={mt4ProductUrl} platform="MT4" /> : null}
                  </dd>
                </div>
              </dl>
            ) : null}
          </aside>
        </div>

        <section aria-labelledby="metrics-title" className="mt-14 lg:mt-16">
          <h2 id="metrics-title" className="sr-only">Key metrics</h2>
          {sample ? <p className="mb-4"><SampleTag /></p> : null}
          <MonitoringSwitch accounts={accounts} controls="account-figures" />
          <MonitoringPanel id="account-figures" panels={accounts.map((item) => ({ key: item.key, panel: <AccountFigures performance={item.performance} sample={sample} /> }))} />
        </section>

        <div className="mt-16 lg:mt-20">
          {accounts.some((item) => withFigures(item.performance)) ? (
            <Block label="Track record" id="track-record">
              {sample ? <p className="mb-4"><SampleTag /></p> : null}
              <MonitoringSwitch accounts={accounts} controls="account-track" />
              <MonitoringPanel id="account-track" panels={accounts.map((item) => ({ key: item.key, panel: <AccountTrack sample={sample} performance={item.performance} name={advisor.name} /> }))} />
            </Block>
          ) : null}

          <Block label="Developer’s description">
            <p className="mb-4 text-[13px] text-[#5f6775]">Based on information published by the developer. ForexLAB’s own findings are listed separately below.</p>
            <Prose text={advisor.description} />
          </Block>

          <Block label="ForexLAB Independent Review" id="review">
            <IndependentReview review={advisor.review} sample={sample} />
          </Block>

          <Block label="Independent Backtesting" id="backtests">
            <Backtests tests={advisor.backtests} sample={sample} />
          </Block>

          {advisor.evaluationSummary || advisor.evidence.length > 0 || analysisUrl ? (
            <Block label="Evaluation" id="evaluation">
              {advisor.evaluationSummary ? <Prose text={advisor.evaluationSummary} /> : null}
            {analysisUrl ? (
              <p className="mt-4">
                <a
                  href={analysisUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[14px] font-bold underline underline-offset-4"
                >
                  Read full analysis on EA ForexLab <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : null}
              {advisor.evidence.length > 0 ? (
            <ol className="mt-8 grid gap-3" aria-label="Dated evaluation evidence">
              {advisor.evidence.map((item, index) => (
                <li key={`${item.title}-${index}`} className="rounded-[6px] bg-[#f4f4f6] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-[16px] font-bold leading-[22px]">{item.title}</h3>
                    <span className="rounded-full bg-white px-[10px] py-[5px] text-[11px] leading-none">
                      Evaluated {formatDate(item.evaluatedOn)}
                    </span>
                  </div>
                  <dl className="mt-4 grid gap-x-8 gap-y-2 text-[13px] sm:grid-cols-2">
                    {item.periodStart || item.periodEnd ? (
                      <div>
                        <dt className="text-[#707070]">Test period</dt>
                        <dd>{formatDate(item.periodStart)} – {formatDate(item.periodEnd)}</dd>
                      </div>
                    ) : null}
                    <div>
                      <dt className="text-[#707070]">Source</dt>
                      <dd>{item.source}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 whitespace-pre-line text-[14px] leading-[22px] text-[#333]">{item.summary}</p>
                </li>
              ))}
            </ol>
              ) : null}
            </Block>
          ) : null}

          {advisor.knownLimitations ? (
            <Block label="Known limitations">
              <Prose text={advisor.knownLimitations} />
            </Block>
          ) : null}

          {advisor.compatibility.length > 0 ? (
          <Block label="Broker compatibility" id="compatibility">
            <p className="text-[14px] leading-[22px] text-[#555]">
              Only the broker, account type and platform combinations below are approved for this advisor.
            </p>
            {/* Phones: stacked rows, no horizontal scrolling. */}
            <ul className="mt-6 border-t border-black/15 sm:hidden" aria-label="Approved combinations">
              {advisor.compatibility.map((row) => (
                <li key={`m-${row.broker}-${row.accountType}-${row.platform}`} className="border-b border-black/10 py-3">
                  <p className="text-[15px] font-bold">{row.broker}</p>
                  <p className="mt-1 text-[13px] text-[#555]">
                    {row.accountType} · {row.platform}
                    {row.note ? ` · ${row.note}` : ""}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-6 hidden sm:block">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead>
                  <tr className="text-[12px] text-[#707070]">
                    <th scope="col" className="border-b border-black/15 py-3 pr-4 font-normal">Broker</th>
                    <th scope="col" className="border-b border-black/15 py-3 pr-4 font-normal">Account type</th>
                    <th scope="col" className="border-b border-black/15 py-3 pr-4 font-normal">Platform</th>
                    <th scope="col" className="border-b border-black/15 py-3 font-normal">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {advisor.compatibility.map((row) => (
                    <tr key={`${row.broker}-${row.accountType}-${row.platform}`}>
                      <td className="border-b border-black/10 py-3 pr-4 font-bold">{row.broker}</td>
                      <td className="border-b border-black/10 py-3 pr-4">{row.accountType}</td>
                      <td className="border-b border-black/10 py-3 pr-4">{row.platform}</td>
                      <td className="border-b border-black/10 py-3 text-[#555]">{row.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Block>
          ) : null}

          {advisor.licenseTerms ? (
            <Block label="License terms">
              <Prose text={advisor.licenseTerms} />
            </Block>
          ) : null}

          {advisor.supportTerms ? (
            <Block label="Support terms">
              <Prose text={advisor.supportTerms} />
            </Block>
          ) : null}

          <p className="border-t border-black/15 pt-8 text-[12px] leading-[19px] text-[#5f6775]">
            Trading involves risk of capital loss. Past or simulated performance does not predict future results, and a low past
            drawdown does not mean low future risk. Access does not change spreads, commissions or other trading conditions.
          </p>
        </div>
      </div>
      </Monitoring>

      <Footer anchorBase="/" />
    </main>
  );
}
