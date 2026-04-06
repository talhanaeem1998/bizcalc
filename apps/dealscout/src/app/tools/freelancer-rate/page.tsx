"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Card, StatCard } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

export default function FreelancerRateCalculator() {
  const [targetIncome, setTargetIncome] = useState(100000);
  const [selfEmploymentTax, setSelfEmploymentTax] = useState(15.3);
  const [incomeTaxRate, setIncomeTaxRate] = useState(22);
  const [annualExpenses, setAnnualExpenses] = useState(12000);
  const [healthInsurance, setHealthInsurance] = useState(6000);
  const [retirement, setRetirement] = useState(6000);
  const [vacationWeeks, setVacationWeeks] = useState(3);
  const [sickDays, setSickDays] = useState(5);
  const [billablePercent, setBillablePercent] = useState(60);

  const results = useMemo(() => {
    const totalTaxRate = (selfEmploymentTax + incomeTaxRate) / 100;
    const grossNeeded = (targetIncome + annualExpenses + healthInsurance + retirement) / (1 - totalTaxRate);
    const workWeeks = 52 - vacationWeeks;
    const workDays = workWeeks * 5 - sickDays;
    const billableHours = workDays * 8 * (billablePercent / 100);
    const hourlyRate = billableHours > 0 ? grossNeeded / billableHours : 0;
    const dailyRate = hourlyRate * 8;
    const weeklyRate = dailyRate * 5;
    const monthlyRate = grossNeeded / 12;
    const effectiveHourlyAsEmployee = targetIncome / 2080; // 40hrs * 52 weeks

    return {
      grossNeeded,
      billableHours,
      workDays,
      hourlyRate,
      dailyRate,
      weeklyRate,
      monthlyRate,
      effectiveHourlyAsEmployee,
      totalTaxes: grossNeeded * totalTaxRate,
    };
  }, [targetIncome, selfEmploymentTax, incomeTaxRate, annualExpenses, healthInsurance, retirement, vacationWeeks, sickDays, billablePercent]);

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Freelancer Rate Calculator</h1>
            <p className="mt-2 text-slate-600">
              Find your ideal hourly, daily, and project rate based on your income goals, expenses, taxes, and actual billable hours.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 space-y-6">
              <Card title="Income Goal">
                <Input label="Target Annual Take-Home Income" prefix="$" type="number" value={targetIncome} onChange={(e) => setTargetIncome(Number(e.target.value))} hint="What you want to actually take home after taxes" />
              </Card>

              <Card title="Taxes">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Self-Employment Tax Rate" suffix="%" type="number" step="0.1" value={selfEmploymentTax} onChange={(e) => setSelfEmploymentTax(Number(e.target.value))} hint="US: 15.3% (Social Security + Medicare)" />
                  <Input label="Income Tax Rate" suffix="%" type="number" value={incomeTaxRate} onChange={(e) => setIncomeTaxRate(Number(e.target.value))} hint="Your effective federal + state rate" />
                </div>
              </Card>

              <Card title="Business Expenses">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Annual Business Expenses" prefix="$" type="number" value={annualExpenses} onChange={(e) => setAnnualExpenses(Number(e.target.value))} hint="Software, equipment, office, travel" />
                  <Input label="Health Insurance (annual)" prefix="$" type="number" value={healthInsurance} onChange={(e) => setHealthInsurance(Number(e.target.value))} />
                  <Input label="Retirement Savings (annual)" prefix="$" type="number" value={retirement} onChange={(e) => setRetirement(Number(e.target.value))} hint="SEP IRA, Solo 401k contribution" />
                </div>
              </Card>

              <Card title="Availability">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Vacation Weeks per Year" suffix="weeks" type="number" value={vacationWeeks} onChange={(e) => setVacationWeeks(Number(e.target.value))} />
                  <Input label="Sick Days per Year" suffix="days" type="number" value={sickDays} onChange={(e) => setSickDays(Number(e.target.value))} />
                  <Input label="Billable Hours %" suffix="%" type="number" value={billablePercent} onChange={(e) => setBillablePercent(Number(e.target.value))} hint="% of working time that's client-billable (60% is typical)" />
                </div>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <StatCard label="Your Hourly Rate" value={formatCurrency(results.hourlyRate)} subvalue="Minimum to hit your income goal" color="blue" />
              <StatCard label="Daily Rate (8 hrs)" value={formatCurrency(results.dailyRate)} />
              <StatCard label="Weekly Rate" value={formatCurrency(results.weeklyRate)} />
              <StatCard label="Monthly Retainer" value={formatCurrency(results.monthlyRate)} />

              <Card title="The Math">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-600">Take-home goal</span><span>{formatCurrency(targetIncome)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-600">+ Expenses & benefits</span><span>{formatCurrency(annualExpenses + healthInsurance + retirement)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-600">+ Taxes</span><span className="text-red-600">{formatCurrency(results.totalTaxes)}</span></div>
                  <div className="flex justify-between border-t pt-2 font-semibold"><span>Gross revenue needed</span><span>{formatCurrency(results.grossNeeded)}</span></div>
                  <div className="flex justify-between mt-2"><span className="text-slate-600">Billable hours/year</span><span>{Math.round(results.billableHours)} hrs</span></div>
                  <div className="flex justify-between"><span className="text-slate-600">Working days/year</span><span>{results.workDays} days</span></div>
                </div>
              </Card>

              <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                <p className="text-sm font-medium text-yellow-800">Equivalent employee salary</p>
                <p className="mt-1 text-xs text-yellow-700">
                  An employee earning {formatCurrency(targetIncome)}/yr makes ~{formatCurrency(results.effectiveHourlyAsEmployee)}/hr.
                  You need to charge <strong>{formatCurrency(results.hourlyRate)}/hr</strong> to match that take-home as a freelancer.
                  That's <strong>{results.effectiveHourlyAsEmployee > 0 ? (results.hourlyRate / results.effectiveHourlyAsEmployee).toFixed(1) : 0}x</strong> more.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 prose prose-slate max-w-none">
            <h2>How to Calculate Your Freelance Rate</h2>
            <p>
              Most freelancers undercharge because they compare their hourly rate to employee salaries.
              But as a freelancer, you're responsible for taxes, insurance, retirement, equipment, and
              all the non-billable time (marketing, admin, invoicing).
            </p>
            <h3>The 60% Rule</h3>
            <p>
              On average, freelancers spend only about 60% of their working hours on billable client work.
              The rest goes to finding clients, admin, learning, and overhead. Your rate needs to account for this.
            </p>
            <h3>Pricing Strategies</h3>
            <ul>
              <li><strong>Hourly:</strong> Best for ongoing or unpredictable scope work</li>
              <li><strong>Daily/Weekly:</strong> Common for consulting engagements</li>
              <li><strong>Project-based:</strong> Best for defined deliverables (multiply hourly rate by estimated hours + 20% buffer)</li>
              <li><strong>Value-based:</strong> Price based on the value you deliver, not time spent</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
