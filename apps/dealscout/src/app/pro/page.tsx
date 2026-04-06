import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";

const features = {
  free: [
    "All 5 calculators with instant results",
    "Basic valuation (SDE multiple)",
    "SBA loan calculator",
    "DSCR calculator",
    "Startup cost estimator",
    "Freelancer rate calculator",
  ],
  pro: [
    "Everything in Free",
    "Full Deal Analyzer (3-tab deep analysis)",
    "All valuation methods (SDE, EBITDA, Revenue)",
    "Deal structure builder with financing mix",
    "PDF report export",
    "Save unlimited deals",
    "Side-by-side deal comparison",
    "Industry benchmarks for 10+ industries",
    "Risk assessment dashboard",
    "Priority support",
  ],
};

export default function ProPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">Simple pricing. Powerful tools.</h1>
            <p className="mt-4 text-lg text-slate-600">
              Free calculators for everyone. Pro tools for serious buyers and entrepreneurs.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 max-w-3xl mx-auto">
            {/* Free */}
            <div className="rounded-xl border border-slate-200 bg-white p-8">
              <h2 className="text-lg font-semibold text-slate-900">Free</h2>
              <p className="mt-1 text-sm text-slate-500">For quick calculations</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-slate-900">$0</span>
                <span className="text-sm text-slate-500">/forever</span>
              </p>
              <Link
                href="/tools/sba-loan"
                className="mt-6 block w-full rounded-lg border border-slate-300 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Start Using — Free
              </Link>
              <ul className="mt-8 space-y-3">
                {features.free.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-green-500 mt-0.5">&#10003;</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro */}
            <div className="rounded-xl border-2 border-blue-600 bg-white p-8 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-semibold text-white">
                Best Value
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Pro</h2>
              <p className="mt-1 text-sm text-slate-500">For business buyers & entrepreneurs</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-slate-900">$9</span>
                <span className="text-sm text-slate-500">/month</span>
              </p>
              <button
                className="mt-6 block w-full rounded-lg bg-blue-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Upgrade to Pro
              </button>
              <p className="mt-2 text-xs text-center text-slate-500">Cancel anytime. No contracts.</p>
              <ul className="mt-8 space-y-3">
                {features.pro.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-blue-500 mt-0.5">&#10003;</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
