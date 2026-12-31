import { notFound } from "next/navigation";

import { getDeveloper } from "@/lib/catalog";
import { socialImage, socialImageSize } from "@/lib/social-image";

export const size = socialImageSize;
export const contentType = "image/png";
export const alt = "Expert Advisor developer on ForexLAB Access";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const developer = await getDeveloper((await params).slug);
  if (!developer) notFound();
  if (developer.demonstration) return socialImage("ForexLAB Access · Sample data", developer.displayName, "Fictional developer profile");
  return socialImage("ForexLAB Access · EA Developer", developer.displayName, "Expert Advisors with monitored track records");
}
