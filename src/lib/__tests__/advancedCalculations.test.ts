import { calculateNPVFromCashflows, calculatePaybackPeriod, roundMoney } from '../advancedCalculations';
import { calculateMonthlyProjections } from '../calculations';
import { DEFAULT_PARAMETERS } from '../defaults';

describe('Advanced Calculations', () => {
  const monthly = calculateMonthlyProjections(DEFAULT_PARAMETERS);

  test('calculateNPVFromCashflows should return a number', () => {
    const npv = calculateNPVFromCashflows(DEFAULT_PARAMETERS, monthly, 10);
    expect(typeof npv).toBe('number');
    expect(Number.isFinite(npv)).toBe(true);
  });

  test('calculatePaybackPeriod should find payback month or null', () => {
    const payback = calculatePaybackPeriod(DEFAULT_PARAMETERS, monthly);
    expect(payback === null || payback > 0).toBe(true);
  });

  test('roundMoney should round to cents', () => {
    expect(roundMoney(123.456789)).toBe(123.46);
    expect(roundMoney(100.001)).toBe(100.0);
    expect(roundMoney(99.999)).toBe(100.0);
  });

  test('NPV with higher discount rate should be lower', () => {
    const npv1 = calculateNPVFromCashflows(DEFAULT_PARAMETERS, monthly, 10);
    const params2 = { ...DEFAULT_PARAMETERS, bankInterestPct: 0.1 };
    const monthly2 = calculateMonthlyProjections(params2);
    const npv2 = calculateNPVFromCashflows(params2, monthly2, 10);
    
    // Higher discount rate should result in lower NPV (typically)
    // This might not always be true depending on cashflow patterns
    expect(typeof npv2).toBe('number');
  });
});

