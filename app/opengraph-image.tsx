import { socialImage, socialImageSize } from "@/lib/social-image";

export const size = socialImageSize;
export const contentType = "image/png";
export const alt = "ForexLAB Access: tested Expert Advisors, no upfront license payment";

export default function Image() {
  return socialImage("ForexLAB Access", "Tested Expert Advisors.", "No upfront license payment");
}
