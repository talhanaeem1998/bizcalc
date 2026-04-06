import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Startup Cost Calculator | Estimate Your Budget | BizCalc",
  description:
    "Estimate your total startup costs across 12 categories. Get a realistic budget with runway calculation before you launch. Free, no signup.",
  keywords: ["startup cost calculator", "how much to start a business", "startup budget calculator", "business startup costs", "startup cost estimator"],
  openGraph: {
    title: "Free Startup Cost Calculator | BizCalc",
    description: "Estimate startup costs across 12 categories plus runway. Get a realistic budget before you launch.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
