"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, StatCard } from "@/components/ui/card";
import { calculateValuation, INDUSTRIES, BusinessFinancials } from "@/lib/valuation";
import { formatCurrency, formatPercent, formatMultiple } from "@/lib/format";

export default function ValuationCalculator() {
  const [revenue, setRevenue] = useState(1000000);
  const [cogs, setCogs] = useState(400000);
  const [opex, setOpex] = useState(300000);
  const [ownerSalary, setOwnerSalary] = useState(100000);
  const [ownerPerks, setOwnerPerks] = useState(20000);
  const [industry, setIndustry] = useState("services");

  const financials: BusinessFinancials = {
    annualRevenue: revenue,
    costOfGoods: cogs,
    operatingExpenses: opex,
    ownerSalary,
    ownerPerks,
    depreciation: 0,
    amortization: 0,
    interestExpense: 0,
    taxExpense: 0,
    oneTimeExpenses: 0,
    inventory: 0,
    realEstateIncluded: false,
    realEstateValue: 0,
    askingPrice: 0,
    industry,
  };

  const valuation = useMemo(() => calculateValuation(financials), [revenue, cogs, opex, ownerSalary, ownerPerks, industry]);

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Business Valuation Calculator</h1>
            <p className="mt-2 text-slate-600">
              Estimate what a small business is worth using SDE, EBITDA, and revenue multiples with industry-specific benchmarks.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Card title="Business Financials">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Annual Revenue" prefix="$" type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
                  <Input label="Cost of Goods Sold" prefix="$" type="number" value={cogs} onChange={(e) => setCogs(Number(e.target.value))} />
                  <Input label="Operating Expenses" prefix="$" type="number" value={opex} onChange={(e) => setOpex(Number(e.target.value))} hint="Rent, utilities, marketing, payroll (excl. owner)" />
                  <Select label="Industry" options={INDUSTRIES} value={industry} onChange={(e) => setIndustry(e.target.value)} />
                  <Input label="Owner Salary" prefix="$" type="number" value={ownerSalary} onChange={(e) => setOwnerSalary(Number(e.target.value))} />
                  <Input label="Owner Perks & Benefits" prefix="$" type="number" value={ownerPerks} onChange={(e) => setOwnerPerks(Number(e.target.value))} hint="Health insurance, car, personal expenses" />
                </div>
              </Card>

              <Card title="Valuation Breakdown" className="mt-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-3 text-left text-slate-600">Method</th>
                      <th className="py-3 text-right text-slate-600">Base</th>
                      <th className="py-3 text-right text-slate-600">Multiple</th>
                      <th className="py-3 text-right text-slate-600">Low</th>
                      <th className="py-3 text-right text-slate-600">High</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 font-medium">SDE Multiple</td>
                      <td className="py-3 text-right">{formatCurrency(valuation.sde)}</td>
                      <td className="py-3 text-right">{formatMultiple(valuation.sdeMultipleRange.low)} - {formatMultiple(valuation.sdeMultipleRange.high)}</td>
                      <td className="py-3 text-right">{formatCurrency(valuation.sde * valuation.sdeMultipleRange.low)}</td>
                      <td className="py-3 text-right">{formatCurrency(valuation.sde * valuation.sdeMultipleRange.high)}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 font-medium">EBITDA Multiple</td>
                      <td className="py-3 text-right">{formatCurrency(valuation.ebitda)}</td>
                      <td className="py-3 text-right">{formatMultiple(valuation.ebitdaMultipleRange.low)} - {formatMultiple(valuation.ebitdaMultipleRange.high)}</td>
                      <td className="py-3 text-right">{formatCurrency(valuation.ebitda * valuation.ebitdaMultipleRange.low)}</td>
                      <td className="py-3 text-right">{formatCurrency(valuation.ebitda * valuation.ebitdaMultipleRange.high)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-medium">Revenue Multiple</td>
                      <td className="py-3 text-right">{formatCurrency(revenue)}</td>
                      <td className="py-3 text-right">{formatMultiple(valuation.revenueMultipleRange.low)} - {formatMultiple(valuation.revenueMultipleRange.high)}</td>
                      <td className="py-3 text-right">{formatCurrency(revenue * valuation.revenueMultipleRange.low)}</td>
                      <td className="py-3 text-right">{formatCurrency(revenue * valuation.revenueMultipleRange.high)}</td>
                    </tr>
                  </tbody>
                </table>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <StatCard label="Estimated Valuation Range" value={`${formatCurrency(valuation.valuationRange.low)} - ${formatCurrency(valuation.valuationRange.high)}`} subvalue={`Midpoint: ${formatCurrency(valuation.valuationRange.midpoint)}`} color="blue" />
              <StatCard label="SDE (Seller's Discretionary Earnings)" value={formatCurrency(valuation.sde)} subvalue="What the owner actually takes home" />
              <StatCard label="EBITDA" value={formatCurrency(valuation.ebitda)} />
              <StatCard label="Gross Margin" value={formatPercent(valuation.grossMargin)} color={valuation.grossMargin >= 50 ? "green" : "default"} />

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-800">Evaluating a specific deal?</p>
                <p className="mt-1 text-xs text-blue-600">Add the asking price, model SBA financing, and see if the numbers work.</p>
                <a href="/analyze" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:text-blue-900">
                  Try Full Analyzer &rarr;
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 prose prose-slate max-w-none">
            <h2>How to Value a Small Business</h2>
            <p>Business valuation for small businesses typically uses three methods:</p>
            <ul>
              <li><strong>SDE Multiple:</strong> Best for owner-operated businesses under $5M. SDE adds back owner salary, perks, and one-time expenses to net income.</li>
              <li><strong>EBITDA Multiple:</strong> Better for larger businesses with management in place. Excludes owner-specific add-backs.</li>
              <li><strong>Revenue Multiple:</strong> Used when earnings are inconsistent or for high-growth businesses.</li>
            </ul>
            <p>Multiples vary by industry, growth rate, customer concentration, and other risk factors.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
