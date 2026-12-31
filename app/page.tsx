import type { Metadata } from "next";

import { ChallengesSection } from "@/components/challenges/ChallengesSection";
import { Hero } from "@/components/hero/Hero";
import { InsightsSection } from "@/components/insights/InsightsSection";
import { LearningSection } from "@/components/learning/LearningSection";
import { LandingMotionController } from "@/components/motion/LandingMotionController";
import { RolesSection } from "@/components/roles/RolesSection";
import { BrandTransition } from "@/components/shared/BrandTransition";
import { FinalCTA } from "@/components/shared/FinalCTA";
import { Footer } from "@/components/shared/Footer";
import { ResearchToolsStrip } from "@/components/tools/ResearchToolsStrip";
import { AnalyticsPage } from "@/components/analytics/AnalyticsPage";
import { catalogModeOf } from "@/lib/analytics";
import { getCatalog } from "@/lib/catalog";
import { HOME_TITLE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  // Published advisors from the Rebate catalog API (empty list -> honest empty state).
  const { advisors, available } = await getCatalog();
  return (
    <main className="overflow-x-clip">{/* Pinned sections are a fraction of a pixel too wide on a scaled display. */}
      <AnalyticsPage route="home" catalogMode={catalogModeOf(advisors.filter((advisor) => !advisor.demonstration))} title={HOME_TITLE} />
      <LandingMotionController />
      <Hero />
      <ResearchToolsStrip />
      <InsightsSection />
      <ChallengesSection />
      <RolesSection advisors={advisors} available={available} />
      <LearningSection />
      <FinalCTA />
      <Footer />
      <BrandTransition />
    </main>
  );
}
