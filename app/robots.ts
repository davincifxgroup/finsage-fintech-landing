import type { MetadataRoute } from "next";

import { ACCESS_URL, INDEXABLE } from "@/lib/site";

/** Crawling stays allowed while the site is not indexable: a crawler must be able to read noindex. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(INDEXABLE ? { sitemap: `${ACCESS_URL}/sitemap.xml` } : {}) };
}
