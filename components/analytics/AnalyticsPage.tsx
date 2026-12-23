"use client";

import { useEffect, useRef } from "react";

import { registerPage, type CatalogMode, type Route } from "@/lib/analytics";

/**
 * Confirms a known page: declares its analytics path, loads the tag on the first
 * confirmed page, and sends one page_view per visit followed by the view event. Each
 * mount is one visit (direct load, client-side navigation, back/forward, or back from a
 * 404); #section jumps do not remount and send nothing. Rendered only by pages that
 * exist: "/", "/advisors" and an advisor or developer the page actually rendered.
 */
export function AnalyticsPage({
  route,
  catalogMode,
  slug,
  title,
}: {
  route: Route;
  catalogMode: CatalogMode;
  /** Public slug of the advisor or developer. */
  slug?: string;
  /** The page's own title (same value as its metadata), sent as page_title. */
  title: string;
}) {
  // React Strict Mode runs effects twice on the same instance in development.
  const visited = useRef(false);

  useEffect(() => {
    if (visited.current) return;
    visited.current = true;
    registerPage(route, catalogMode, title, slug);
  }, [route, catalogMode, slug, title]);

  return null;
}
