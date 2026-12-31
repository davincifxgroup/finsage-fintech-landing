/**
 * ForexLAB Access catalog: read-only client for the Rebate (Django) public API.
 *
 * Django is the source of truth for real listings. This site never reads Django's
 * database. Data is fetched on the server (build time + incremental
 * revalidation) from:
 *
 *   GET {ACCESS_CATALOG_API_URL}/advisors/          -> { version, generatedAt, advisors: AdvisorCard[] }
 *   GET {ACCESS_CATALOG_API_URL}/advisors/{slug}/   -> { version, advisor: AdvisorDetail }  (404 if not public)
 *   GET {ACCESS_CATALOG_API_URL}/developers/{slug}/ -> { version, developer: DeveloperDetail }  (404 if not public)
 *
 * ACCESS_CATALOG_API_URL must be set explicitly (for example
 * https://rebate.ea-forexlab.com/api/access/catalog in production, or a local Django
 * URL for review). There is deliberately no default host: an unset variable must never
 * send requests to a real environment. Unset = catalog unavailable = empty state.
 * ACCESS_CATALOG_REVALIDATE_SECONDS (default 60; 0 = no caching, for local review) applies to the
 * list. Advisor and developer pages always read the current record.
 *
 * If the API cannot be reached, lists say that the catalog is temporarily unavailable and a
 * single page fails with an error, never with "not found". There is no fallback data: every
 * advisor, figure and image shown comes from Django. License prices are not part of the API.
 *
 * Import only from server components (pages/layouts): the API URL is server config.
 */
import { unstable_rethrow } from "next/navigation";

import type { Performance, PerformanceDetail, Point } from "@/lib/performance";
import { MAIN_SITE_URL, REBATE_URL } from "@/lib/site";

export const CATALOG_API_VERSION = 2;

/** `demonstration` (absent from an older API): a fictional sample that every page must label. */
export type Developer = { displayName: string; slug: string | null; avatar: string | null; demonstration?: boolean };
export type Availability = "open" | "coming_soon" | "paused";

export type AdvisorCard = {
  slug: string;
  name: string;
  demonstration?: boolean;
  developer: Developer;
  image: string | null;
  shortDescription: string;
  platforms: string[];
  instruments: string[];
  timeframes: string[];
  tradingStyle: string;
  brokers: string[];
  availability: Availability;
  performance: Performance | null;
  publishedAt: string | null;
};

export type DeveloperDetail = Developer & {
  bio: string;
  websiteUrl: string | null;
  mql5Url: string | null;
  myfxbookUrl: string | null;
  advisorCount: number;
  advisors: AdvisorCard[];
};

export type Evidence = {
  title: string;
  evaluatedOn: string;
  periodStart: string | null;
  periodEnd: string | null;
  source: string;
  summary: string;
};

export type Compatibility = { broker: string; accountType: string; platform: string; note: string };

export type Review = {
  reviewedOn: string;
  version: string;
  tradingLogic: string;
  strengths: string[];
  weaknesses: string[];
  riskAnalysis: string;
  gridMartingale: string;
  gridMartingaleNote: string;
  sensitivity: string;
  testingResults: string;
  conclusion: string;
};

export type Backtest = {
  title: string;
  platform: string;
  version: string;
  symbol: string;
  timeframe: string;
  periodStart: string;
  periodEnd: string;
  testedOn: string;
  totalTrades: number | null;
  netProfitPct: number | null;
  profitFactor: number | null;
  maxDrawdownPct: number | null;
  drawdownLevel: 1 | 2 | 3 | 4 | 5 | null;
  drawdownBasis: "equity" | "balance" | "provider";
  /** Absent from an older API; null for less than a year of data. */
  calmarRatio?: number | null;
  sortinoRatio?: number | null;
  historyQuality: string;
  dataProvider: string;
  commission: string;
  spread: string;
  notes: string;
  curve: [day: string, balance: number, equity: number | null][];
  reportUrl: string | null;
};

export type AdvisorDetail = Omit<AdvisorCard, "performance"> & {
  performance: PerformanceDetail | null;
  /** Further monitored accounts of the same advisor; absent from an older API. */
  otherAccounts?: PerformanceDetail[];
  description: string;
  currentVersion: string;
  mql5ProductUrl: string | null;
  /** Set when the MetaTrader 4 version is a separate MQL5 product; absent from an older API. */
  mql5Mt4ProductUrl?: string | null;
  evaluationSummary: string;
  evidence: Evidence[];
  review: Review | null;
  backtests: Backtest[];
  knownLimitations: string;
  compatibility: Compatibility[];
  licenseTerms: string;
  supportTerms: string;
  updatedAt: string;
  /** Optional ForexLAB-managed article on the EA ForexLab main site; null when absent. */
  analysisUrl?: string | null;
};

export type Catalog = { advisors: AdvisorCard[]; available: boolean };

let warnedMissingUrl = false;

/** Configured API base, or null when ACCESS_CATALOG_API_URL is not set. */
const apiBase = (): string | null => {
  const value = process.env.ACCESS_CATALOG_API_URL?.trim();
  if (!value) {
    if (!warnedMissingUrl) {
      console.error("[access-catalog] ACCESS_CATALOG_API_URL is not set; showing the empty catalog.");
      warnedMissingUrl = true;
    }
    return null;
  }
  return value.replace(/\/$/, "");
};

const LIST_PATH = "/advisors/";

const revalidateSeconds = () => {
  const raw = Number(process.env.ACCESS_CATALOG_REVALIDATE_SECONDS ?? "60");
  return Number.isFinite(raw) && raw >= 0 ? raw : 60;
};

