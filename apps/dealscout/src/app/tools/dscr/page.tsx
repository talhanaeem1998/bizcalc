"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Card, StatCard } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { getDSCRAssessment } from "@/lib/deal-structure";

export default function DSCRCalculator() {
  const [netOperatingIncome, setNetOperatingIncome] = useState(180000);
  const [annualDebtService, setAnnualDebtService] = useState(120000);

  const dscr = useMemo(() => annualDebtService > 0 ? netOperatingIncome / annualDebtService : Infinity, [netOperatingIncome, annualDebtService]);
  const assessment = useMemo(() => getDSCRAssessment(dscr), [dscr]);
  const maxDebt = useMemo(() => netOperatingIncome / 1.25, [netOperatingIncome]);
  const surplus = netOperatingIncome - annualDebtService;

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">DSCR Calculator</h1>
            <p className="mt-2 text-slate-600">
              Calculate your Debt Service Coverage Ratio. Lenders require a minimum DSCR of 1.25x for SBA loan approval.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Card title="Enter Your Numbers">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Annual Net Operating Income (NOI)" prefix="$" type="number" value={netOperatingIncome} onChange={(e) => setNetOperatingIncome(Number(e.target.value))} hint="SDE or EBITDA depending on context" />
                  <Input label="Annual Debt Service" prefix="$" type="number" value={annualDebtService} onChange={(e) => setAnnualDebtService(Number(e.target.value))} hint="Total annual loan payments (all loans)" />
                </div>
              </Card>

              <Card title="How DSCR Is Calculated" className="mt-6">
                <div className="bg-slate-50 rounded-lg p-4 font-mono text-center text-lg">
                  DSCR = {formatCurrency(netOperatingIncome)} / {formatCurrency(annualDebtService)} = <span className="font-bold text-blue-600">{dscr === Infinity ? "N/A" : dscr.toFixed(2)}x</span>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Annual Cash Surplus/Deficit</span>
                    <span className={`font-medium ${surplus >= 0 ? "text-green-600" : "text-red-600"}`}>{formatCurrency(surplus)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Max Debt Service (at 1.25x DSCR)</span>
                    <span className="font-medium">{formatCurrency(maxDebt)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Monthly Cash Surplus</span>
                    <span className={`font-medium ${surplus >= 0 ? "text-green-600" : "text-red-600"}`}>{formatCurrency(surplus / 12)}/mo</span>
                  </div>
                </div>
              </Card>

              {/* Visual gauge */}
              <Card title="DSCR Scale" className="mt-6">
                <div className="relative h-8 rounded-full overflow-hidden bg-gradient-to-r from-red-500 via-yellow-400 to-green-500">
                  {dscr !== Infinity && dscr > 0 && (
                    <div
                      className="absolute top-0 h-full w-1 bg-slate-900 shadow-lg"
                      style={{ left: `${Math.min(Math.max((dscr / 2.5) * 100, 2), 98)}%` }}
                    />
                  )}
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>0.5x</span>
                  <span>1.0x</span>
                  <span>1.25x (min)</span>
                  <span>1.5x</span>
                  <span>2.0x+</span>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <StatCard
                label="Your DSCR"
                value={dscr === Infinity ? "No Debt" : dscr.toFixed(2) + "x"}
                subvalue={assessment.description}
                color={dscr >= 1.25 ? "green" : dscr >= 1.0 ? "yellow" : "red"}
              />
              <StatCard label="SBA Minimum (1.25x)" value={dscr >= 1.25 ? "PASSES" : "FAILS"} color={dscr >= 1.25 ? "green" : "red"} />
              <StatCard label="Max Affordable Debt Service" value={formatCurrency(maxDebt)} subvalue="At 1.25x DSCR threshold" />

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-800">Model the full deal structure</p>
                <p className="mt-1 text-xs text-blue-600">See how SBA loan, seller note, and down payment affect your DSCR.</p>
                <a href="/analyze" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:text-blue-900">
                  Try Full Analyzer &rarr;
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 prose prose-slate max-w-none">
            <h2>What Is DSCR and Why Does It Matter?</h2>
            <p>
              The Debt Service Coverage Ratio measures a business's ability to pay its debt obligations
              from operating income. It's the most important metric lenders look at when approving SBA loans.
            </p>
            <h3>DSCR Benchmarks</h3>
            <ul>
              <li><strong>Below 1.0x:</strong> Cash flow doesn't cover debt payments. Loan will be denied.</li>
              <li><strong>1.0x - 1.24x:</strong> Marginal. Tight cash flow, high risk of default.</li>
              <li><strong>1.25x+:</strong> SBA minimum requirement. Most lenders start here.</li>
              <li><strong>1.5x+:</strong> Strong coverage. Best rates and terms.</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
