/**
 * ForexLAB Access referral program: its terms and the code an invited visitor arrives with.
 * The dashboard applies and shows the same terms; change both together.
 *
 * A shared link is "<this site>/?ref=CODE". The code travels only in link addresses: it is
 * added to links between pages of this site and to the Rebate sign-in and sign-up links. No
 * cookie or browser storage is used, and analytics never receives it.
 */

export const REFERRAL_RATE = 10;
export const REFERRAL_HIGHER_RATE = 20;
export const REFERRAL_HIGHER_AFTER = 10;
export const REFERRAL_MONTHS = 12;

/**
 * Off unless the build sets NEXT_PUBLIC_ACCESS_REFERRALS=open: no page, link or code. It also
 * needs open onboarding, because an invitation leads to a sign-up for Access.
 */
export const REFERRALS_OPEN =
  process.env.NEXT_PUBLIC_ACCESS_REFERRALS === "open" && process.env.NEXT_PUBLIC_ACCESS_ONBOARDING === "open";

const CODE = /^[A-Z0-9]{4,16}$/;

/** The referral code in a query string, or "" when there is none or it is malformed. */
export function referralCode(search: string): string {
  const code = (new URLSearchParams(search).get("ref") ?? "").trim().toUpperCase();
  return CODE.test(code) ? code : "";
}

/** Rebate pages that lead to the sign-up form and read the code. */
const REBATE_PATHS = /^\/(register|login|dashboard\/advisors\/select\/[^/]+)\/?$/;

/** `href` with the code added, or null when this link does not carry it. */
export function withReferral(href: string, code: string, page: string, rebateUrl: string): string | null {
  if (!code) return null;
  let url: URL;
  let here: URL;
  let rebate: URL;
  try {
    here = new URL(page);
    url = new URL(href, here);
    rebate = new URL(rebateUrl);
  } catch {
    return null;
  }
  const toRebate = url.origin === rebate.origin && REBATE_PATHS.test(url.pathname);
  const toFile = /\.[a-z0-9]+$/i.test(url.pathname);
  const onPage = url.pathname === here.pathname && url.search === here.search;
  if (!toRebate && (url.origin !== here.origin || toFile || onPage)) return null;
  url.searchParams.set("ref", code);
  return url.href;
}
