"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { referralCode, REFERRALS_OPEN, withReferral } from "@/lib/referrals";
import { ACCESS_ONBOARDING_OPEN, links, REBATE_URL } from "@/lib/site";

// Kept for client-side navigation, where the next address may not repeat the code.
let current = "";
const readCode = () => (current ||= referralCode(window.location.search));
const subscribe = () => () => {};

/**
 * For a visitor who arrived through a referral link: carries the code to the sign-up form
 * (the link is completed at the moment it is used) and says so in a small notice.
 */
export function ReferralInvite() {
  const code = useSyncExternalStore(subscribe, readCode, () => "");
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!REFERRALS_OPEN || !code) return;
    const complete = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      const href = link && withReferral(link.href, code, window.location.href, REBATE_URL);
      if (href) link.href = href;
    };
    const events = ["pointerdown", "click", "contextmenu"] as const;
    events.forEach((name) => document.addEventListener(name, complete, true));
    return () => events.forEach((name) => document.removeEventListener(name, complete, true));
  }, [code]);

  if (!REFERRALS_OPEN || !code || closed) return null;
  return (
    <aside
      aria-label="Referral invitation"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-[560px] flex-wrap items-center gap-x-4 gap-y-3 rounded-[14px] border border-[#d5dce9] bg-white p-4 text-[13px] leading-[19px] text-[#333] shadow-[0_18px_40px_-18px_rgba(23,32,72,0.45)] [font-family:Lato,Arial,sans-serif]"
    >
      <p className="min-w-0 flex-1 basis-[240px]">
        <strong className="block text-[14px] text-black">You were invited to ForexLAB Access</strong>
        Code <span className="font-bold tracking-[0.06em]">{code}</span> is filled in when you sign up.
      </p>
      {ACCESS_ONBOARDING_OPEN ? (
        <a href={links.register} className="fx-btn fx-btn--primary fx-btn--sm">
          Create Account
        </a>
      ) : null}
      <button
        type="button"
        aria-label="Close"
        onClick={() => setClosed(true)}
        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-[20px] leading-none text-[#555] hover:bg-black/5"
      >
        ×
      </button>
    </aside>
  );
}
