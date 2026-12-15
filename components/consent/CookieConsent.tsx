"use client";

import { useEffect, useRef, useState } from "react";

import { useConsentAvailable, useConsentState } from "@/components/consent/useConsent";
import { CONSENT_OPEN_EVENT, readConsent, setConsent, syncConsent, type ConsentState } from "@/lib/consent";
import { links } from "@/lib/site";

/**
 * Cookie consent card (lib/consent.ts), identical in wording and design to ForexLAB
 * Rebate (templates/partials/_consent_banner.html there). Compact and non-modal: no
 * overlay, no dimming, no focus trap. Shown only where Google Analytics can run (enabled
 * build on an allowed host); on the first visit without a stored choice, and again from
 * the footer "Cookie Settings" link. Both choices share one button style.
 */
export function CookieConsent() {
  const available = useConsentAvailable();
  const state = useConsentState();
  const [panelOpen, setPanelOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!available) return;
    syncConsent(); // removes leftover GA cookies when there is no consent
    const resync = () => {
      if (document.visibilityState === "visible") syncConsent();
    };
    const onOpen = (event: Event) => {
      returnFocus.current = event instanceof CustomEvent && event.detail instanceof HTMLElement ? event.detail : null;
      setPanelOpen(true);
      requestAnimationFrame(() => titleRef.current?.focus());
    };
    document.addEventListener("visibilitychange", resync);
    window.addEventListener("pageshow", resync);
    window.addEventListener("focus", resync);
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => {
      document.removeEventListener("visibilitychange", resync);
      window.removeEventListener("pageshow", resync);
      window.removeEventListener("focus", resync);
      window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
    };
  }, [available]);

  // First visit (no stored choice) or reopened from "Cookie Settings".
  const open = state === null || panelOpen;
  if (!available || !open) return null;

  const close = () => {
    setPanelOpen(false);
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target && document.contains(target)) target.focus();
  };
  const choose = (choice: ConsentState) => {
    setConsent(choice);
    close();
  };

  return (
    <section
      className="consent"
      role="region"
      aria-labelledby="fxl-consent-title"
      onKeyDown={(event) => {
        // Escape closes the panel only once a choice exists (never the first-visit banner).
        if (event.key === "Escape" && readConsent()) close();
      }}
    >
      <h2 id="fxl-consent-title" ref={titleRef} className="consent-title" tabIndex={-1}>
        Cookie preferences
      </h2>
      <p className="consent-text">
        We use essential cookies to run this site. With your consent, Google Analytics also measures site usage.
        Advertising and personalization stay off. <a href={links.privacy}>Privacy Policy</a>
      </p>
      {state ? (
        <p className="consent-status" aria-live="polite">
          {state === "granted" ? "Current choice: analytics accepted." : "Current choice: optional cookies rejected."}
        </p>
      ) : null}
      <div className="consent-actions">
        <button type="button" className="consent-btn" aria-pressed={state === "granted"} onClick={() => choose("granted")}>
          Accept analytics
        </button>
        <button type="button" className="consent-btn" aria-pressed={state === "denied"} onClick={() => choose("denied")}>
          Reject optional
        </button>
      </div>
    </section>
  );
}
