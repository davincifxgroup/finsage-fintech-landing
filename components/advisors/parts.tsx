import Image from "next/image";

import type { AdvisorCard, Availability } from "@/lib/catalog";
import { formatPercent } from "@/lib/performance";
import { ACCESS_ONBOARDING_OPEN } from "@/lib/site";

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

/** Drawdown with its colour level. The level is a scale of the past value, not a rating. */
export function Drawdown({ value, level }: { value: number | null | undefined; level: number | null | undefined }) {
  return value === null || value === undefined || !level ? (
    <NotProvided />
  ) : (
    <span className={`dd-chip dd-${level} tabular-nums`}>{formatPercent(value, { sign: false })}</span>
  );
}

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

/** Opens the original page at the provider or on MQL5 in a new tab. */
export function ExternalLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener nofollow" className={`underline decoration-black/25 underline-offset-[3px] hover:decoration-current ${className}`}>
      {children} <span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
