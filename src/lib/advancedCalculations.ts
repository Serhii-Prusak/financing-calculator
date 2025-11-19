import { FinancingParameters, MonthlyCalculationResult } from '../types';
import { calculateDownPayment, calculateFeesAmount } from './calculations';

/**
 * Calculate Net Present Value from actual monthly cashflows
 * This is more accurate than the simple terminal value approach
 */
export function calculateNPVFromCashflows(
  params: FinancingParameters,
  monthly: MonthlyCalculationResult,
  years: number
): number {
  const monthsTarget = Math.min(years * 12, monthly.rows.length);
  const r = params.bankInterestPct / 12; // Monthly discount rate

  // NPV of monthly cashflows
  let npv = 0;
  for (let i = 0; i < monthsTarget; i++) {
    const cf = monthly.rows[i].finalCFAfterReturn;
    npv += cf / Math.pow(1 + r, i + 1);
  }

  // Add discounted terminal value (house value minus remaining debt)
  const houseBase = params.purchasePrice + params.additionalInvestment;
  const houseVal = houseBase * Math.pow(1 + params.valueIncreasePct, years);
  const remaining = monthly.rows[monthsTarget - 1]?.closing ?? 0;
  const terminalValue = houseVal - remaining;
  npv += terminalValue / Math.pow(1 + r, monthsTarget);

  // Subtract initial investment
  const downPayment = calculateDownPayment(params);
  const feesAmount = calculateFeesAmount(params);
  npv -= downPayment + feesAmount;

  return npv;
}

/**
 * Calculate Internal Rate of Return using Newton-Raphson method
 * IRR is the discount rate that makes NPV = 0
 */
export function calculateIRR(
  params: FinancingParameters,
  monthly: MonthlyCalculationResult,
  years: number,
  maxIterations = 100,
  tolerance = 0.0001
): number | null {
  const monthsTarget = Math.min(years * 12, monthly.rows.length);

  // Initial investment (negative cashflow)
  const downPayment = calculateDownPayment(params);
  const feesAmount = calculateFeesAmount(params);
  const initialInvestment = -(downPayment + feesAmount);

  // Terminal value
  const houseBase = params.purchasePrice + params.additionalInvestment;
  const houseVal = houseBase * Math.pow(1 + params.valueIncreasePct, years);
  const remaining = monthly.rows[monthsTarget - 1]?.closing ?? 0;

  // Build cashflow array
  const cashflows: number[] = [initialInvestment];
  for (let i = 0; i < monthsTarget; i++) {
    let cf = monthly.rows[i].finalCFAfterReturn;
    // Add terminal value at last month
    if (i === monthsTarget - 1) {
      cf += houseVal - remaining;
    }
    cashflows.push(cf);
  }

  // Newton-Raphson method to find IRR
  let rate = 0.1 / 12; // Initial guess: 10% annual = ~0.8% monthly

  for (let iter = 0; iter < maxIterations; iter++) {
    let npv = 0;
    let dnpv = 0; // Derivative of NPV

    for (let i = 0; i < cashflows.length; i++) {
      const discountFactor = Math.pow(1 + rate, i);
      npv += cashflows[i] / discountFactor;
      dnpv -= (i * cashflows[i]) / (discountFactor * (1 + rate));
    }

    if (Math.abs(npv) < tolerance) {
      // Convert monthly IRR to annual
      return Math.pow(1 + rate, 12) - 1;
    }

    if (Math.abs(dnpv) < 1e-10) {
      // Derivative too small, method won't converge
      return null;
    }

    rate = rate - npv / dnpv;

    // Keep rate in reasonable bounds
    if (rate < -0.99 || rate > 10) {
      return null;
    }
  }

  return null; // Failed to converge
}

/**
 * Calculate payback period (when cumulative cashflow becomes positive)
 */
export function calculatePaybackPeriod(
  params: FinancingParameters,
  monthly: MonthlyCalculationResult
): number | null {
  const downPayment = calculateDownPayment(params);
  const feesAmount = calculateFeesAmount(params);
  const initialInvestment = downPayment + feesAmount;

  let cumulativeCF = -initialInvestment;

  for (let i = 0; i < monthly.rows.length; i++) {
    cumulativeCF += monthly.rows[i].finalCFAfterReturn;
    if (cumulativeCF >= 0) {
      return i + 1; // Return month number (1-indexed)
    }
  }

  return null; // Not paid back within horizon
}

/**
 * Calculate debt service coverage ratio for each year
 * DSCR = Net Operating Income / Debt Service
 * DSCR > 1.25 is generally considered good
 */
export function calculateDSCR(
  monthly: MonthlyCalculationResult,
  years: number
): number[] {
  const dscrs: number[] = [];

  for (let year = 1; year <= years; year++) {
    const startMonth = (year - 1) * 12;
    const endMonth = Math.min(year * 12, monthly.rows.length);

    let annualNOI = 0; // Net Operating Income
    let annualDebtService = 0;

    for (let m = startMonth; m < endMonth; m++) {
      const row = monthly.rows[m];
      // NOI = Income - Operating Expenses (excluding debt service)
      annualNOI += row.income - (row.allocHOA + row.nonAllocHOA);
      annualDebtService += row.interest + row.principalRepayment;
    }

    const dscr = annualDebtService > 0 ? annualNOI / annualDebtService : 0;
    dscrs.push(dscr);
  }

  return dscrs;
}

/**
 * Calculate cash-on-cash return for each year
 * CoC Return = Annual Pre-Tax Cash Flow / Total Cash Invested
 */
export function calculateCashOnCashReturn(
  params: FinancingParameters,
  monthly: MonthlyCalculationResult,
  years: number
): number[] {
  const downPayment = calculateDownPayment(params);
  const feesAmount = calculateFeesAmount(params);
  const totalInvested = downPayment + feesAmount;

  const returns: number[] = [];

  for (let year = 1; year <= years; year++) {
    const startMonth = (year - 1) * 12;
    const endMonth = Math.min(year * 12, monthly.rows.length);

    let annualCashflow = 0;
    for (let m = startMonth; m < endMonth; m++) {
      annualCashflow += monthly.rows[m].finalCFAfterReturn;
    }

    const cocReturn = totalInvested > 0 ? annualCashflow / totalInvested : 0;
    returns.push(cocReturn);
  }

  return returns;
}

/**
 * Calculate equity buildup over time
 */
export function calculateEquityBuildup(
  params: FinancingParameters,
  monthly: MonthlyCalculationResult
): Array<{ month: number; equity: number; equityPct: number }> {
  const houseBase = params.purchasePrice + params.additionalInvestment;

  return monthly.rows.map((row) => {
    const years = row.month / 12;
    const currentValue = houseBase * Math.pow(1 + params.valueIncreasePct, years);
    const equity = currentValue - row.closing;
    const equityPct = currentValue > 0 ? equity / currentValue : 0;

    return {
      month: row.month,
      equity,
      equityPct,
    };
  });
}

/**
 * Round money values to avoid floating-point errors
 */
export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

