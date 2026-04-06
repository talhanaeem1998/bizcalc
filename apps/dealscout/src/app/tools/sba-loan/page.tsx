"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Card, StatCard } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { Metadata } from "next";

function calculateLoan(principal: number, annualRate: number, termYears: number) {
  if (principal <= 0 || termYears <= 0) return { monthly: 0, totalPaid: 0, totalInterest: 0 };
  const monthlyRate = annualRate / 100 / 12;
  const n = termYears * 12;
  const monthly = monthlyRate > 0
    ? (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1)
    : principal / n;
  const totalPaid = monthly * n;
  return { monthly, totalPaid, totalInterest: totalPaid - principal };
}

export default function SBALoanCalculator() {
  const [loanAmount, setLoanAmount] = useState(400000);
  const [interestRate, setInterestRate] = useState(11.5);
  const [termYears, setTermYears] = useState(10);
  const [downPayment, setDownPayment] = useState(10);

  const actualLoan = loanAmount * (1 - downPayment / 100);
  const result = useMemo(() => calculateLoan(actualLoan, interestRate, termYears), [actualLoan, interestRate, termYears]);
  const downPaymentAmount = loanAmount * (downPayment / 100);

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">SBA Loan Calculator</h1>
            <p className="mt-2 text-slate-600">
              Calculate monthly payments, total interest, and qualification for SBA 7(a) business acquisition loans. Free, instant results.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Card title="Loan Details">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Purchase Price" prefix="$" type="number" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} />
                  <Input label="Down Payment" suffix="%" type="number" value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))} hint={`${formatCurrency(loanAmount * (downPayment / 100))}`} />
                  <Input label="Interest Rate" suffix="%" type="number" step="0.25" value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} hint="SBA 7(a) typical: Prime + 2.75%" />
                  <Input label="Loan Term" suffix="years" type="number" value={termYears} onChange={(e) => setTermYears(Number(e.target.value))} hint="10 years typical for acquisitions" />
                </div>
              </Card>

              {/* Amortization Preview */}
              <Card title="Yearly Breakdown" className="mt-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="py-2 text-left text-slate-600">Year</th>
                        <th className="py-2 text-right text-slate-600">Payments</th>
                        <th className="py-2 text-right text-slate-600">Principal</th>
                        <th className="py-2 text-right text-slate-600">Interest</th>
                        <th className="py-2 text-right text-slate-600">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: Math.min(termYears, 10) }, (_, yr) => {
                        const monthlyRate = interestRate / 100 / 12;
                        let balance = actualLoan;
                        for (let m = 0; m < yr * 12; m++) {
                          const interest = balance * monthlyRate;
                          balance -= (result.monthly - interest);
                        }
                        let yearPrincipal = 0;
                        let yearInterest = 0;
                        for (let m = 0; m < 12; m++) {
                          const interest = balance * monthlyRate;
                          yearInterest += interest;
                          yearPrincipal += result.monthly - interest;
                          balance -= (result.monthly - interest);
                        }
                        return (
                          <tr key={yr} className="border-b border-slate-100">
                            <td className="py-2">{yr + 1}</td>
                            <td className="py-2 text-right">{formatCurrency(result.monthly * 12)}</td>
                            <td className="py-2 text-right">{formatCurrency(yearPrincipal)}</td>
                            <td className="py-2 text-right text-red-600">{formatCurrency(yearInterest)}</td>
                            <td className="py-2 text-right">{formatCurrency(Math.max(0, balance))}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <StatCard label="Monthly Payment" value={formatCurrency(result.monthly)} color="blue" />
              <StatCard label="Loan Amount (after down payment)" value={formatCurrency(actualLoan)} />
              <StatCard label="Down Payment Required" value={formatCurrency(downPaymentAmount)} />
              <StatCard label="Total Interest Paid" value={formatCurrency(result.totalInterest)} subvalue={`Over ${termYears} years`} color="red" />
              <StatCard label="Total Amount Paid" value={formatCurrency(result.totalPaid)} subvalue="Principal + Interest" />

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-800">Need a full deal analysis?</p>
                <p className="mt-1 text-xs text-blue-600">Valuation, deal structure, cash flow, DSCR - all in one report.</p>
                <a href="/analyze" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:text-blue-900">
                  Try Full Analyzer &rarr;
                </a>
              </div>
            </div>
          </div>

          {/* SEO Content */}
          <div className="mt-12 prose prose-slate max-w-none">
            <h2>How SBA 7(a) Loans Work for Business Acquisitions</h2>
            <p>
              SBA 7(a) loans are the most common financing method for small business acquisitions in the US.
              The SBA guarantees up to 85% of loans under $150,000 and 75% of loans above that amount,
              making lenders more willing to finance business purchases.
            </p>
            <h3>Key SBA 7(a) Terms</h3>
            <ul>
              <li><strong>Down payment:</strong> Typically 10-20% of the purchase price</li>
              <li><strong>Interest rate:</strong> Prime rate + 2.75% for loans over $250K (variable)</li>
              <li><strong>Loan term:</strong> Up to 10 years for business acquisitions, 25 years if real estate included</li>
              <li><strong>DSCR requirement:</strong> Minimum 1.25x Debt Service Coverage Ratio</li>
              <li><strong>Guarantee fee:</strong> 2-3.75% of the guaranteed portion</li>
            </ul>
            <h3>SBA Loan Qualification Requirements</h3>
            <p>
              To qualify, you typically need a credit score above 680, relevant industry experience,
              a solid business plan, and the business must demonstrate sufficient cash flow to cover
              debt service (DSCR of 1.25x or higher).
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
