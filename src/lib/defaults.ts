import { FinancingParameters } from '../types';

/**
 * Default parameter values for the financing calculator
 */
export const DEFAULT_PARAMETERS: FinancingParameters = {
  purchasePrice: 250_000,
  areaM2: 70,
  additionalInvestment: 0,
  coldRentPerM2: 22,
  maintenanceReservesPerM2PA: 12,
  forecastRentIncreasePct: 0.02,
  forecastCostIncreasePct: 0.02,
  valueIncreasePct: 0.02,
  bankInterestPct: 0.03,
  hoaAllocatedMonthly: 120,
  hoaNonAllocatedMonthly: 80,
  propertyTaxAnnual: 360,
  otherAllocatedMonthly: 120,
  otherNonAllocatedMonthly: 25,
  lossOfRentPct: 0.03,
  horizonYears: 20,
  personalTaxRate: 0.42,
  feeBrokerPct: 0.0357,
  feeNotaryPct: 0.015,
  feeRegistryPct: 0.005,
  feePurchaseTaxPct: 0.06,
  feeOtherPct: 0,
  rateChangeYears: 10,
  newEffectiveRatePct: 0.081,
  newRepaymentRatePct: 0.04,
  taxReturnPct: 0.15,
  depreciationRatePct: 0.02,
  buildingSharePct: 0.29,
  downPaymentPct: 0.05,
  loan1SharePct: 0.6,
  effectiveRate1Pct: 0.0411,
  repaymentRate1Pct: 0.015,
  extraPrincipal1Annual: 6_000,
  effectiveRate2Pct: 0.0411,
  repaymentRate2Pct: 0.015,
  extraPrincipal2Annual: 4_000,
};

