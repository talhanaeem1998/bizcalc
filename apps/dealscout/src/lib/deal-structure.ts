export interface DealInputs {
  purchasePrice: number;
  downPaymentPercent: number;
  sbaLoanPercent: number;
  sellerNotePercent: number;
  earnoutPercent: number;
  sbaInterestRate: number; // annual %
  sbaLoanTermYears: number;
  sellerNoteInterestRate: number;
  sellerNoteTermYears: number;
  annualSDE: number;
  workingCapital: number; // additional capital needed
}

export interface DealStructure {
  downPayment: number;
  sbaLoanAmount: number;
  sellerNoteAmount: number;
  earnoutAmount: number;
  totalDebtService: number; // annual
  monthlySBAPayment: number;
  monthlySellerNotePayment: number;
  annualSBAPayment: number;
  annualSellerNotePayment: number;
  dscr: number; // Debt Service Coverage Ratio
  cashOnCashReturn: number;
  annualCashFlow: number; // after debt service
  breakEvenMonths: number;
  totalCostOfAcquisition: number; // purchase price + interest over life
  totalInterestPaid: number;
  sbaLoanTotalInterest: number;
  sellerNoteTotalInterest: number;
}

function calculateMonthlyPayment(principal: number, annualRate: number, termYears: number): number {
  if (principal <= 0 || termYears <= 0) return 0;
  if (annualRate <= 0) return principal / (termYears * 12);

  const monthlyRate = annualRate / 100 / 12;
  const numPayments = termYears * 12;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
}

export function calculateDealStructure(inputs: DealInputs): DealStructure {
  const downPayment = inputs.purchasePrice * (inputs.downPaymentPercent / 100);
  const sbaLoanAmount = inputs.purchasePrice * (inputs.sbaLoanPercent / 100);
  const sellerNoteAmount = inputs.purchasePrice * (inputs.sellerNotePercent / 100);
  const earnoutAmount = inputs.purchasePrice * (inputs.earnoutPercent / 100);

  const monthlySBAPayment = calculateMonthlyPayment(sbaLoanAmount, inputs.sbaInterestRate, inputs.sbaLoanTermYears);
  const monthlySellerNotePayment = calculateMonthlyPayment(sellerNoteAmount, inputs.sellerNoteInterestRate, inputs.sellerNoteTermYears);

  const annualSBAPayment = monthlySBAPayment * 12;
  const annualSellerNotePayment = monthlySellerNotePayment * 12;
  const totalDebtService = annualSBAPayment + annualSellerNotePayment;

  const sbaLoanTotalInterest = monthlySBAPayment * inputs.sbaLoanTermYears * 12 - sbaLoanAmount;
  const sellerNoteTotalInterest = monthlySellerNotePayment * inputs.sellerNoteTermYears * 12 - sellerNoteAmount;
  const totalInterestPaid = sbaLoanTotalInterest + sellerNoteTotalInterest;

  const dscr = totalDebtService > 0 ? inputs.annualSDE / totalDebtService : Infinity;

  const annualCashFlow = inputs.annualSDE - totalDebtService;
  const totalOutOfPocket = downPayment + inputs.workingCapital;
  const cashOnCashReturn = totalOutOfPocket > 0 ? (annualCashFlow / totalOutOfPocket) * 100 : 0;

  const breakEvenMonths = annualCashFlow > 0 ? Math.ceil(totalOutOfPocket / (annualCashFlow / 12)) : Infinity;

  const totalCostOfAcquisition = inputs.purchasePrice + totalInterestPaid;

  return {
    downPayment,
    sbaLoanAmount,
    sellerNoteAmount,
    earnoutAmount,
    totalDebtService,
    monthlySBAPayment,
    monthlySellerNotePayment,
    annualSBAPayment,
    annualSellerNotePayment,
    dscr,
    cashOnCashReturn,
    annualCashFlow,
    breakEvenMonths,
    totalCostOfAcquisition,
    totalInterestPaid,
    sbaLoanTotalInterest,
    sellerNoteTotalInterest,
  };
}

export function getDSCRAssessment(dscr: number): { label: string; color: string; description: string } {
  if (dscr >= 1.5) return { label: "Strong", color: "text-green-600", description: "Excellent debt coverage. Lenders love this." };
  if (dscr >= 1.25) return { label: "Good", color: "text-green-500", description: "Meets SBA minimum requirements." };
  if (dscr >= 1.15) return { label: "Marginal", color: "text-yellow-600", description: "Tight. May struggle to get SBA approval." };
  if (dscr >= 1.0) return { label: "Weak", color: "text-orange-600", description: "Break-even on debt. High risk." };
  return { label: "Negative", color: "text-red-600", description: "Cash flow doesn't cover debt service." };
}

export const DEFAULT_DEAL_INPUTS: DealInputs = {
  purchasePrice: 500000,
  downPaymentPercent: 10,
  sbaLoanPercent: 80,
  sellerNotePercent: 10,
  earnoutPercent: 0,
  sbaInterestRate: 11.5, // Prime + 2.75% typical for SBA 7(a)
  sbaLoanTermYears: 10,
  sellerNoteInterestRate: 6,
  sellerNoteTermYears: 5,
  annualSDE: 150000,
  workingCapital: 25000,
};
