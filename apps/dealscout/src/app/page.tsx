import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const tools = [
  {
    href: "/tools/sba-loan",
    icon: "B",
    name: "SBA Loan Calculator",
    description: "Calculate monthly payments, total interest, and qualification for SBA 7(a) business acquisition loans.",
    tag: "Most Popular",
  },
  {
    href: "/tools/valuation",
    icon: "$",
    name: "Business Valuation Calculator",
    description: "Estimate what a business is worth using SDE, EBITDA, and revenue multiples with industry benchmarks.",
    tag: "Essential",
  },
  {
    href: "/tools/dscr",
    icon: "D",
    name: "DSCR Calculator",
    description: "Calculate your Debt Service Coverage Ratio and see if your deal qualifies for SBA financing.",
    tag: null,
  },
  {
    href: "/tools/startup-cost",
    icon: "S",
    name: "Startup Cost Calculator",
    description: "Estimate your total startup costs across 12 categories. Get a realistic budget before you launch.",
    tag: "New",
  },
  {
    href: "/tools/freelancer-rate",
    icon: "F",
    name: "Freelancer Rate Calculator",
    description: "Find your ideal hourly and project rate based on income goals, expenses, and billable hours.",
    tag: "New",
  },
  {
    href: "/analyze",
    icon: "A",
    name: "Full Deal Analyzer",
    description: "Complete business acquisition analysis: valuation, SBA modeling, deal structure, cash flow, and risk assessment.",
    tag: "Pro",
  },
];

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-slate-50 to-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Free business calculators.{" "}
                <span className="text-blue-600">Instant results.</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-slate-600">
                SBA loans, business valuations, DSCR, startup costs, freelancer rates.
                No signup required. Just enter your numbers and get answers.
              </p>
            </div>
          </div>
        </section>

        {/* Tools Grid */}
        <section className="py-16 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group rounded-xl border border-slate-200 bg-white p-6 transition-all hover:shadow-lg hover:border-blue-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-lg font-bold text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      {tool.icon}
                    </div>
                    {tool.tag && (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        tool.tag === "Pro"
                          ? "bg-blue-100 text-blue-700"
                          : tool.tag === "New"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {tool.tag}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {tool.name}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{tool.description}</p>
                  <div className="mt-4 text-sm font-medium text-blue-600">
                    Use for free &rarr;
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Value Props */}
        <section className="py-16 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid gap-8 sm:grid-cols-3 text-center">
              <div>
                <p className="text-3xl font-bold text-slate-900">100%</p>
                <p className="mt-1 text-sm text-slate-600">Free to use, no signup</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">30 sec</p>
                <p className="mt-1 text-sm text-slate-600">Average calculation time</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">6+</p>
                <p className="mt-1 text-sm text-slate-600">Business tools available</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-blue-600">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Need the full picture?</h2>
            <p className="mt-3 text-blue-100">
              BizCalc Pro gives you unlimited analyses, PDF exports, deal comparison, and more.
            </p>
            <Link
              href="/pro"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-white px-8 text-sm font-semibold text-blue-600 shadow-sm hover:bg-blue-50 transition-colors"
            >
              See Pro Features — $9/mo
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
