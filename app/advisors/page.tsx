import type { Metadata } from "next";

import { AdvisorCard } from "@/components/advisors/AdvisorCard";
import { SampleNotice } from "@/components/advisors/parts";
import { AnalyticsPage } from "@/components/analytics/AnalyticsPage";
import { DotLabel, SubpageBackdrop, SubpageHeader } from "@/components/catalog/SubpageHeader";
import { Footer } from "@/components/shared/Footer";
import { OnboardingAction } from "@/components/shared/OnboardingAction";
import { catalogModeOf } from "@/lib/analytics";
import { getCatalog } from "@/lib/catalog";
import { CATALOG_TITLE, links } from "@/lib/site";

const DESCRIPTION = "Expert Advisors for MT4 and MT5 with monitored track records and independent research. No upfront license payment.";

export const metadata: Metadata = {
  title: CATALOG_TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/advisors" },
  openGraph: { title: CATALOG_TITLE, description: DESCRIPTION, url: "/advisors" },
};

export default async function AdvisorsPage() {
  const { advisors, available } = await getCatalog();
  // Demonstration data is a list of its own and is never counted as an advisor.
  const real = advisors.filter((advisor) => !advisor.demonstration);
  const samples = advisors.filter((advisor) => advisor.demonstration);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-white [font-family:Lato,Arial,sans-serif]">
      <SubpageBackdrop />
      <SubpageHeader />
      <AnalyticsPage route="catalog" catalogMode={catalogModeOf(real)} title={CATALOG_TITLE} />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-24 sm:px-8 lg:px-[60px]">
        <div className="mt-14 max-w-[760px] lg:mt-20">
          <DotLabel>Advisor Catalog</DotLabel>
          <h1 className="mt-6 text-[44px] font-black leading-[0.98] tracking-[-0.045em] sm:text-[58px] lg:text-[72px]">
            Independently Selected Expert Advisors.
          </h1>
          <p className="mt-6 text-[15px] leading-[24px] text-[#555]">
            Each advisor is shown with its developer, its monitored track record and the source of every figure. There is no
            upfront license payment: access continues while your partner account stays eligible, and Access accounts do not earn
            cashback. Trading risk always stays with you.
          </p>
        </div>

        {real.length > 0 ? (
          <>
            <p className="mt-14 text-[13px] text-[#555]">
              {real.length === 1 ? "1 Expert Advisor" : `${real.length} Expert Advisors`}
            </p>
            <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Published advisors">
              {real.map((advisor) => (
                <li key={advisor.slug} className="min-w-0">
                  <AdvisorCard advisor={advisor} />
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[760px] text-[12px] leading-[19px] text-[#5f6775]">
              Past performance does not predict future results. Drawdown colours show the size of the largest past decline only; a
              low past drawdown does not mean low future risk. Monitoring providers calculate growth and drawdown in different
              ways, so figures from different sources are not directly comparable.
            </p>
          </>
        ) : (
          <div className="mt-14 rounded-[6px] bg-[#4e82f3] p-8 text-white sm:p-10">
            <DotLabel light>Advisor Catalog</DotLabel>
            <p className="mt-6 text-[27px] font-bold leading-[30px] tracking-[-0.025em]">
              {available ? "The first advisors are in evaluation." : "The catalog is temporarily unavailable."}
            </p>
            <p className="mt-4 max-w-[560px] text-[14px] leading-[22px] text-white/95">
              {available
                ? samples.length > 0
                  // The sample profiles below are placeholders, so that part of the sentence would be untrue.
                  ? "Listings appear only when they are approved. We do not publish projected returns."
                  : "Listings appear only when they are approved. We do not publish placeholder strategies, projected returns or reviews."
                : "The advisor data could not be loaded. Please try again in a few minutes."}
            </p>
            {available ? (
              <OnboardingAction
                href={links.register}
                analytics={{ placement: "catalog_empty_create_account", destination: "register" }}
                className="mt-8 inline-flex text-[13px] font-bold"
              >
                Create Your Account&nbsp; →
              </OnboardingAction>
            ) : null}
          </div>
        )}

        {samples.length > 0 ? (
          <section aria-labelledby="samples-title" className="mt-16">
            <h2 id="samples-title" className="text-[28px] font-black leading-none tracking-[-0.035em]">Sample Profiles</h2>
            <SampleNotice className="mt-5 max-w-[760px]">
              These advisors, their developers and all their figures are fictional. They show how a profile looks and are not results of any real product.
            </SampleNotice>
            <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Sample profiles">
              {samples.map((advisor) => (
                <li key={advisor.slug} className="min-w-0">
                  <AdvisorCard advisor={advisor} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <Footer anchorBase="/" />
    </main>
  );
}
