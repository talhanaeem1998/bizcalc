// Stripe client-side checkout redirect
// Works with Stripe's free tier - you only pay 2.9% + 30c per successful transaction

const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

export function isPaymentsEnabled(): boolean {
  return !!STRIPE_PUBLISHABLE_KEY;
}

export async function redirectToCheckout(priceId: string) {
  if (!STRIPE_PUBLISHABLE_KEY) {
    console.warn("Stripe not configured");
    return;
  }

  // Dynamic import to avoid loading Stripe unless needed
  const { loadStripe } = await import("@stripe/stripe-js");
  const stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);
  if (!stripe) return;

  // Create checkout session via our API route and redirect
  const response = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ priceId }),
  });

  const { url } = await response.json();
  if (url) {
    window.location.href = url;
  }
}

// Pricing tiers
export const PRICING = {
  free: {
    name: "Free",
    price: 0,
    features: [
      "3 deal analyses per month",
      "Basic valuation (SDE multiple)",
      "Deal structure builder",
      "Save up to 3 deals",
    ],
  },
  pro: {
    name: "Pro",
    price: 29,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PRO || "",
    features: [
      "Unlimited deal analyses",
      "All valuation methods (SDE, EBITDA, Revenue)",
      "Industry benchmarks",
      "PDF report export",
      "Deal comparison (unlimited)",
      "Priority support",
    ],
  },
};
