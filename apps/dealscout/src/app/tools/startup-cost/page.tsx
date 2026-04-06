"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Card, StatCard } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

interface CostCategory {
  name: string;
  amount: number;
  hint: string;
}

const DEFAULT_CATEGORIES: CostCategory[] = [
  { name: "Legal & Registration", amount: 1500, hint: "LLC filing, licenses, permits, legal fees" },
  { name: "Website & Tech", amount: 2000, hint: "Domain, hosting, software subscriptions" },
  { name: "Equipment", amount: 3000, hint: "Computers, furniture, tools" },
  { name: "Office / Workspace", amount: 2000, hint: "First + last month rent, deposits" },
  { name: "Marketing & Branding", amount: 2500, hint: "Logo, business cards, initial ad spend" },
  { name: "Inventory", amount: 5000, hint: "Initial stock (if applicable)" },
  { name: "Insurance", amount: 1500, hint: "General liability, professional liability" },
  { name: "Professional Services", amount: 1000, hint: "Accountant, bookkeeper setup" },
  { name: "Payroll (first 3 months)", amount: 0, hint: "If hiring employees from day 1" },
  { name: "Working Capital", amount: 5000, hint: "Cash buffer for the first 3-6 months" },
  { name: "Training & Education", amount: 500, hint: "Courses, certifications, books" },
  { name: "Other / Contingency", amount: 2000, hint: "10-20% buffer for unexpected costs" },
];

export default function StartupCostCalculator() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [monthlyBurnRate, setMonthlyBurnRate] = useState(3000);
  const [runwayMonths, setRunwayMonths] = useState(6);

  const totalOneTime = useMemo(() => categories.reduce((sum, c) => sum + c.amount, 0), [categories]);
  const totalRunway = monthlyBurnRate * runwayMonths;
  const totalNeeded = totalOneTime + totalRunway;

  const updateCategory = (index: number, amount: number) => {
    setCategories((prev) => prev.map((c, i) => (i === index ? { ...c, amount } : c)));
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Startup Cost Calculator</h1>
            <p className="mt-2 text-slate-600">
              Estimate your total startup costs across 12 categories. Get a realistic budget before you launch.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Card title="One-Time Startup Costs">
                <div className="space-y-3">
                  {categories.map((cat, i) => (
                    <Input
                      key={cat.name}
                      label={cat.name}
                      prefix="$"
                      type="number"
                      value={cat.amount}
                      onChange={(e) => updateCategory(i, Number(e.target.value))}
                      hint={cat.hint}
                    />
                  ))}
                </div>
              </Card>

              <Card title="Monthly Operating Costs (Runway)" className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Monthly Burn Rate" prefix="$" type="number" value={monthlyBurnRate} onChange={(e) => setMonthlyBurnRate(Number(e.target.value))} hint="Rent + utilities + subscriptions + food" />
                  <Input label="Runway Needed" suffix="months" type="number" value={runwayMonths} onChange={(e) => setRunwayMonths(Number(e.target.value))} hint="How long until revenue covers expenses?" />
                </div>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <StatCard label="Total Startup Costs" value={formatCurrency(totalOneTime)} subvalue="One-time expenses" color="blue" />
              <StatCard label="Runway Needed" value={formatCurrency(totalRunway)} subvalue={`${runwayMonths} months at ${formatCurrency(monthlyBurnRate)}/mo`} />
              <StatCard label="Total Capital Needed" value={formatCurrency(totalNeeded)} subvalue="Startup costs + runway" color={totalNeeded > 50000 ? "red" : totalNeeded > 20000 ? "yellow" : "green"} />

              {/* Cost breakdown bar */}
              <Card title="Cost Breakdown">
                <div className="space-y-2">
                  {categories
                    .filter((c) => c.amount > 0)
                    .sort((a, b) => b.amount - a.amount)
                    .map((cat) => (
                      <div key={cat.name}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-600">{cat.name}</span>
                          <span className="font-medium">{formatCurrency(cat.amount)}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{ width: `${totalOneTime > 0 ? (cat.amount / totalOneTime) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </Card>
            </div>
          </div>

          <div className="mt-12 prose prose-slate max-w-none">
            <h2>How to Estimate Startup Costs</h2>
            <p>
              Most startups underestimate their costs by 30-50%. This calculator helps you build a realistic
              budget by breaking costs into 12 categories plus a runway buffer.
            </p>
            <h3>Tips for Keeping Costs Low</h3>
            <ul>
              <li>Start with free tiers (hosting, software, marketing tools)</li>
              <li>Use a home office instead of renting space</li>
              <li>Validate before investing in inventory or equipment</li>
              <li>Always keep a 10-20% contingency buffer</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
