import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Business Valuation Calculator | SDE & EBITDA Multiples | BizCalc",
  description:
    "Estimate what a small business is worth using SDE, EBITDA, and revenue multiples with industry-specific benchmarks. Free, instant results.",
  keywords: ["business valuation calculator", "how to value a small business", "SDE multiple calculator", "EBITDA multiple", "small business worth"],
  openGraph: {
    title: "Free Business Valuation Calculator | BizCalc",
    description: "Estimate business value using SDE, EBITDA, and revenue multiples with 10+ industry benchmarks.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
