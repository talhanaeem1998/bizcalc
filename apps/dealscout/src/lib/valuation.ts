export interface BusinessFinancials {
  annualRevenue: number;
  costOfGoods: number;
  operatingExpenses: number;
  ownerSalary: number;
  ownerPerks: number; // health insurance, car, personal expenses run through business
  depreciation: number;
  amortization: number;
  interestExpense: number;
  taxExpense: number;
  oneTimeExpenses: number; // non-recurring costs
  inventory: number;
  realEstateIncluded: boolean;
  realEstateValue: number;
  askingPrice: number;
  industry: string;
}

export interface ValuationResult {
  sde: number;
  ebitda: number;
  netIncome: number;
  grossMargin: number;
  operatingMargin: number;
  sdeMultipleRange: { low: number; high: number; typical: number };
  ebitdaMultipleRange: { low: number; high: number; typical: number };
  revenueMultipleRange: { low: number; high: number; typical: number };
  valuationRange: { low: number; high: number; midpoint: number };
  askingPriceAssessment: "undervalued" | "fair" | "overvalued" | "significantly_overvalued";
  askingPriceVsMidpoint: number; // percentage difference
}

// Industry-specific multiples (simplified - real data would come from BizBuySell, IBBA)
const INDUSTRY_MULTIPLES: Record<string, { sde: { low: number; high: number; typical: number }; ebitda: { low: number; high: number; typical: number }; revenue: { low: number; high: number; typical: number } }> = {
  restaurant: { sde: { low: 1.5, high: 3.0, typical: 2.2 }, ebitda: { low: 2.5, high: 4.5, typical: 3.5 }, revenue: { low: 0.3, high: 0.6, typical: 0.45 } },
  ecommerce: { sde: { low: 2.0, high: 4.0, typical: 3.0 }, ebitda: { low: 3.0, high: 6.0, typical: 4.0 }, revenue: { low: 0.5, high: 1.5, typical: 1.0 } },
  saas: { sde: { low: 3.0, high: 8.0, typical: 5.0 }, ebitda: { low: 5.0, high: 12.0, typical: 8.0 }, revenue: { low: 2.0, high: 6.0, typical: 4.0 } },
  manufacturing: { sde: { low: 2.0, high: 4.5, typical: 3.0 }, ebitda: { low: 3.0, high: 6.0, typical: 4.5 }, revenue: { low: 0.3, high: 0.8, typical: 0.5 } },
  services: { sde: { low: 1.5, high: 3.5, typical: 2.5 }, ebitda: { low: 2.5, high: 5.0, typical: 3.5 }, revenue: { low: 0.4, high: 1.0, typical: 0.7 } },
  retail: { sde: { low: 1.5, high: 3.0, typical: 2.0 }, ebitda: { low: 2.5, high: 4.5, typical: 3.0 }, revenue: { low: 0.2, high: 0.5, typical: 0.35 } },
  healthcare: { sde: { low: 2.5, high: 5.0, typical: 3.5 }, ebitda: { low: 4.0, high: 8.0, typical: 6.0 }, revenue: { low: 0.5, high: 1.5, typical: 1.0 } },
  construction: { sde: { low: 1.5, high: 3.5, typical: 2.5 }, ebitda: { low: 2.5, high: 5.0, typical: 3.5 }, revenue: { low: 0.2, high: 0.5, typical: 0.35 } },
  franchise: { sde: { low: 2.0, high: 4.0, typical: 2.8 }, ebitda: { low: 3.0, high: 5.5, typical: 4.0 }, revenue: { low: 0.3, high: 0.8, typical: 0.5 } },
  other: { sde: { low: 1.5, high: 4.0, typical: 2.5 }, ebitda: { low: 2.5, high: 5.5, typical: 3.5 }, revenue: { low: 0.3, high: 1.0, typical: 0.6 } },
};

export const INDUSTRIES = Object.keys(INDUSTRY_MULTIPLES).map((key) => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1"),
}));

export function calculateValuation(financials: BusinessFinancials): ValuationResult {
  // SDE = Net Income + Owner Salary + Owner Perks + Depreciation + Amortization + Interest + One-time expenses
  const netIncome =
    financials.annualRevenue -
    financials.costOfGoods -
    financials.operatingExpenses -
    financials.ownerSalary -
    financials.depreciation -
    financials.amortization -
    financials.interestExpense -
    financials.taxExpense;

  const sde =
    netIncome +
    financials.ownerSalary +
    financials.ownerPerks +
    financials.depreciation +
    financials.amortization +
    financials.interestExpense +
    financials.oneTimeExpenses;

  // EBITDA = Net Income + Interest + Taxes + Depreciation + Amortization
  const ebitda =
    netIncome +
    financials.interestExpense +
    financials.taxExpense +
    financials.depreciation +
    financials.amortization;

  const grossMargin =
    financials.annualRevenue > 0
      ? ((financials.annualRevenue - financials.costOfGoods) / financials.annualRevenue) * 100
      : 0;

  const operatingMargin =
    financials.annualRevenue > 0 ? (ebitda / financials.annualRevenue) * 100 : 0;

  const multiples = INDUSTRY_MULTIPLES[financials.industry] || INDUSTRY_MULTIPLES.other;

  // Calculate valuation range using all three methods
  const sdeValuations = {
    low: sde * multiples.sde.low,
    high: sde * multiples.sde.high,
  };
  const ebitdaValuations = {
    low: ebitda * multiples.ebitda.low,
    high: ebitda * multiples.ebitda.high,
  };
  const revenueValuations = {
    low: financials.annualRevenue * multiples.revenue.low,
    high: financials.annualRevenue * multiples.revenue.high,
  };

  // Blended range (weighted: SDE 50%, EBITDA 30%, Revenue 20%)
  const valuationLow = sdeValuations.low * 0.5 + ebitdaValuations.low * 0.3 + revenueValuations.low * 0.2;
  const valuationHigh = sdeValuations.high * 0.5 + ebitdaValuations.high * 0.3 + revenueValuations.high * 0.2;
  const valuationMidpoint = (valuationLow + valuationHigh) / 2;

  // Assess asking price
  const askingVsMidpoint =
    valuationMidpoint > 0
      ? ((financials.askingPrice - valuationMidpoint) / valuationMidpoint) * 100
      : 0;

  let assessment: ValuationResult["askingPriceAssessment"];
  if (askingVsMidpoint < -10) assessment = "undervalued";
  else if (askingVsMidpoint <= 15) assessment = "fair";
  else if (askingVsMidpoint <= 35) assessment = "overvalued";
  else assessment = "significantly_overvalued";

  return {
    sde,
    ebitda,
    netIncome,
    grossMargin,
    operatingMargin,
    sdeMultipleRange: multiples.sde,
    ebitdaMultipleRange: multiples.ebitda,
    revenueMultipleRange: multiples.revenue,
    valuationRange: { low: valuationLow, high: valuationHigh, midpoint: valuationMidpoint },
    askingPriceAssessment: assessment,
    askingPriceVsMidpoint: askingVsMidpoint,
  };
}
