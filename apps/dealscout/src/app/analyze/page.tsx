"use client";

import { useState, useMemo, useCallback } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, StatCard } from "@/components/ui/card";
import {
  BusinessFinancials,
  calculateValuation,
  INDUSTRIES,
} from "@/lib/valuation";
import {
  DealInputs,
  calculateDealStructure,
  getDSCRAssessment,
  DEFAULT_DEAL_INPUTS,
} from "@/lib/deal-structure";
import { formatCurrency, formatPercent, formatMultiple } from "@/lib/format";
import { saveDeal, generateId } from "@/lib/store";
import { downloadPDFReport } from "@/lib/pdf-export";
import { events } from "@/lib/analytics";

const DEFAULT_FINANCIALS: BusinessFinancials = {
  annualRevenue: 1000000,
  costOfGoods: 400000,
  operatingExpenses: 300000,
  ownerSalary: 100000,
  ownerPerks: 20000,
  depreciation: 15000,
  amortization: 0,
  interestExpense: 5000,
  taxExpense: 30000,
  oneTimeExpenses: 10000,
  inventory: 50000,
  realEstateIncluded: false,
  realEstateValue: 0,
  askingPrice: 500000,
  industry: "services",
};

type Tab = "financials" | "deal-structure" | "results";

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState<Tab>("financials");
  const [financials, setFinancials] = useState<BusinessFinancials>(DEFAULT_FINANCIALS);
  const [dealInputs, setDealInputs] = useState<DealInputs>(DEFAULT_DEAL_INPUTS);
  const [dealName, setDealName] = useState("Untitled Deal");
  const [saved, setSaved] = useState(false);

  const valuation = useMemo(() => calculateValuation(financials), [financials]);

  // Sync purchase price and SDE with deal inputs
  const syncedDealInputs = useMemo(
    () => ({
      ...dealInputs,
      purchasePrice: financials.askingPrice,
      annualSDE: valuation.sde,
    }),
    [dealInputs, financials.askingPrice, valuation.sde]
  );

  const dealStructure = useMemo(
    () => calculateDealStructure(syncedDealInputs),
    [syncedDealInputs]
  );

  const dscrAssessment = useMemo(
    () => getDSCRAssessment(dealStructure.dscr),
    [dealStructure.dscr]
  );

  const updateFinancial = useCallback(
    (key: keyof BusinessFinancials, value: number | string | boolean) => {
      setFinancials((prev) => ({ ...prev, [key]: value }));
      setSaved(false);
    },
    []
  );

  const updateDealInput = useCallback(
    (key: keyof DealInputs, value: number) => {
      setDealInputs((prev) => ({ ...prev, [key]: value }));
      setSaved(false);
    },
    []
  );

  const handleSave = useCallback(() => {
    saveDeal({
      id: generateId(),
      name: dealName,
      createdAt: new Date().toISOString(),
      financials: financials as unknown as Record<string, number | string | boolean>,
      dealInputs: dealInputs as unknown as Record<string, number>,
    });
    events.dealSaved(dealName);
    events.dealAnalyzed(financials.industry, financials.askingPrice);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [dealName, financials, dealInputs]);

  const assessmentColors: Record<string, string> = {
    undervalued: "green",
    fair: "blue",
    overvalued: "yellow",
    significantly_overvalued: "red",
  };

  const assessmentLabels: Record<string, string> = {
    undervalued: "Undervalued",
    fair: "Fair Price",
    overvalued: "Overvalued",
    significantly_overvalued: "Significantly Overvalued",
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {/* Title Bar */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={dealName}
                onChange={(e) => {
                  setDealName(e.target.value);
                  setSaved(false);
                }}
                className="text-2xl font-bold text-slate-900 bg-transparent border-none focus:outline-none focus:ring-0 p-0"
                placeholder="Name this deal..."
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  downloadPDFReport(dealName, financials, valuation, syncedDealInputs, dealStructure);
                  events.pdfExported(dealName);
                }}
                className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Export PDF
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                {saved ? "Saved!" : "Save Deal"}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6 flex gap-1 rounded-lg bg-slate-200 p-1">
            {(
              [
                { key: "financials", label: "Business Financials" },
                { key: "deal-structure", label: "Deal Structure" },
                { key: "results", label: "Results & Analysis" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "financials" && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <Card title="Revenue & Costs">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Annual Revenue"
                      prefix="$"
                      type="number"
                      value={financials.annualRevenue}
                      onChange={(e) => updateFinancial("annualRevenue", Number(e.target.value))}
                    />
                    <Input
                      label="Cost of Goods Sold"
                      prefix="$"
                      type="number"
                      value={financials.costOfGoods}
                      onChange={(e) => updateFinancial("costOfGoods", Number(e.target.value))}
                    />
                    <Input
                      label="Operating Expenses"
                      prefix="$"
                      type="number"
                      value={financials.operatingExpenses}
                      onChange={(e) => updateFinancial("operatingExpenses", Number(e.target.value))}
                      hint="Rent, utilities, marketing, payroll (excluding owner)"
                    />
                    <Input
                      label="One-Time / Non-Recurring Expenses"
                      prefix="$"
                      type="number"
                      value={financials.oneTimeExpenses}
                      onChange={(e) => updateFinancial("oneTimeExpenses", Number(e.target.value))}
                      hint="Costs that won't repeat under new ownership"
                    />
                  </div>
                </Card>

                <Card title="Owner Compensation & Add-Backs">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Owner Salary"
                      prefix="$"
                      type="number"
                      value={financials.ownerSalary}
                      onChange={(e) => updateFinancial("ownerSalary", Number(e.target.value))}
                    />
                    <Input
                      label="Owner Perks & Benefits"
                      prefix="$"
                      type="number"
                      value={financials.ownerPerks}
                      onChange={(e) => updateFinancial("ownerPerks", Number(e.target.value))}
                      hint="Health insurance, car, personal expenses through business"
                    />
                  </div>
                </Card>

                <Card title="Non-Cash & Financing Items">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Depreciation"
                      prefix="$"
                      type="number"
                      value={financials.depreciation}
                      onChange={(e) => updateFinancial("depreciation", Number(e.target.value))}
                    />
                    <Input
                      label="Amortization"
                      prefix="$"
                      type="number"
                      value={financials.amortization}
                      onChange={(e) => updateFinancial("amortization", Number(e.target.value))}
                    />
                    <Input
                      label="Interest Expense"
                      prefix="$"
                      type="number"
                      value={financials.interestExpense}
                      onChange={(e) => updateFinancial("interestExpense", Number(e.target.value))}
                    />
                    <Input
                      label="Tax Expense"
                      prefix="$"
                      type="number"
                      value={financials.taxExpense}
                      onChange={(e) => updateFinancial("taxExpense", Number(e.target.value))}
                    />
                  </div>
                </Card>

                <Card title="Deal Details">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Asking Price"
                      prefix="$"
                      type="number"
                      value={financials.askingPrice}
                      onChange={(e) => updateFinancial("askingPrice", Number(e.target.value))}
                    />
                    <Select
                      label="Industry"
                      options={INDUSTRIES}
                      value={financials.industry}
                      onChange={(e) => updateFinancial("industry", e.target.value)}
                    />
                    <Input
                      label="Inventory Included"
                      prefix="$"
                      type="number"
                      value={financials.inventory}
                      onChange={(e) => updateFinancial("inventory", Number(e.target.value))}
                    />
                  </div>
                </Card>
              </div>

              {/* Sidebar Summary */}
              <div className="space-y-4">
                <Card title="Quick Valuation">
                  <div className="space-y-3">
                    <StatCard
                      label="SDE (Seller's Discretionary Earnings)"
                      value={formatCurrency(valuation.sde)}
                    />
                    <StatCard
                      label="EBITDA"
                      value={formatCurrency(valuation.ebitda)}
                    />
                    <StatCard
                      label="Valuation Range"
                      value={`${formatCurrency(valuation.valuationRange.low)} - ${formatCurrency(valuation.valuationRange.high)}`}
                      subvalue={`Midpoint: ${formatCurrency(valuation.valuationRange.midpoint)}`}
                      color="blue"
                    />
                    <StatCard
                      label="Asking Price Assessment"
                      value={assessmentLabels[valuation.askingPriceAssessment]}
                      subvalue={`${valuation.askingPriceVsMidpoint > 0 ? "+" : ""}${formatPercent(valuation.askingPriceVsMidpoint)} vs midpoint`}
                      color={assessmentColors[valuation.askingPriceAssessment] as "green" | "blue" | "yellow" | "red"}
                    />
                  </div>
                </Card>
                <Card title="Margins">
                  <div className="space-y-3">
                    <StatCard
                      label="Gross Margin"
                      value={formatPercent(valuation.grossMargin)}
                    />
                    <StatCard
                      label="Operating Margin"
                      value={formatPercent(valuation.operatingMargin)}
                    />
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "deal-structure" && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <Card
                  title="Financing Mix"
                  subtitle={`Purchase Price: ${formatCurrency(financials.askingPrice)}`}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Down Payment"
                      suffix="%"
                      type="number"
                      value={dealInputs.downPaymentPercent}
                      onChange={(e) => updateDealInput("downPaymentPercent", Number(e.target.value))}
                      hint={formatCurrency(financials.askingPrice * (dealInputs.downPaymentPercent / 100))}
                    />
                    <Input
                      label="SBA Loan"
                      suffix="%"
                      type="number"
                      value={dealInputs.sbaLoanPercent}
                      onChange={(e) => updateDealInput("sbaLoanPercent", Number(e.target.value))}
                      hint={formatCurrency(financials.askingPrice * (dealInputs.sbaLoanPercent / 100))}
                    />
                    <Input
                      label="Seller Note"
                      suffix="%"
                      type="number"
                      value={dealInputs.sellerNotePercent}
                      onChange={(e) => updateDealInput("sellerNotePercent", Number(e.target.value))}
                      hint={formatCurrency(financials.askingPrice * (dealInputs.sellerNotePercent / 100))}
                    />
                    <Input
                      label="Earnout"
                      suffix="%"
                      type="number"
                      value={dealInputs.earnoutPercent}
                      onChange={(e) => updateDealInput("earnoutPercent", Number(e.target.value))}
                      hint={formatCurrency(financials.askingPrice * (dealInputs.earnoutPercent / 100))}
                    />
                  </div>
                  {/* Allocation bar */}
                  <div className="mt-4">
                    <div className="flex h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600"
                        style={{ width: `${dealInputs.downPaymentPercent}%` }}
                        title="Down Payment"
                      />
                      <div
                        className="bg-green-500"
                        style={{ width: `${dealInputs.sbaLoanPercent}%` }}
                        title="SBA Loan"
                      />
                      <div
                        className="bg-yellow-500"
                        style={{ width: `${dealInputs.sellerNotePercent}%` }}
                        title="Seller Note"
                      />
                      <div
                        className="bg-purple-500"
                        style={{ width: `${dealInputs.earnoutPercent}%` }}
                        title="Earnout"
                      />
                      {100 -
                        dealInputs.downPaymentPercent -
                        dealInputs.sbaLoanPercent -
                        dealInputs.sellerNotePercent -
                        dealInputs.earnoutPercent >
                        0 && (
                        <div
                          className="bg-red-300"
                          style={{
                            width: `${
                              100 -
                              dealInputs.downPaymentPercent -
                              dealInputs.sbaLoanPercent -
                              dealInputs.sellerNotePercent -
                              dealInputs.earnoutPercent
                            }%`,
                          }}
                          title="Unallocated"
                        />
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-blue-600" /> Down Payment
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-green-500" /> SBA Loan
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-yellow-500" /> Seller Note
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-purple-500" /> Earnout
                      </span>
                    </div>
                  </div>
                </Card>

                <Card title="Loan Terms">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="SBA Interest Rate"
                      suffix="%"
                      type="number"
                      step="0.25"
                      value={dealInputs.sbaInterestRate}
                      onChange={(e) => updateDealInput("sbaInterestRate", Number(e.target.value))}
                      hint="Current Prime + 2.75% is typical"
                    />
                    <Input
                      label="SBA Loan Term"
                      suffix="years"
                      type="number"
                      value={dealInputs.sbaLoanTermYears}
                      onChange={(e) => updateDealInput("sbaLoanTermYears", Number(e.target.value))}
                      hint="10 years typical for business acquisition"
                    />
                    <Input
                      label="Seller Note Interest Rate"
                      suffix="%"
                      type="number"
                      step="0.25"
                      value={dealInputs.sellerNoteInterestRate}
                      onChange={(e) => updateDealInput("sellerNoteInterestRate", Number(e.target.value))}
                    />
                    <Input
                      label="Seller Note Term"
                      suffix="years"
                      type="number"
                      value={dealInputs.sellerNoteTermYears}
                      onChange={(e) => updateDealInput("sellerNoteTermYears", Number(e.target.value))}
                    />
                  </div>
                </Card>

                <Card title="Additional Capital">
                  <Input
                    label="Working Capital Needed"
                    prefix="$"
                    type="number"
                    value={dealInputs.workingCapital}
                    onChange={(e) => updateDealInput("workingCapital", Number(e.target.value))}
                    hint="Cash needed for operations post-acquisition"
                  />
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <Card title="Deal Summary">
                  <div className="space-y-3">
                    <StatCard
                      label="Your Out-of-Pocket"
                      value={formatCurrency(dealStructure.downPayment + syncedDealInputs.workingCapital)}
                      subvalue={`Down: ${formatCurrency(dealStructure.downPayment)} + WC: ${formatCurrency(syncedDealInputs.workingCapital)}`}
                    />
                    <StatCard
                      label="Annual Debt Service"
                      value={formatCurrency(dealStructure.totalDebtService)}
                      subvalue={`Monthly: ${formatCurrency(dealStructure.totalDebtService / 12)}`}
                    />
                    <StatCard
                      label="DSCR"
                      value={dealStructure.dscr === Infinity ? "No Debt" : dealStructure.dscr.toFixed(2) + "x"}
                      subvalue={dscrAssessment.description}
                      color={
                        dealStructure.dscr >= 1.25
                          ? "green"
                          : dealStructure.dscr >= 1.0
                          ? "yellow"
                          : "red"
                      }
                    />
                    <StatCard
                      label="Annual Cash Flow (after debt)"
                      value={formatCurrency(dealStructure.annualCashFlow)}
                      color={dealStructure.annualCashFlow >= 0 ? "green" : "red"}
                    />
                    <StatCard
                      label="Cash-on-Cash Return"
                      value={formatPercent(dealStructure.cashOnCashReturn)}
                      color={
                        dealStructure.cashOnCashReturn >= 30
                          ? "green"
                          : dealStructure.cashOnCashReturn >= 15
                          ? "blue"
                          : "yellow"
                      }
                    />
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "results" && (
            <div className="space-y-6">
              {/* Key Metrics Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Valuation Midpoint"
                  value={formatCurrency(valuation.valuationRange.midpoint)}
                  subvalue={`Range: ${formatCurrency(valuation.valuationRange.low)} - ${formatCurrency(valuation.valuationRange.high)}`}
                  color="blue"
                />
                <StatCard
                  label="Asking Price"
                  value={formatCurrency(financials.askingPrice)}
                  subvalue={assessmentLabels[valuation.askingPriceAssessment]}
                  color={assessmentColors[valuation.askingPriceAssessment] as "green" | "blue" | "yellow" | "red"}
                />
                <StatCard
                  label="Cash-on-Cash Return"
                  value={formatPercent(dealStructure.cashOnCashReturn)}
                  subvalue={`${formatCurrency(dealStructure.annualCashFlow)}/year cash flow`}
                  color={dealStructure.cashOnCashReturn >= 30 ? "green" : dealStructure.cashOnCashReturn >= 15 ? "blue" : "yellow"}
                />
                <StatCard
                  label="Breakeven"
                  value={
                    dealStructure.breakEvenMonths === Infinity
                      ? "Never"
                      : `${dealStructure.breakEvenMonths} months`
                  }
                  subvalue="Time to recover out-of-pocket"
                  color={dealStructure.breakEvenMonths <= 24 ? "green" : dealStructure.breakEvenMonths <= 48 ? "yellow" : "red"}
                />
              </div>

              {/* Valuation Details */}
              <Card title="Valuation Breakdown">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="py-3 text-left font-medium text-slate-600">Method</th>
                        <th className="py-3 text-right font-medium text-slate-600">Base</th>
                        <th className="py-3 text-right font-medium text-slate-600">Multiple Range</th>
                        <th className="py-3 text-right font-medium text-slate-600">Valuation Low</th>
                        <th className="py-3 text-right font-medium text-slate-600">Valuation High</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100">
                        <td className="py-3 font-medium">SDE Multiple</td>
                        <td className="py-3 text-right">{formatCurrency(valuation.sde)}</td>
                        <td className="py-3 text-right">
                          {formatMultiple(valuation.sdeMultipleRange.low)} - {formatMultiple(valuation.sdeMultipleRange.high)}
                        </td>
                        <td className="py-3 text-right">{formatCurrency(valuation.sde * valuation.sdeMultipleRange.low)}</td>
                        <td className="py-3 text-right">{formatCurrency(valuation.sde * valuation.sdeMultipleRange.high)}</td>
                      </tr>
                      <tr className="border-b border-slate-100">
                        <td className="py-3 font-medium">EBITDA Multiple</td>
                        <td className="py-3 text-right">{formatCurrency(valuation.ebitda)}</td>
                        <td className="py-3 text-right">
                          {formatMultiple(valuation.ebitdaMultipleRange.low)} - {formatMultiple(valuation.ebitdaMultipleRange.high)}
                        </td>
                        <td className="py-3 text-right">{formatCurrency(valuation.ebitda * valuation.ebitdaMultipleRange.low)}</td>
                        <td className="py-3 text-right">{formatCurrency(valuation.ebitda * valuation.ebitdaMultipleRange.high)}</td>
                      </tr>
                      <tr>
                        <td className="py-3 font-medium">Revenue Multiple</td>
                        <td className="py-3 text-right">{formatCurrency(financials.annualRevenue)}</td>
                        <td className="py-3 text-right">
                          {formatMultiple(valuation.revenueMultipleRange.low)} - {formatMultiple(valuation.revenueMultipleRange.high)}
                        </td>
                        <td className="py-3 text-right">{formatCurrency(financials.annualRevenue * valuation.revenueMultipleRange.low)}</td>
                        <td className="py-3 text-right">{formatCurrency(financials.annualRevenue * valuation.revenueMultipleRange.high)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Deal Structure Summary */}
              <Card title="Deal Structure Summary">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-3">Sources of Capital</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Down Payment</span>
                        <span className="font-medium">{formatCurrency(dealStructure.downPayment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">SBA Loan</span>
                        <span className="font-medium">{formatCurrency(dealStructure.sbaLoanAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Seller Note</span>
                        <span className="font-medium">{formatCurrency(dealStructure.sellerNoteAmount)}</span>
                      </div>
                      {dealStructure.earnoutAmount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Earnout</span>
                          <span className="font-medium">{formatCurrency(dealStructure.earnoutAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
                        <span>Total Purchase Price</span>
                        <span>{formatCurrency(financials.askingPrice)}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 mb-3">Payment Schedule</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Monthly SBA Payment</span>
                        <span className="font-medium">{formatCurrency(dealStructure.monthlySBAPayment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Monthly Seller Note Payment</span>
                        <span className="font-medium">{formatCurrency(dealStructure.monthlySellerNotePayment)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-2">
                        <span className="text-slate-600">Total Monthly Debt Service</span>
                        <span className="font-semibold">{formatCurrency(dealStructure.totalDebtService / 12)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Total Interest (life of loans)</span>
                        <span className="font-medium text-red-600">{formatCurrency(dealStructure.totalInterestPaid)}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>Total Cost of Acquisition</span>
                        <span>{formatCurrency(dealStructure.totalCostOfAcquisition)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Risk Assessment */}
              <Card title="Risk Assessment">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <RiskItem
                    label="DSCR"
                    value={dealStructure.dscr === Infinity ? "No Debt" : `${dealStructure.dscr.toFixed(2)}x`}
                    status={dealStructure.dscr >= 1.25 ? "good" : dealStructure.dscr >= 1.0 ? "warning" : "danger"}
                    description={dscrAssessment.description}
                  />
                  <RiskItem
                    label="Price vs Valuation"
                    value={`${valuation.askingPriceVsMidpoint > 0 ? "+" : ""}${formatPercent(valuation.askingPriceVsMidpoint)}`}
                    status={
                      valuation.askingPriceAssessment === "undervalued" || valuation.askingPriceAssessment === "fair"
                        ? "good"
                        : valuation.askingPriceAssessment === "overvalued"
                        ? "warning"
                        : "danger"
                    }
                    description={assessmentLabels[valuation.askingPriceAssessment]}
                  />
                  <RiskItem
                    label="Breakeven Period"
                    value={dealStructure.breakEvenMonths === Infinity ? "Never" : `${dealStructure.breakEvenMonths} mo`}
                    status={dealStructure.breakEvenMonths <= 24 ? "good" : dealStructure.breakEvenMonths <= 48 ? "warning" : "danger"}
                    description={
                      dealStructure.breakEvenMonths <= 24
                        ? "Quick payback period"
                        : dealStructure.breakEvenMonths <= 48
                        ? "Moderate payback period"
                        : "Long payback - consider negotiating"
                    }
                  />
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function RiskItem({
  label,
  value,
  status,
  description,
}: {
  label: string;
  value: string;
  status: "good" | "warning" | "danger";
  description: string;
}) {
  const statusColors = {
    good: "border-green-200 bg-green-50",
    warning: "border-yellow-200 bg-yellow-50",
    danger: "border-red-200 bg-red-50",
  };
  const dotColors = {
    good: "bg-green-500",
    warning: "bg-yellow-500",
    danger: "bg-red-500",
  };

  return (
    <div className={`rounded-lg border p-4 ${statusColors[status]}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className={`h-2 w-2 rounded-full ${dotColors[status]}`} />
        <span className="text-sm font-medium text-slate-700">{label}</span>
      </div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-600 mt-1">{description}</p>
    </div>
  );
}
