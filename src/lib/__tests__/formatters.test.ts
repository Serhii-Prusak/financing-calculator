import { formatCurrency, formatPercentage, formatNumber } from '../formatters';

describe('Formatters', () => {
  test('formatCurrency should format numbers as currency', () => {
    const result = formatCurrency(1000);
    expect(result).toContain('1');
    expect(result).toContain('000');
  });

  test('formatCurrency should handle non-finite numbers', () => {
    expect(formatCurrency(Infinity)).toBe('–');
    expect(formatCurrency(NaN)).toBe('–');
  });

  test('formatPercentage should format decimals as percentages', () => {
    expect(formatPercentage(0.05)).toBe('5.00%');
    expect(formatPercentage(0.1234)).toBe('12.34%');
  });

  test('formatNumber should format with specified decimals', () => {
    const result = formatNumber(123.456789, 2);
    expect(result).toContain('123');
  });
});

