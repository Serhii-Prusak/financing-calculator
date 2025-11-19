import { FinancingParameters } from '../types';

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validate financing parameters
 * @param params - Parameters to validate
 * @returns Array of validation errors (empty if valid)
 */
export function validateParameters(params: FinancingParameters): ValidationError[] {
  const errors: ValidationError[] = [];

  // Property validation
  if (params.purchasePrice <= 0) {
    errors.push({ field: 'purchasePrice', message: 'Purchase price must be positive' });
  }

  if (params.areaM2 <= 0) {
    errors.push({ field: 'areaM2', message: 'Area must be positive' });
  }

  if (params.additionalInvestment < 0) {
    errors.push({ field: 'additionalInvestment', message: 'Additional investment cannot be negative' });
  }

  // Rent validation
  if (params.coldRentPerM2 <= 0) {
    errors.push({ field: 'coldRentPerM2', message: 'Rent per m² must be positive' });
  }

  if (params.lossOfRentPct < 0 || params.lossOfRentPct > 1) {
    errors.push({ field: 'lossOfRentPct', message: 'Loss of rent must be between 0% and 100%' });
  }

  // Percentage validations
  if (params.downPaymentPct < 0 || params.downPaymentPct > 1) {
    errors.push({ field: 'downPaymentPct', message: 'Down payment must be between 0% and 100%' });
  }

  if (params.loan1SharePct < 0 || params.loan1SharePct > 1) {
    errors.push({ field: 'loan1SharePct', message: 'Loan 1 share must be between 0% and 100%' });
  }

  if (params.effectiveRate1Pct < 0 || params.effectiveRate1Pct > 0.5) {
    errors.push({ field: 'effectiveRate1Pct', message: 'Interest rate seems unrealistic (0-50%)' });
  }

  if (params.effectiveRate2Pct < 0 || params.effectiveRate2Pct > 0.5) {
    errors.push({ field: 'effectiveRate2Pct', message: 'Interest rate seems unrealistic (0-50%)' });
  }

  if (params.repaymentRate1Pct < 0 || params.repaymentRate1Pct > 0.5) {
    errors.push({ field: 'repaymentRate1Pct', message: 'Repayment rate seems unrealistic (0-50%)' });
  }

  if (params.repaymentRate2Pct < 0 || params.repaymentRate2Pct > 0.5) {
    errors.push({ field: 'repaymentRate2Pct', message: 'Repayment rate seems unrealistic (0-50%)' });
  }

  if (params.personalTaxRate < 0 || params.personalTaxRate > 1) {
    errors.push({ field: 'personalTaxRate', message: 'Personal tax rate must be between 0% and 100%' });
  }

  if (params.buildingSharePct < 0 || params.buildingSharePct > 1) {
    errors.push({ field: 'buildingSharePct', message: 'Building share must be between 0% and 100%' });
  }

  if (params.depreciationRatePct < 0 || params.depreciationRatePct > 0.2) {
    errors.push({ field: 'depreciationRatePct', message: 'Depreciation rate seems unrealistic (0-20%)' });
  }

  // Time horizon validation
  if (params.horizonYears < 1 || params.horizonYears > 100) {
    errors.push({ field: 'horizonYears', message: 'Horizon must be between 1 and 100 years' });
  }

  if (params.rateChangeYears < 1 || params.rateChangeYears > params.horizonYears) {
    errors.push({ field: 'rateChangeYears', message: 'Rate change year must be within horizon' });
  }

  // Fees validation
  const totalFees =
    params.feeBrokerPct +
    params.feeNotaryPct +
    params.feeRegistryPct +
    params.feePurchaseTaxPct +
    params.feeOtherPct;

  if (totalFees > 0.3) {
    errors.push({ field: 'fees', message: 'Total fees seem unusually high (>30%)' });
  }

  // Logical validations
  const downPayment = params.purchasePrice * params.downPaymentPct;
  const feesAmount = params.purchasePrice * totalFees;
  const totalUpfront = downPayment + feesAmount;

  if (totalUpfront > params.purchasePrice * 0.5 && params.downPaymentPct < 0.1) {
    errors.push({
      field: 'downPaymentPct',
      message: 'Warning: High fees with low down payment may require more initial capital',
    });
  }

  return errors;
}

/**
 * Check if parameters are valid
 */
export function isValid(params: FinancingParameters): boolean {
  return validateParameters(params).length === 0;
}

/**
 * Get validation warnings (non-blocking issues)
 */
export function getWarnings(params: FinancingParameters): string[] {
  const warnings: string[] = [];

  if (params.forecastRentIncreasePct > 0.05) {
    warnings.push('Rent increase forecast >5% p.a. seems optimistic');
  }

  if (params.forecastRentIncreasePct < 0) {
    warnings.push('Negative rent growth assumed');
  }

  if (params.valueIncreasePct > 0.08) {
    warnings.push('Value increase >8% p.a. seems very optimistic');
  }

  if (params.effectiveRate1Pct < 0.01) {
    warnings.push('Interest rate <1% is very low');
  }

  if (params.lossOfRentPct > 0.1) {
    warnings.push('Vacancy loss >10% seems high');
  }

  const ltv = (params.purchasePrice * (1 - params.downPaymentPct)) / params.purchasePrice;
  if (ltv > 0.95) {
    warnings.push('Loan-to-value ratio >95% - very high leverage');
  }

  return warnings;
}

