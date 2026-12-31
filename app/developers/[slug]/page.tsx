import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdvisorCard } from "@/components/advisors/AdvisorCard";
import { CatalogImage, ProviderLink, SampleNotice } from "@/components/advisors/parts";
import { AnalyticsPage } from "@/components/analytics/AnalyticsPage";
import { DotLabel, SubpageBackdrop, SubpageHeader } from "@/components/catalog/SubpageHeader";
import { Footer } from "@/components/shared/Footer";
import { ctaAttributes } from "@/lib/analytics";
import { getDeveloper, safeLink } from "@/lib/catalog";
import { developerTitle } from "@/lib/site";

type Params = { slug: string };

const countText = (count: number) => (count === 1 ? "1 Expert Advisor" : `${count} Expert Advisors`);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const developer = await getDeveloper((await params).slug);
  if (!developer) return { title: "Developer not found | ForexLAB Access" };
  const title = developerTitle(developer);
  if (developer.demonstration) return { title, description: "A fictional developer profile that shows how this page works.", robots: { index: false, follow: false } };
  const description = `${countText(developer.advisorCount)} by ${developer.displayName} on ForexLAB Access, with monitored track records.`;
  const url = `/developers/${developer.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function DeveloperPage({ params }: { params: Promise<Params> }) {
  const developer = await getDeveloper((await params).slug);
  if (!developer || !developer.slug) notFound();

  // Only links that exist and lead where they say; nothing is shown for a missing one.
  const sample = developer.demonstration === true;
  const profiles = (sample ? [] : [
    { label: "Official website", href: safeLink(developer.websiteUrl) },
    { label: "MQL5 profile", provider: "MQL5", href: safeLink(developer.mql5Url, ["mql5.com"]) },
    { label: "Myfxbook profile", provider: "Myfxbook", href: safeLink(developer.myfxbookUrl, ["myfxbook.com"]) },
  ]).filter((profile): profile is { label: string; provider?: string; href: string } => profile.href !== null);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-white [font-family:Lato,Arial,sans-serif]">
      <SubpageBackdrop />
      <SubpageHeader />
      <AnalyticsPage route="developer" catalogMode="live" slug={developer.slug} title={developerTitle(developer)} />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-24 sm:px-8 lg:px-[60px]">
        <Link href="/advisors" {...ctaAttributes("advisor_detail_back", "catalog")} className="mt-10 inline-flex text-[13px] font-bold lg:mt-14">
          ← All advisors
        </Link>

        {sample ? (
          <SampleNotice className="mt-6">This developer and the advisors below are fictional. They show how the page works and are not real people, products or results.</SampleNotice>
        ) : null}

        <div className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-start sm:gap-10 lg:mt-10">
          <CatalogImage src={developer.avatar} name={developer.displayName} size={112} round />
          <div className="min-w-0 max-w-[760px]">
            <DotLabel>EA Developer</DotLabel>
            <h1 className="mt-5 text-[40px] font-black leading-[1] tracking-[-0.045em] sm:text-[54px] lg:text-[64px]">{developer.displayName}</h1>
            <p className="mt-4 text-[14px] text-[#555]">{countText(developer.advisorCount)} on ForexLAB Access</p>
            {developer.bio ? <p className="mt-5 whitespace-pre-line text-[15px] leading-[25px] text-[#333]">{developer.bio}</p> : null}
            {profiles.length > 0 ? (
              <ul className="mt-7 flex flex-wrap gap-3" aria-label="Developer profiles">
                {profiles.map((profile) => (
                  <li key={profile.label}>
                    {profile.provider ? (
                      <ProviderLink large href={profile.href} provider={profile.provider} label="Developer profile" text="Profile" />
                    ) : (
                      <a href={profile.href} target="_blank" rel="noopener nofollow" className="fx-btn fx-btn--secondary">
                        {profile.label} <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <h2 className="mt-16 text-[28px] font-black leading-none tracking-[-0.035em] lg:mt-20">Expert Advisors</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {developer.advisors.map((advisor) => (
            <li key={advisor.slug} className="min-w-0">
              <AdvisorCard advisor={advisor} linkDeveloper={false} />
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[760px] text-[12px] leading-[19px] text-[#5f6775]">
          Past performance does not predict future results. A low past drawdown does not mean low future risk.
        </p>
      </div>

      <Footer anchorBase="/" />
    </main>
  );
}
