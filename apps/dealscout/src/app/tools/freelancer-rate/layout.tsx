import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Freelancer Rate Calculator | Find Your Hourly Rate | BizCalc",
  description:
    "Calculate your ideal freelance hourly, daily, and project rate based on income goals, taxes, expenses, and billable hours. Free, instant results.",
  keywords: ["freelancer rate calculator", "freelance hourly rate", "how much to charge freelance", "consulting rate calculator", "freelance pricing calculator"],
  openGraph: {
    title: "Free Freelancer Rate Calculator | BizCalc",
    description: "Find your ideal freelance rate based on income goals, taxes, expenses, and actual billable hours.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
