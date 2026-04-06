import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free SBA Loan Calculator | Monthly Payments & Interest | BizCalc",
  description:
    "Calculate SBA 7(a) loan payments, total interest, and qualification instantly. Free calculator with amortization table. No signup required.",
  keywords: ["SBA loan calculator", "SBA 7a loan calculator", "business acquisition loan", "SBA loan payment calculator", "small business loan calculator"],
  openGraph: {
    title: "Free SBA Loan Calculator | BizCalc",
    description: "Calculate SBA 7(a) loan payments, total interest, and down payment requirements instantly.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
