import {
  FinancingParameters,
  MonthlyRow,
  MonthlyCalculationResult,
  HorizonStats,
  CashflowColor,
} from '../types';

/**
 * Calculate total acquisition fees as a percentage of purchase price
 */
export function calculateFeesPctTotal(params: FinancingParameters): number {
  return (
    params.feeBrokerPct +
    params.feeNotaryPct +
    params.feeRegistryPct +
    params.feePurchaseTaxPct +
    params.feeOtherPct
  );
}

/**
 * Calculate total acquisition fees amount
 */
export function calculateFeesAmount(params: FinancingParameters): number {
  return params.purchasePrice * calculateFeesPctTotal(params);
}

/**
 * Calculate down payment amount
 */
export function calculateDownPayment(params: FinancingParameters): number {
  return params.purchasePrice * params.downPaymentPct;
}

/**
 * Calculate total loan principal
 */
export function calculateLoanPrincipal(params: FinancingParameters): number {
  const downPayment = calculateDownPayment(params);
  return Math.max(
    0,
    params.purchasePrice - downPayment + params.additionalInvestment
  );
}

/**
 * Calculate loan 1 principal
 */
export function calculateLoan1Principal(params: FinancingParameters): number {
  const loanPrincipal = calculateLoanPrincipal(params);
  return loanPrincipal * params.loan1SharePct;
}

/**
 * Calculate loan 2 principal
 */
export function calculateLoan2Principal(params: FinancingParameters): number {
  const loanPrincipal = calculateLoanPrincipal(params);
  const loan1Principal = calculateLoan1Principal(params);
  return Math.max(0, loanPrincipal - loan1Principal);
}

/**
 * Calculate annual depreciation (AfA - Absetzung für Abnutzung)
 */
export function calculateAfaAnnual(params: FinancingParameters): number {
  const base =
    params.purchasePrice +
    params.additionalInvestment +
    calculateFeesAmount(params);
  return base * params.buildingSharePct * params.depreciationRatePct;
}

/**
 * Calculate gross monthly rent in year 1
 */
export function calculateGrossMonthlyRentY1(params: FinancingParameters): number {
  return params.areaM2 * params.coldRentPerM2;
}

/**
 * Calculate monthly growth rate from annual percentage
 */
export function calculateMonthlyGrowthRate(annualRate: number): number {
  return Math.pow(1 + annualRate, 1 / 12) - 1;
}

/**
 * Calculate annual maintenance costs in year 1
 */
export function calculateMaintenanceAnnualY1(params: FinancingParameters): number {
  return params.maintenanceReservesPerM2PA * params.areaM2;
}

/**
 * Calculate initial annuity payment for loan 1
 */
export function calculateAnnuity1AnnualStart(params: FinancingParameters): number {
  const loan1Principal = calculateLoan1Principal(params);
  return loan1Principal * (params.effectiveRate1Pct + params.repaymentRate1Pct);
}

/**
 * Calculate initial annuity payment for loan 2
 */
export function calculateAnnuity2AnnualStart(params: FinancingParameters): number {
  const loan2Principal = calculateLoan2Principal(params);
  return loan2Principal * (params.effectiveRate2Pct + params.repaymentRate2Pct);
}

/**
 * Calculate initial total monthly annuity payment
 */
export function calculateAnnuityMonthlyStartTotal(params: FinancingParameters): number {
  const annuity1 = calculateAnnuity1AnnualStart(params);
  const annuity2 = calculateAnnuity2AnnualStart(params);
  return (annuity1 + annuity2) / 12;
}

/**
 * Calculate initial monthly principal target
 */
export function calculateInitialMonthlyPrincipalTarget(
  params: FinancingParameters
): number {
  const loan1Principal = calculateLoan1Principal(params);
  const loan2Principal = calculateLoan2Principal(params);
  const annual =
    loan1Principal * params.repaymentRate1Pct +
    loan2Principal * params.repaymentRate2Pct;
  return annual / 12;
}

/**
 * Determine cashflow color based on threshold
 */
export function determineCashflowColor(
  finalCF: number,
  threshold: number
): CashflowColor {
  if (finalCF > -threshold / 4) return 'green';
  if (finalCF > -threshold / 2) return 'yellow';
  return 'red';
}

/**
 * Calculate monthly cashflow projections
 */
