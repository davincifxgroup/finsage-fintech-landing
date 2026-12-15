/**
 * Cookie consent shared with ForexLAB Rebate (static/js/consent.js there: same cookie,
 * version, wording and design).
 *
 * One first-party preference cookie, fxl_consent = "<version>.<granted|denied>.<unix s>",
 * stored on NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN (default ea-forexlab.com) when the page is
 * on that domain or a subdomain, host-only elsewhere. A choice made on Access applies on
 * Rebate and the other way round. Authentication and security cookies are untouched.
 *
 * Only Google Analytics needs consent. Until the visitor accepts, lib/analytics.ts never
 * loads gtag.js or sends anything (Consent Mode v2, basic implementation). Our GA4
 * cookies carry the "fxl" prefix (fxl_ga, fxl_ga_<ID>; lib/analytics.ts), so they never
 * share a name with the main WordPress site's own _ga cookies on ea-forexlab.com.
 * Rejecting or withdrawing deletes only the fxl_ga* cookies, on this host and its parent
 * domains. An unknown or older version counts as "no choice".
 */

export type ConsentState = "granted" | "denied";

export const CONSENT_COOKIE = "fxl_consent";
export const CONSENT_VERSION = "1";
const MAX_AGE = 180 * 24 * 60 * 60;
const GA_COOKIE = /^fxl_ga(_[A-Za-z0-9]+)?$/;
export const CONSENT_COOKIE_DOMAIN = (process.env.NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN ?? "ea-forexlab.com")
  .trim()
  .replace(/^\./, "")
  .toLowerCase();

const hasDocument = () => typeof document !== "undefined" && typeof document.cookie === "string";

/** The stored choice of the current version, or null when there is none. */
export function readConsent(): ConsentState | null {
  if (!hasDocument() || !document.cookie) return null;
  for (const pair of document.cookie.split("; ")) {
    if (!pair.startsWith(`${CONSENT_COOKIE}=`)) continue;
    const [version, state] = pair.slice(CONSENT_COOKIE.length + 1).split(".");
    if (version === CONSENT_VERSION && (state === "granted" || state === "denied")) return state;
  }
  return null;
}

export const consentGranted = () => readConsent() === "granted";

function cookieDomain(): string {
  const host = window.location.hostname.toLowerCase();
  const domain = CONSENT_COOKIE_DOMAIN;
  return domain && (host === domain || host.endsWith(`.${domain}`)) ? domain : "";
}

/** Expire our prefixed Google Analytics cookies for the host and each parent domain. */
export function clearAnalyticsCookies() {
  if (!hasDocument()) return;
  const names = document.cookie
    .split("; ")
    .map((pair) => pair.split("=")[0])
    .filter((name) => GA_COOKIE.test(name));
  if (!names.length) return;
  const labels = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < labels.length - 1; i += 1) domains.push(labels.slice(i).join("."));
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

type Listener = (state: ConsentState | null) => void;
const listeners = new Set<Listener>();
let lastState: ConsentState | null | undefined;

export function onConsentChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(state: ConsentState | null) {
  lastState = state;
  if (state !== "granted") clearAnalyticsCookies();
  for (const listener of listeners) {
    try {
      listener(state);
    } catch {
      // A failing listener never blocks the others.
    }
  }
}

/** Store the visitor's choice (shared with Rebate) and apply it at once. */
export function setConsent(state: ConsentState) {
  const domain = cookieDomain();
  document.cookie =
    `${CONSENT_COOKIE}=${CONSENT_VERSION}.${state}.${Math.floor(Date.now() / 1000)}` +
    `; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax` +
    (domain ? `; Domain=${domain}` : "") +
    (window.location.protocol === "https:" ? "; Secure" : "");
  notify(state);
}

/**
 * Re-read the cookie: a choice made on Rebate (or in another tab) applies here as soon as
 * this page is shown again. Also removes leftover GA cookies when there is no consent.
 */
export function syncConsent() {
  const state = readConsent();
  if (lastState === undefined) {
    lastState = state;
    if (state !== "granted") clearAnalyticsCookies();
    return;
  }
  if (state !== lastState) notify(state);
}

/** Opens the preferences panel (footer "Cookie Settings"). */
export const CONSENT_OPEN_EVENT = "fxl-consent-open";
