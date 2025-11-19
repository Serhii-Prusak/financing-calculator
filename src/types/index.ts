/**
 * Core types for the Real Estate Financing Calculator
 */

export interface FinancingParameters {
  // Property details
  purchasePrice: number;
  areaM2: number;
  additionalInvestment: number;
  
  // Rent parameters
  coldRentPerM2: number;
  maintenanceReservesPerM2PA: number;
  lossOfRentPct: number;
  
  // Forecast rates
  forecastRentIncreasePct: number;
  forecastCostIncreasePct: number;
  valueIncreasePct: number;
  
  // Operating costs
  hoaAllocatedMonthly: number;
  hoaNonAllocatedMonthly: number;
  propertyTaxAnnual: number;
  otherAllocatedMonthly: number;
  otherNonAllocatedMonthly: number;
  
  // Financing
  downPaymentPct: number;
  loan1SharePct: number;
  effectiveRate1Pct: number;
  repaymentRate1Pct: number;
  extraPrincipal1Annual: number;
  effectiveRate2Pct: number;
  repaymentRate2Pct: number;
  extraPrincipal2Annual: number;
  
  // Rate change (refix)
  rateChangeYears: number;
  newEffectiveRatePct: number;
  newRepaymentRatePct: number;
  
  // Taxes and depreciation
  personalTaxRate: number;
  taxReturnPct: number;
  depreciationRatePct: number;
  buildingSharePct: number;
  
  // Acquisition fees
  feeBrokerPct: number;
  feeNotaryPct: number;
  feeRegistryPct: number;
  feePurchaseTaxPct: number;
  feeOtherPct: number;
  
  // Analysis parameters
  horizonYears: number;
  bankInterestPct: number;
}

export interface MonthlyRow {
  month: number;
  opening: number;
  opening1: number;
  opening2: number;
  interest: number;
  annuityPayment: number;
  principalRepayment: number;
  principalRepayment1: number;
  principalRepayment2: number;
  extraRepayment: number;
  closing: number;
  closing1: number;
  closing2: number;
  coldRent: number;
  allocHOA: number;
  nonAllocHOA: number;
  warmRent: number;
  warmRentGross: number;
  income: number;
  expenses: number;
  taxableIncome: number;
  tax: number;
  taxRefund: number;
  operativeCF: number;
  finalCF: number;
  finalCFAfterReturn: number;
  color: 'green' | 'yellow' | 'red';
}

export interface MonthlyCalculationResult {
  rows: MonthlyRow[];
  totalInterest: number;
  annuityMonthly: number;
  paidOffAtMonth: number | null;
}

export interface HorizonStats {
  monthsTarget: number;
  cumCF: number;
  remaining: number;
  houseVal: number;
  combined: number;
  net: number;
  pv: number;
  pvMonthly: number;
}

export interface LoanDetails {
  principal: number;
  effectiveRate: number;
  repaymentRate: number;
  extraAnnual: number;
}

export interface SummaryMetrics {
  pricePerM2: number;
  downPayment: number;
  upfrontCashNeeded: number;
  feesAmount: number;
  feesPctTotal: number;
  loanPrincipal: number;
  loan1Principal: number;
  loan2Principal: number;
  afaAnnual: number;
  grossMonthlyRentY1: number;
  warmRentStart: number;
  annuityMonthlyStartTotal: number;
  payoffMonths: number;
  payoffYears: number;
  totalInterestPaid: number;
  houseValueAtHorizon: number;
  cumulativeCFAfterReturnToHorizon: number;
  remainingPrincipalAtHorizon: number;
}

export type CashflowColor = 'green' | 'yellow' | 'red';