export function calculateMonthlyProjections(
  params: FinancingParameters
): MonthlyCalculationResult {
  const months = params.horizonYears * 12;
  const rows: MonthlyRow[] = [];

  const loan1Principal = calculateLoan1Principal(params);
  const loan2Principal = calculateLoan2Principal(params);
  const afaAnnual = calculateAfaAnnual(params);
  const grossMonthlyRentY1 = calculateGrossMonthlyRentY1(params);
  const monthlyGrowthRent = calculateMonthlyGrowthRate(params.forecastRentIncreasePct);
  const monthlyGrowthCost = calculateMonthlyGrowthRate(params.forecastCostIncreasePct);
  const maintenanceAnnualY1 = calculateMaintenanceAnnualY1(params);
  const annuity1AnnualStart = calculateAnnuity1AnnualStart(params);
  const annuity2AnnualStart = calculateAnnuity2AnnualStart(params);
  const initialMonthlyPrincipalTarget = calculateInitialMonthlyPrincipalTarget(params);

  let bal1 = loan1Principal;
  let bal2 = loan2Principal;
  let totalInterest = 0;
  let paidOffAtMonth: number | null = null;

  let coldRent = grossMonthlyRentY1;
  let allocHOA =
    params.hoaAllocatedMonthly +
    params.propertyTaxAnnual / 12 +
    params.otherAllocatedMonthly;
  let nonAllocHOA = params.hoaNonAllocatedMonthly + params.otherNonAllocatedMonthly;
  let maintenanceMonthly = maintenanceAnnualY1 / 12;

  const refixMonth = params.rateChangeYears * 12 + 1;
  let annuity1MonthlyCurrent = annuity1AnnualStart / 12;
  let annuity2MonthlyCurrent = annuity2AnnualStart / 12;
  let taxPaidThisYear = 0;

  for (let m = 1; m <= months; m++) {
    // Apply growth rates
    if (m > 1) {
      coldRent *= 1 + monthlyGrowthRent;
      allocHOA *= 1 + monthlyGrowthCost;
      nonAllocHOA *= 1 + monthlyGrowthCost;
      maintenanceMonthly *= 1 + monthlyGrowthCost;
    }

    const opening1 = bal1;
    const opening2 = bal2;
    const openingTotal = opening1 + opening2;

    // Apply rate change at refix month
    if (m === refixMonth) {
      annuity1MonthlyCurrent =
        opening1 > 0
          ? ((params.newEffectiveRatePct + params.newRepaymentRatePct) * opening1) / 12
          : 0;
      annuity2MonthlyCurrent =
        opening2 > 0
          ? ((params.newEffectiveRatePct + params.newRepaymentRatePct) * opening2) / 12
          : 0;
    }

    const warmRentGross = coldRent + allocHOA;
    const warmRentEffective = warmRentGross * (1 - params.lossOfRentPct);

    // Calculate interest
    const effRate1 =
      m >= refixMonth ? params.newEffectiveRatePct : params.effectiveRate1Pct;
    const effRate2 =
      m >= refixMonth ? params.newEffectiveRatePct : params.effectiveRate2Pct;

    const interest1 = opening1 > 0 ? opening1 * (effRate1 / 12) : 0;
    const interest2 = opening2 > 0 ? opening2 * (effRate2 / 12) : 0;
    const interest = interest1 + interest2;

    // Calculate principal repayment
    const principalRepayment1 =
      opening1 > 0
        ? Math.max(0, Math.min(annuity1MonthlyCurrent - interest1, opening1))
        : 0;
    const principalRepayment2 =
      opening2 > 0
        ? Math.max(0, Math.min(annuity2MonthlyCurrent - interest2, opening2))
        : 0;
    const principalRepayment = principalRepayment1 + principalRepayment2;

    const annuityPayment = interest + principalRepayment;

    // Calculate extra repayments
    let extraRepayment1 = 0;
    let extraRepayment2 = 0;
    let closing1 = opening1;
    let closing2 = opening2;

    if (opening1 > 0) {
      closing1 = Math.max(0, opening1 - principalRepayment1);
      if (params.extraPrincipal1Annual > 0 && m % 12 === 0 && closing1 > 0) {
        const extra = Math.min(params.extraPrincipal1Annual, closing1);
        extraRepayment1 = extra;
        closing1 -= extra;
      }
    }

    if (opening2 > 0) {
      closing2 = Math.max(0, opening2 - principalRepayment2);
      if (params.extraPrincipal2Annual > 0 && m % 12 === 0 && closing2 > 0) {
        const extra = Math.min(params.extraPrincipal2Annual, closing2);
        extraRepayment2 = extra;
        closing2 -= extra;
      }
    }

    const extraRepayment = extraRepayment1 + extraRepayment2;
    const closing = closing1 + closing2;

    // Calculate taxes
    const totalOperationCosts = allocHOA + nonAllocHOA + maintenanceMonthly;
    const taxableIncome =
      warmRentEffective - (allocHOA + nonAllocHOA) - interest - afaAnnual / 12;
    const tax = Math.max(0, taxableIncome) * params.personalTaxRate;
    taxPaidThisYear += tax;

    // Calculate cashflows
    const operativeCF =
      warmRentEffective - totalOperationCosts - interest - principalRepayment;
    const finalCF = operativeCF - tax;

    let taxRefund = 0;
    if (m % 12 === 0) {
      taxRefund = taxPaidThisYear * params.taxReturnPct;
      taxPaidThisYear = 0;
    }

    const finalCFAfterReturn = finalCF + taxRefund;
    const color = determineCashflowColor(
      finalCFAfterReturn,
      initialMonthlyPrincipalTarget
    );

    totalInterest += interest;

    rows.push({
      month: m,
      opening: openingTotal,
      opening1,
      opening2,
      interest,
      annuityPayment,
      principalRepayment,
      principalRepayment1,
      principalRepayment2,
      extraRepayment,
      closing,
      closing1,
      closing2,
      coldRent,
      allocHOA,
      nonAllocHOA: nonAllocHOA + maintenanceMonthly,
      warmRent: warmRentEffective,
      warmRentGross,
      income: warmRentEffective,
      expenses: totalOperationCosts + interest + principalRepayment,
      taxableIncome,
      tax,
      taxRefund,
      operativeCF,
      finalCF,
      finalCFAfterReturn,
      color,
    });

    bal1 = closing1;
    bal2 = closing2;

    // Check if fully paid off
    if (bal1 <= 0 && bal2 <= 0 && paidOffAtMonth === null) {
      paidOffAtMonth = m;
    }
  }

  const annuityMonthlyTotalCurrent = annuity1MonthlyCurrent + annuity2MonthlyCurrent;

  return {
    rows,
    totalInterest,
    annuityMonthly: annuityMonthlyTotalCurrent,
    paidOffAtMonth,
  };
}

