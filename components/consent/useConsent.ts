"use client";

import { useSyncExternalStore } from "react";

import { enabledHere } from "@/lib/analytics";
import { onConsentChange, readConsent, type ConsentState } from "@/lib/consent";

const noSubscription = () => () => {};

/** True in the browser where Google Analytics can run (enabled build, allowed host). */
export function useConsentAvailable(): boolean {
  return useSyncExternalStore(noSubscription, enabledHere, () => false);
}

/** The visitor's stored choice, kept current when it changes on this page or elsewhere. */
export function useConsentState(): ConsentState | null {
  return useSyncExternalStore(onConsentChange, readConsent, () => null);
}
