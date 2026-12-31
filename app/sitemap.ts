import type { MetadataRoute } from "next";

import { getCatalog } from "@/lib/catalog";
import { REFERRALS_OPEN } from "@/lib/referrals";
import { ACCESS_URL, INDEXABLE } from "@/lib/site";

export const revalidate = 3600;

/** Empty while the site is not indexable. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!INDEXABLE) return [];
  const advisors = (await getCatalog()).advisors.filter((advisor) => !advisor.demonstration);
  const developers = [...new Set(advisors.flatMap((advisor) => advisor.developer.slug ?? []))];
  return [
    { url: `${ACCESS_URL}/` },
    { url: `${ACCESS_URL}/advisors` },
    ...(REFERRALS_OPEN ? [{ url: `${ACCESS_URL}/referrals` }] : []),
    ...advisors.map((advisor) => ({ url: `${ACCESS_URL}/advisors/${advisor.slug}` })),
    ...developers.map((slug) => ({ url: `${ACCESS_URL}/developers/${slug}` })),
  ];
}