/**
 * Calculate horizon statistics for a given number of years
 */
export function calculateHorizonStats(
  params: FinancingParameters,
  monthly: MonthlyCalculationResult,
  years: number
): HorizonStats {
  const monthsTarget = Math.min(years * 12, monthly.rows.length);
  const cumCF = monthly.rows
    .slice(0, monthsTarget)
    .reduce((sum, row) => sum + row.finalCFAfterReturn, 0);

  const loanPrincipal = calculateLoanPrincipal(params);
  const remaining = monthly.rows[monthsTarget - 1]?.closing ?? loanPrincipal;

  const houseBase = params.purchasePrice + params.additionalInvestment;
  const houseVal = houseBase * Math.pow(1 + params.valueIncreasePct, years);

  const extraSum = monthly.rows
    .slice(0, monthsTarget)
    .reduce((sum, row) => sum + row.extraRepayment, 0);

  const combined = cumCF + houseVal - remaining;

  const downPayment = calculateDownPayment(params);
  const feesAmount = calculateFeesAmount(params);
  const upfrontCashNeeded = downPayment + feesAmount;

  const net = combined - upfrontCashNeeded - extraSum;
  const pv = net / Math.pow(1 + params.bankInterestPct, years);

  const r = params.bankInterestPct / 12;
  const pvMonthly =
    net > 0 && r > 0 && monthsTarget > 0
      ? (net * r) / (Math.pow(1 + r, monthsTarget) - 1)
      : 0;

  return {
    monthsTarget,
    cumCF,
    remaining,
    houseVal,
    combined,
    net,
    pv,
    pvMonthly,
  };
}

/**
 * Calculate year ticks for charts
 */
export function calculateYearTicks(horizonYears: number): number[] {
  const ticks: number[] = [];
  const maxM = horizonYears * 12 + 12;
  for (let m = 12; m <= maxM; m += 12) {
    ticks.push(m);
  }
  return ticks;
}