/** Only the list is cached. Next.js replaces a cached response only with a successful one, so a
 *  cached profile would stay public after it is withdrawn or the API is switched off. */
const fetchOptions = (path: string): RequestInit & { next?: { revalidate: number } } => {
  const seconds = path === LIST_PATH ? revalidateSeconds() : 0;
  return seconds === 0 ? { cache: "no-store" } : { next: { revalidate: seconds } };
};

// Shared public slug policy: Django refuses any other slug before publication
// (PUBLIC_SLUG_PATTERN in apps/access_catalog/models.py), so this never hides a
// published advisor. Keep the two patterns identical.
const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

/** Images come from the catalog server's media folder; any other path is ignored. */
export const MEDIA_PATH = "/media/access_catalog/";
const image = (path: string | null): string | null => {
  const base = apiBase();
  return base && path?.startsWith(MEDIA_PATH) ? new URL(path, base).toString() : null;
};

const developer = <T extends Developer>(value: T): T => ({
  ...value,
  avatar: image(value.avatar),
  slug: value.slug && isSlug(value.slug) ? value.slug : null,
});
const card = <T extends { image: string | null; developer: Developer }>(value: T): T => ({
  ...value,
  image: image(value.image),
  developer: developer(value.developer),
});

class CatalogUnavailable extends Error {}

/** Django's own answer for a record that is not public. Any other 404 comes from an API that is
 *  switched off (ACCESS_PUBLIC_CATALOG_ENABLED) or from a wrong address: an outage. */
const isNotPublic = async (response: Response) => {
  const body = await response.json().catch(() => null);
  return body?.detail === "Not found.";
};

/** The payload's `key`, or null when the record is not public. Throws CatalogUnavailable for
 *  anything else. */
async function read<T>(path: string, key: string): Promise<T | null> {
  const base = apiBase();
  if (!base) throw new CatalogUnavailable("ACCESS_CATALOG_API_URL is not set");
  let problem: string;
  try {
    const response = await fetch(`${base}${path}`, fetchOptions(path));
    if (response.status === 404 && (await isNotPublic(response))) return null;
    if (response.ok) {
      const body = await response.json();
      if (body?.version === CATALOG_API_VERSION && body[key]) return body[key] as T;
      problem = "unexpected payload";
    } else {
      problem = `HTTP ${response.status}`;
    }
  } catch (error) {
    // Let Next.js control-flow signals (dynamic rendering, notFound, redirect) through.
    unstable_rethrow(error);
    problem = (error as Error).message;
  }
  console.error(`[access-catalog] ${path}: ${problem}`);
  throw new CatalogUnavailable(problem);
}

/** Published advisors; `available: false` when the catalog could not be read. */
export async function getCatalog(): Promise<Catalog> {
  try {
    const advisors = await read<AdvisorCard[]>(LIST_PATH, "advisors");
    return Array.isArray(advisors) ? { advisors: advisors.map(card), available: true } : { advisors: [], available: false };
  } catch (error) {
    unstable_rethrow(error);
    return { advisors: [], available: false };
  }
}

/** null when the advisor is not public. Throws when the catalog cannot be read. */
export async function getPublishedAdvisor(slug: string): Promise<AdvisorDetail | null> {
  if (!isSlug(slug)) return null;
  const advisor = await read<AdvisorDetail>(`/advisors/${slug}/`, "advisor");
  return advisor && card(advisor);
}

/** null when the developer has no public page. Throws when the catalog cannot be read. */
export async function getDeveloper(slug: string): Promise<DeveloperDetail | null> {
  if (!isSlug(slug)) return null;
  const found = await read<DeveloperDetail>(`/developers/${slug}/`, "developer");
  return found && { ...developer(found), advisors: found.advisors.map(card) };
}

/** Public download address of an original tester report. */
export const reportHref = (path: string | null): string | null =>
  path && /^\/api\/access\/catalog\/backtests\/[0-9a-f-]{36}\/report\/$/.test(path) ? `${REBATE_URL}${path}` : null;

/** An https link from the catalog on one of `hosts` ("www." accepted), or null. */
export function safeLink(value: string | null | undefined, hosts?: string[]): string | null {
  try {
    const url = new URL(value ?? "");
    const ok = url.protocol === "https:" && !url.username && !url.password && (!hosts || hosts.includes(url.hostname.replace(/^www\./, "")));
    return ok ? url.toString() : null;
  } catch {
    return null;
  }
}

export const PROVIDER_HOSTS = ["mql5.com", "myfxbook.com"];

export const curveSeries = (curve: Backtest["curve"]): { balance: Point[]; equity: Point[] } => ({
  balance: curve.map(([day, balance]) => [day, balance]),
  equity: curve.flatMap(([day, , equity]) => (equity === null ? [] : [[day, equity] as Point])),
});

/**
 * The analysis link only if it is an article on the configured EA ForexLab main site
 * (same scheme and host, "www." accepted, no credentials or port). Django validates it
 * too; this keeps the page from ever linking elsewhere if the API returned something odd.
 */
export function safeAnalysisUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    const main = new URL(MAIN_SITE_URL);
    const host = main.hostname.toLowerCase().replace(/^www\./, "");
    const allowed = [host, `www.${host}`];
    const ok =
      url.protocol === main.protocol &&
      allowed.includes(url.hostname.toLowerCase()) &&
      url.port === main.port &&
      !url.username &&
      !url.password &&
      url.pathname.length > 1;
    return ok ? url.toString() : null;
  } catch {
    return null;
  }
}

export function formatDate(value: string | null) {
  if (!value) {
    return "";
  }
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}
