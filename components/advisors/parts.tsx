import Image from "next/image";

import type { AdvisorCard, Availability } from "@/lib/catalog";
import { formatPercent } from "@/lib/performance";
import { ACCESS_ONBOARDING_OPEN, asset } from "@/lib/site";

export const GROWTH_UP = "#0a7a3f";
export const GROWTH_DOWN = "#b3261e";

/** The product image or avatar at a fixed size; the initial when no image may be published. */
export function CatalogImage({ src, name, size, round = false }: { src: string | null; name: string; size: number; round?: boolean }) {
  const shape = `shrink-0 border border-black/10 object-cover ${round ? "rounded-full" : ""}`;
  const style = { width: size, height: size, borderRadius: round ? undefined : Math.round(size / 4.5) };
  return src ? (
    <Image src={src} alt="" width={size} height={size} className={shape} style={style} />
  ) : (
    <span
      aria-hidden="true"
      className={`${shape} inline-flex items-center justify-center bg-gradient-to-br from-[#f1f5ff] to-[#dfe9fd] font-black text-[#1d4fd7]`}
      style={{ ...style, fontSize: Math.round(size * 0.42) }}
    >
      {name.slice(0, 1)}
    </span>
  );
}

export function Growth({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`tabular-nums ${value < 0 ? "growth-negative" : "growth-positive"} ${className}`}>{formatPercent(value)}</span>
  );
}

/** Green from 1.00 (gross profit covers gross loss), red below it. */
export function ProfitFactor({ value }: { value: number | null | undefined }) {
  return typeof value === "number" ? (
    <span className={`tabular-nums ${value < 1 ? "growth-negative" : "growth-positive"}`}>{value.toFixed(2)}</span>
  ) : (
    <NotProvided />
  );
}

/** Drawdown in red, darker the deeper it was. The level is a scale of the past value, not a rating. */
export function Drawdown({ value, level }: { value: number | null | undefined; level: number | null | undefined }) {
  return value === null || value === undefined || !level ? (
    <NotProvided />
  ) : (
    <span className={`dd-${level} tabular-nums`}>{formatPercent(value, { sign: false })}</span>
  );
}

/** On everything that shows demonstration data; the wording is the same everywhere. */
export const SampleTag = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-[5px] bg-[#8a4b00] px-[7px] py-[4px] text-[10.5px] font-black uppercase leading-none tracking-[0.06em] text-white ${className}`}>
    Sample data
  </span>
);

/** The full explanation, for a page or a section of demonstration data. */
export const SampleNotice = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div role="note" className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border border-[#e0b070] bg-[#fff6e8] px-4 py-3 text-[13px] leading-[20px] text-[#5c3300] ${className}`}>
    <SampleTag />
    <p className="min-w-0 flex-1 basis-[240px]">{children}</p>
  </div>
);

export const NotProvided = () => <span className="text-[13px] font-normal text-[#646b78]">Not provided</span>;

export const Arrow = () => (
  <span aria-hidden="true" className="fx-btn-arrow">
    →
  </span>
);

export const AVAILABILITY: Record<Availability, string> = {
  open: "Available",
  coming_soon: "Coming soon",
  paused: "Paused for new clients",
};

/** Nothing is called available while client onboarding itself is closed. */
export const currentAvailability = (advisor: AdvisorCard): Availability =>
  advisor.availability === "open" && !ACCESS_ONBOARDING_OPEN ? "coming_soon" : advisor.availability;

// Original artwork; sources are listed in components/tools/ResearchToolsStrip.tsx. The Myfxbook
// file is a symbol only, so its name is written next to it.
const PROVIDER_LOGOS: Record<string, { src: string; width: number; height: number; symbol?: boolean }> = {
  MQL5: { src: "/research-tools/mql5.png", width: 154, height: 56 },
  Myfxbook: { src: "/research-tools/myfxbook-app-icon.png", width: 240, height: 240, symbol: true },
};
const PLATFORM_LOGOS = {
  MT4: { name: "MetaTrader 4", src: "/research-tools/mt4.png" },
  MT5: { name: "MetaTrader 5", src: "/research-tools/mt5.png" },
};

/** The free demo of one platform's version, shown as the platform's logo. */
export function DemoLink({ productUrl, platform }: { productUrl: string; platform: "MT4" | "MT5" }) {
  const { name, src } = PLATFORM_LOGOS[platform];
  // MQL5 has no address for a demo itself, only a button on the product page: the text fragment
  // makes the browser scroll to that button and highlight it.
  const href = `${productUrl.split("#")[0]}#:~:text=Free%20Demo`;
  return (
    <a href={href} target="_blank" rel="noopener nofollow" title={`Free demo for ${name} on MQL5`} className="provider-link provider-link--logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(src)} alt="" width={82} height={22} />
      <span className="sr-only">Free demo for {name} on MQL5 (opens in a new tab)</span>
    </a>
  );
}

/** The original page at a monitoring provider or on MQL5, shown as the provider's logo. */
export function ProviderLink({ href, provider, label, text, large = false, logoOnly = false }: {
  href: string;
  provider: string;
  /** What the page is, for screen readers: "Original track record". */
  label: string;
  /** Visible words next to the logo, where the logo alone would not say what opens. */
  text?: string;
  large?: boolean;
  /** No arrow: for a row of logos next to a written label. */
  logoOnly?: boolean;
}) {
  const logo = PROVIDER_LOGOS[provider];
  const height = logo?.symbol ? (large ? 24 : 18) : large ? 19 : 15;
  return (
    <a href={href} target="_blank" rel="noopener nofollow" title={`${label} on ${provider}`} className={`provider-link ${large ? "provider-link--lg" : ""} ${logoOnly ? "provider-link--logo" : ""}`}>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset(logo.src)} alt="" width={Math.round((logo.width / logo.height) * height)} height={height} className={logo.symbol ? "rounded-[5px]" : ""} style={{ height, width: "auto" }} />
      ) : null}
      {!logo || logo.symbol ? <span aria-hidden="true">{provider}</span> : null}
      {text ? <span aria-hidden="true" className="font-normal">{text}</span> : null}
      {logoOnly ? null : <span aria-hidden="true" className="font-normal text-[#5f6775]">↗</span>}
      <span className="sr-only">{label} on {provider} (opens in a new tab)</span>
    </a>
  );
}
