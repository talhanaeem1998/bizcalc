import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AnalyticsProvider } from "@/components/analytics-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BizCalc - Free Business Calculators for Entrepreneurs",
  description:
    "Free business calculators: SBA loan, business valuation, DSCR, startup costs, freelancer rates. Instant results, no signup required.",
  keywords: [
    "business calculator",
    "SBA loan calculator",
    "business valuation calculator",
    "DSCR calculator",
    "startup cost calculator",
    "freelancer rate calculator",
  ],
  openGraph: {
    title: "BizCalc - Free Business Calculators",
    description: "Free business calculators with instant results. SBA loans, valuations, DSCR, startup costs, and more.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <AnalyticsProvider>{children}</AnalyticsProvider>
      </body>
    </html>
  );
}
