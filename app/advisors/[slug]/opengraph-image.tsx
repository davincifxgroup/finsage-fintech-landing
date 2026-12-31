import { notFound } from "next/navigation";

import { getPublishedAdvisor } from "@/lib/catalog";
import { socialImage, socialImageSize } from "@/lib/social-image";

export const size = socialImageSize;
export const contentType = "image/png";
export const alt = "Expert Advisor on ForexLAB Access";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const advisor = await getPublishedAdvisor((await params).slug);
  if (!advisor) notFound();
  if (advisor.demonstration) return socialImage("ForexLAB Access · Sample data", advisor.name, "Fictional advisor, not a real product");
  return socialImage("ForexLAB Access · Expert Advisor", advisor.name, `by ${advisor.developer.displayName} · ${advisor.platforms.join(" / ")}`);
}
