import posthog from "posthog-js";

let initialized = false;

export function initAnalytics() {
  if (typeof window === "undefined") return;
  if (initialized) return;

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!key) return; // Skip if not configured

  posthog.init(key, {
    api_host: host || "https://us.i.posthog.com",
    loaded: (posthog) => {
      if (process.env.NODE_ENV === "development") posthog.debug();
    },
    capture_pageview: true,
    capture_pageleave: true,
  });

  initialized = true;
}

export function trackEvent(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  posthog.capture(event, properties);
}

export function identifyUser(userId: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  posthog.identify(userId, properties);
}

// Pre-defined events for DealScout
export const events = {
  dealAnalyzed: (industry: string, askingPrice: number) =>
    trackEvent("deal_analyzed", { industry, asking_price: askingPrice }),
  dealSaved: (dealName: string) =>
    trackEvent("deal_saved", { deal_name: dealName }),
  dealCompared: (count: number) =>
    trackEvent("deals_compared", { deal_count: count }),
  pdfExported: (dealName: string) =>
    trackEvent("pdf_exported", { deal_name: dealName }),
  tabSwitched: (tab: string) =>
    trackEvent("tab_switched", { tab }),
  signedUp: () => trackEvent("signed_up"),
  upgradedToPro: () => trackEvent("upgraded_to_pro"),
};
