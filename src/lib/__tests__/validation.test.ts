import { validateParameters, isValid, getWarnings } from '../validation';
import { DEFAULT_PARAMETERS } from '../defaults';

describe('Parameter Validation', () => {
  test('should pass validation with default parameters', () => {
    const errors = validateParameters(DEFAULT_PARAMETERS);
    expect(errors).toHaveLength(0);
    expect(isValid(DEFAULT_PARAMETERS)).toBe(true);
  });

  test('should detect negative purchase price', () => {
    const params = { ...DEFAULT_PARAMETERS, purchasePrice: -100 };
    const errors = validateParameters(params);
    expect(errors.some((e) => e.field === 'purchasePrice')).toBe(true);
  });

  test('should detect invalid down payment percentage', () => {
    const params = { ...DEFAULT_PARAMETERS, downPaymentPct: 1.5 };
    const errors = validateParameters(params);
    expect(errors.some((e) => e.field === 'downPaymentPct')).toBe(true);
  });

  test('should detect rate change year beyond horizon', () => {
    const params = { ...DEFAULT_PARAMETERS, rateChangeYears: 50, horizonYears: 20 };
    const errors = validateParameters(params);
    expect(errors.some((e) => e.field === 'rateChangeYears')).toBe(true);
  });

  test('should warn about optimistic rent increase', () => {
    const params = { ...DEFAULT_PARAMETERS, forecastRentIncreasePct: 0.1 };
    const warnings = getWarnings(params);
    expect(warnings.length).toBeGreaterThan(0);
  });
});

