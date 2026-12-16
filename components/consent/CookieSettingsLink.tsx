"use client";

import { useConsentAvailable } from "@/components/consent/useConsent";
import { CONSENT_OPEN_EVENT } from "@/lib/consent";

/** Footer "Cookie Settings": reopens the consent card. Rendered only where it applies. */
export function CookieSettingsLink({ className }: { className?: string }) {
  if (!useConsentAvailable()) return null;
  return (
    <button
      type="button"
      data-px="footer.legal.cookies"
      className={className}
      onClick={(event) => window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT, { detail: event.currentTarget }))}
    >
      Cookie Settings
    </button>
  );
}
