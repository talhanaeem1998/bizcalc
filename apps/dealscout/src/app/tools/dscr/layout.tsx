import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free DSCR Calculator | Debt Service Coverage Ratio | BizCalc",
  description:
    "Calculate your Debt Service Coverage Ratio (DSCR) instantly. See if your deal qualifies for SBA financing with the 1.25x minimum requirement.",
  keywords: ["DSCR calculator", "debt service coverage ratio calculator", "SBA DSCR requirement", "loan qualification calculator"],
  openGraph: {
    title: "Free DSCR Calculator | BizCalc",
    description: "Calculate your Debt Service Coverage Ratio and check SBA loan qualification instantly.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
