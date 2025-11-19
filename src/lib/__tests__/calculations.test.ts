import { DEFAULT_PARAMETERS } from '../defaults';
import {
  calculateDownPayment,
  calculateLoanPrincipal,
  calculateAfaAnnual,
  calculateMonthlyGrowthRate,
} from '../calculations';

describe('Financial Calculations', () => {
  test('calculateDownPayment should return correct value', () => {
    const downPayment = calculateDownPayment(DEFAULT_PARAMETERS);
    expect(downPayment).toBe(DEFAULT_PARAMETERS.purchasePrice * DEFAULT_PARAMETERS.downPaymentPct);
  });

  test('calculateLoanPrincipal should return correct value', () => {
    const loanPrincipal = calculateLoanPrincipal(DEFAULT_PARAMETERS);
    const expected =
      DEFAULT_PARAMETERS.purchasePrice -
      calculateDownPayment(DEFAULT_PARAMETERS) +
      DEFAULT_PARAMETERS.additionalInvestment;
    expect(loanPrincipal).toBe(expected);
  });

  test('calculateMonthlyGrowthRate should convert annual to monthly rate', () => {
    const annualRate = 0.02;
    const monthlyRate = calculateMonthlyGrowthRate(annualRate);
    // (1 + 0.02)^(1/12) - 1 ≈ 0.001651...
    expect(monthlyRate).toBeCloseTo(0.001651, 5);
  });

  test('calculateAfaAnnual should return depreciation amount', () => {
    const afa = calculateAfaAnnual(DEFAULT_PARAMETERS);
    expect(afa).toBeGreaterThan(0);
  });
});

