import type { Metadata } from "next";
import "./globals.css";

import { Analytics } from "@/components/analytics/Analytics";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { ReferralInvite } from "@/components/referral/ReferralInvite";
import { ACCESS_URL, HOME_TITLE, INDEXABLE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(ACCESS_URL),
  title: HOME_TITLE,
  description:
    "Independently evaluated MT4/MT5 Expert Advisors. The developer issues an account-bound license after your partner account is approved; broker partner commission funds the service.",
  // Not indexable unless the build opts in (NEXT_PUBLIC_ACCESS_INDEXABLE). Until then Nginx
  // also sends "X-Robots-Tag: noindex, nofollow, noarchive" for every response.
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false, noarchive: true },
  openGraph: { type: "website", siteName: "ForexLAB Access", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/favicon.svg` },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
        <ReferralInvite />
        <CookieConsent />
      </body>
    </html>
  );
}
