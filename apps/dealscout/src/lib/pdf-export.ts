import { ValuationResult, BusinessFinancials } from "./valuation";
import { DealStructure, DealInputs, getDSCRAssessment } from "./deal-structure";
import { formatCurrency, formatPercent, formatMultiple } from "./format";

export function generateDealReportHTML(
  dealName: string,
  financials: BusinessFinancials,
  valuation: ValuationResult,
  dealInputs: DealInputs,
  dealStructure: DealStructure
): string {
  const dscrAssessment = getDSCRAssessment(dealStructure.dscr);
  const assessmentLabels: Record<string, string> = {
    undervalued: "Undervalued",
    fair: "Fair Price",
    overvalued: "Overvalued",
    significantly_overvalued: "Significantly Overvalued",
  };

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>DealScout Report - ${dealName}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1e293b; font-size: 12px; line-height: 1.5; padding: 40px; }
  h1 { font-size: 24px; color: #0f172a; margin-bottom: 4px; }
  h2 { font-size: 16px; color: #1e40af; margin: 24px 0 12px; padding-bottom: 6px; border-bottom: 2px solid #dbeafe; }
  h3 { font-size: 13px; color: #334155; margin: 16px 0 8px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #e2e8f0; }
  .logo { font-size: 20px; font-weight: 700; color: #2563eb; }
  .date { color: #64748b; font-size: 11px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px; }
  .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .stat-label { font-size: 10px; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; }
  .stat-value { font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 2px; }
  .stat-sub { font-size: 10px; color: #64748b; margin-top: 2px; }
  .stat-green { background: #f0fdf4; border-color: #bbf7d0; }
  .stat-green .stat-value { color: #15803d; }
  .stat-red { background: #fef2f2; border-color: #fecaca; }
  .stat-red .stat-value { color: #dc2626; }
  .stat-blue { background: #eff6ff; border-color: #bfdbfe; }
  .stat-blue .stat-value { color: #1d4ed8; }
  .stat-yellow { background: #fefce8; border-color: #fef08a; }
  .stat-yellow .stat-value { color: #a16207; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { text-align: left; font-size: 10px; text-transform: uppercase; color: #64748b; padding: 8px; border-bottom: 2px solid #e2e8f0; letter-spacing: 0.5px; }
  td { padding: 8px; border-bottom: 1px solid #f1f5f9; }
  .text-right { text-align: right; }
  .font-medium { font-weight: 500; }
  .disclaimer { margin-top: 32px; padding: 12px; background: #f8fafc; border-radius: 6px; font-size: 10px; color: #94a3b8; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">DealScout</div>
      <h1>${dealName}</h1>
      <div class="date">Generated ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
    </div>
    <div style="text-align: right;">
      <div class="stat-label">Industry</div>
      <div style="font-weight: 600; text-transform: capitalize;">${financials.industry}</div>
    </div>
  </div>

  <h2>Key Metrics</h2>
  <div class="grid">
    <div class="stat stat-blue">
      <div class="stat-label">Valuation Range</div>
      <div class="stat-value">${formatCurrency(valuation.valuationRange.low)} - ${formatCurrency(valuation.valuationRange.high)}</div>
      <div class="stat-sub">Midpoint: ${formatCurrency(valuation.valuationRange.midpoint)}</div>
    </div>
    <div class="stat ${valuation.askingPriceAssessment === "undervalued" || valuation.askingPriceAssessment === "fair" ? "stat-green" : valuation.askingPriceAssessment === "overvalued" ? "stat-yellow" : "stat-red"}">
      <div class="stat-label">Asking Price Assessment</div>
      <div class="stat-value">${assessmentLabels[valuation.askingPriceAssessment]}</div>
      <div class="stat-sub">${formatCurrency(financials.askingPrice)} (${valuation.askingPriceVsMidpoint > 0 ? "+" : ""}${formatPercent(valuation.askingPriceVsMidpoint)} vs midpoint)</div>
    </div>
    <div class="stat ${dealStructure.cashOnCashReturn >= 30 ? "stat-green" : ""}">
      <div class="stat-label">Cash-on-Cash Return</div>
      <div class="stat-value">${formatPercent(dealStructure.cashOnCashReturn)}</div>
      <div class="stat-sub">${formatCurrency(dealStructure.annualCashFlow)}/year after debt</div>
    </div>
    <div class="stat ${dealStructure.dscr >= 1.25 ? "stat-green" : dealStructure.dscr >= 1.0 ? "stat-yellow" : "stat-red"}">
      <div class="stat-label">DSCR</div>
      <div class="stat-value">${dealStructure.dscr === Infinity ? "No Debt" : dealStructure.dscr.toFixed(2) + "x"}</div>
      <div class="stat-sub">${dscrAssessment.description}</div>
    </div>
  </div>

  <h2>Business Financials</h2>
  <div class="grid-3">
    <div class="stat">
      <div class="stat-label">Annual Revenue</div>
      <div class="stat-value">${formatCurrency(financials.annualRevenue)}</div>
    </div>
    <div class="stat">
      <div class="stat-label">SDE</div>
      <div class="stat-value">${formatCurrency(valuation.sde)}</div>
    </div>
    <div class="stat">
      <div class="stat-label">EBITDA</div>
      <div class="stat-value">${formatCurrency(valuation.ebitda)}</div>
    </div>
  </div>
  <table>
    <tr><td class="font-medium">Revenue</td><td class="text-right">${formatCurrency(financials.annualRevenue)}</td></tr>
    <tr><td>Cost of Goods</td><td class="text-right">(${formatCurrency(financials.costOfGoods)})</td></tr>
    <tr><td class="font-medium">Gross Profit</td><td class="text-right font-medium">${formatCurrency(financials.annualRevenue - financials.costOfGoods)}</td></tr>
    <tr><td>Operating Expenses</td><td class="text-right">(${formatCurrency(financials.operatingExpenses)})</td></tr>
    <tr><td>Owner Salary</td><td class="text-right">(${formatCurrency(financials.ownerSalary)})</td></tr>
    <tr><td>Owner Perks (add-back)</td><td class="text-right">${formatCurrency(financials.ownerPerks)}</td></tr>
    <tr><td>One-Time Expenses (add-back)</td><td class="text-right">${formatCurrency(financials.oneTimeExpenses)}</td></tr>
    <tr><td>Gross Margin</td><td class="text-right">${formatPercent(valuation.grossMargin)}</td></tr>
    <tr><td>Operating Margin</td><td class="text-right">${formatPercent(valuation.operatingMargin)}</td></tr>
  </table>

  <h2>Valuation Breakdown</h2>
  <table>
    <thead><tr><th>Method</th><th class="text-right">Base</th><th class="text-right">Multiple</th><th class="text-right">Low</th><th class="text-right">High</th></tr></thead>
    <tbody>
      <tr>
        <td class="font-medium">SDE Multiple</td>
        <td class="text-right">${formatCurrency(valuation.sde)}</td>
        <td class="text-right">${formatMultiple(valuation.sdeMultipleRange.low)} - ${formatMultiple(valuation.sdeMultipleRange.high)}</td>
        <td class="text-right">${formatCurrency(valuation.sde * valuation.sdeMultipleRange.low)}</td>
        <td class="text-right">${formatCurrency(valuation.sde * valuation.sdeMultipleRange.high)}</td>
      </tr>
      <tr>
        <td class="font-medium">EBITDA Multiple</td>
        <td class="text-right">${formatCurrency(valuation.ebitda)}</td>
        <td class="text-right">${formatMultiple(valuation.ebitdaMultipleRange.low)} - ${formatMultiple(valuation.ebitdaMultipleRange.high)}</td>
        <td class="text-right">${formatCurrency(valuation.ebitda * valuation.ebitdaMultipleRange.low)}</td>
        <td class="text-right">${formatCurrency(valuation.ebitda * valuation.ebitdaMultipleRange.high)}</td>
      </tr>
      <tr>
        <td class="font-medium">Revenue Multiple</td>
        <td class="text-right">${formatCurrency(financials.annualRevenue)}</td>
        <td class="text-right">${formatMultiple(valuation.revenueMultipleRange.low)} - ${formatMultiple(valuation.revenueMultipleRange.high)}</td>
        <td class="text-right">${formatCurrency(financials.annualRevenue * valuation.revenueMultipleRange.low)}</td>
        <td class="text-right">${formatCurrency(financials.annualRevenue * valuation.revenueMultipleRange.high)}</td>
      </tr>
    </tbody>
  </table>

  <h2>Deal Structure</h2>
  <div class="grid">
    <div>
      <h3>Sources of Capital</h3>
      <table>
        <tr><td>Down Payment</td><td class="text-right">${formatCurrency(dealStructure.downPayment)} (${dealInputs.downPaymentPercent}%)</td></tr>
        <tr><td>SBA Loan</td><td class="text-right">${formatCurrency(dealStructure.sbaLoanAmount)} (${dealInputs.sbaLoanPercent}%)</td></tr>
        <tr><td>Seller Note</td><td class="text-right">${formatCurrency(dealStructure.sellerNoteAmount)} (${dealInputs.sellerNotePercent}%)</td></tr>
        ${dealStructure.earnoutAmount > 0 ? `<tr><td>Earnout</td><td class="text-right">${formatCurrency(dealStructure.earnoutAmount)} (${dealInputs.earnoutPercent}%)</td></tr>` : ""}
        <tr><td class="font-medium">Total</td><td class="text-right font-medium">${formatCurrency(financials.askingPrice)}</td></tr>
      </table>
    </div>
    <div>
      <h3>Monthly Payments</h3>
      <table>
        <tr><td>SBA Payment</td><td class="text-right">${formatCurrency(dealStructure.monthlySBAPayment)}/mo</td></tr>
        <tr><td>Seller Note Payment</td><td class="text-right">${formatCurrency(dealStructure.monthlySellerNotePayment)}/mo</td></tr>
        <tr><td class="font-medium">Total Debt Service</td><td class="text-right font-medium">${formatCurrency(dealStructure.totalDebtService / 12)}/mo</td></tr>
        <tr><td>Total Interest (all loans)</td><td class="text-right">${formatCurrency(dealStructure.totalInterestPaid)}</td></tr>
        <tr><td class="font-medium">Total Cost of Acquisition</td><td class="text-right font-medium">${formatCurrency(dealStructure.totalCostOfAcquisition)}</td></tr>
      </table>
    </div>
  </div>

  <h2>Returns & Breakeven</h2>
  <div class="grid-3">
    <div class="stat">
      <div class="stat-label">Out-of-Pocket</div>
      <div class="stat-value">${formatCurrency(dealStructure.downPayment + dealInputs.workingCapital)}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Annual Cash Flow</div>
      <div class="stat-value">${formatCurrency(dealStructure.annualCashFlow)}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Breakeven</div>
      <div class="stat-value">${dealStructure.breakEvenMonths === Infinity ? "Never" : dealStructure.breakEvenMonths + " months"}</div>
    </div>
  </div>

  <div class="disclaimer">
    <strong>Disclaimer:</strong> This report is generated by DealScout for informational purposes only.
    It does not constitute financial, legal, or investment advice. Valuations are estimates based on
    industry averages and the information provided. Always consult with qualified professionals
    (accountant, attorney, business broker) before making acquisition decisions. Past performance
    of a business does not guarantee future results.
  </div>
</body>
</html>`;
}

export function downloadPDFReport(
  dealName: string,
  financials: BusinessFinancials,
  valuation: ValuationResult,
  dealInputs: DealInputs,
  dealStructure: DealStructure
) {
  const html = generateDealReportHTML(dealName, financials, valuation, dealInputs, dealStructure);
  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  }
}
