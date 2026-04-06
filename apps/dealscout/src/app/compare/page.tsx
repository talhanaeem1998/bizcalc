"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card } from "@/components/ui/card";
import { getSavedDeals, deleteDeal, SavedDeal } from "@/lib/store";
import { calculateValuation, BusinessFinancials } from "@/lib/valuation";
import { calculateDealStructure, DealInputs, DEFAULT_DEAL_INPUTS, getDSCRAssessment } from "@/lib/deal-structure";
import { formatCurrency, formatPercent } from "@/lib/format";
import Link from "next/link";

export default function ComparePage() {
  const [deals, setDeals] = useState<SavedDeal[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setDeals(getSavedDeals());
  }, []);

  const toggleDeal = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleDelete = (id: string) => {
    deleteDeal(id);
    setDeals(getSavedDeals());
    setSelectedIds((prev) => prev.filter((d) => d !== id));
  };

  const selectedDeals = deals.filter((d) => selectedIds.includes(d.id));

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Compare Deals</h1>
            <p className="text-sm text-slate-600 mt-1">
              Select saved deals to compare side by side.
            </p>
          </div>

          {deals.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <p className="text-slate-600">No saved deals yet.</p>
                <Link
                  href="/analyze"
                  className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Analyze Your First Deal
                </Link>
              </div>
            </Card>
          ) : (
            <>
              {/* Deal Selector */}
              <Card title="Your Saved Deals" className="mb-6">
                <div className="space-y-2">
                  {deals.map((deal) => (
                    <div
                      key={deal.id}
                      className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-colors ${
                        selectedIds.includes(deal.id)
                          ? "border-blue-500 bg-blue-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                      onClick={() => toggleDeal(deal.id)}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(deal.id)}
                          onChange={() => toggleDeal(deal.id)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-900">{deal.name}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(deal.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(deal.id);
                        }}
                        className="text-xs text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Comparison Table */}
              {selectedDeals.length >= 2 && (
                <Card title="Comparison">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="py-3 text-left font-medium text-slate-600">Metric</th>
                          {selectedDeals.map((deal) => (
                            <th key={deal.id} className="py-3 text-right font-medium text-slate-900">
                              {deal.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const analyses = selectedDeals.map((deal) => {
                            const fin = deal.financials as unknown as BusinessFinancials;
                            const val = calculateValuation(fin);
                            const di = {
                              ...DEFAULT_DEAL_INPUTS,
                              ...(deal.dealInputs || {}),
                              purchasePrice: fin.askingPrice,
                              annualSDE: val.sde,
                            } as DealInputs;
                            const ds = calculateDealStructure(di);
                            return { fin, val, ds };
                          });

                          const rows: { label: string; values: string[]; highlight?: "best-high" | "best-low" }[] = [
                            { label: "Asking Price", values: analyses.map((a) => formatCurrency(a.fin.askingPrice)) },
                            { label: "Annual Revenue", values: analyses.map((a) => formatCurrency(a.fin.annualRevenue)) },
                            { label: "SDE", values: analyses.map((a) => formatCurrency(a.val.sde)), highlight: "best-high" },
                            { label: "EBITDA", values: analyses.map((a) => formatCurrency(a.val.ebitda)), highlight: "best-high" },
                            { label: "Valuation Midpoint", values: analyses.map((a) => formatCurrency(a.val.valuationRange.midpoint)) },
                            {
                              label: "Price vs Valuation",
                              values: analyses.map(
                                (a) => `${a.val.askingPriceVsMidpoint > 0 ? "+" : ""}${formatPercent(a.val.askingPriceVsMidpoint)}`
                              ),
                              highlight: "best-low",
                            },
                            { label: "Gross Margin", values: analyses.map((a) => formatPercent(a.val.grossMargin)), highlight: "best-high" },
                            { label: "DSCR", values: analyses.map((a) => a.ds.dscr === Infinity ? "N/A" : a.ds.dscr.toFixed(2) + "x"), highlight: "best-high" },
                            { label: "Cash-on-Cash Return", values: analyses.map((a) => formatPercent(a.ds.cashOnCashReturn)), highlight: "best-high" },
                            { label: "Annual Cash Flow", values: analyses.map((a) => formatCurrency(a.ds.annualCashFlow)), highlight: "best-high" },
                            {
                              label: "Breakeven",
                              values: analyses.map((a) =>
                                a.ds.breakEvenMonths === Infinity ? "Never" : `${a.ds.breakEvenMonths} months`
                              ),
                              highlight: "best-low",
                            },
                          ];

                          return rows.map((row) => (
                            <tr key={row.label} className="border-b border-slate-100">
                              <td className="py-3 font-medium text-slate-600">{row.label}</td>
                              {row.values.map((v, i) => (
                                <td key={i} className="py-3 text-right font-medium text-slate-900">
                                  {v}
                                </td>
                              ))}
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}

              {selectedDeals.length === 1 && (
                <Card>
                  <p className="text-center text-sm text-slate-600 py-8">
                    Select at least 2 deals to compare.
                  </p>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
