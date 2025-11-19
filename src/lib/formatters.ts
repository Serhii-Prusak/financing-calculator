/**
 * Utility functions for formatting numbers and values
 */

/**
 * Format a number as currency or plain number
 * @param n - Number to format
 * @param currency - Whether to format as currency (default: true)
 * @returns Formatted string
 */
export function formatCurrency(n: number, currency = true): string {
  if (!Number.isFinite(n)) return '–';
  
  return currency
    ? n.toLocaleString(undefined, {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      })
    : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/**
 * Format a decimal as a percentage
 * @param n - Decimal value (e.g., 0.05 for 5%)
 * @returns Formatted percentage string
 */
export function formatPercentage(n: number): string {
  return `${(n * 100).toFixed(2)}%`;
}

/**
 * Format a number with specific decimal places
 * @param n - Number to format
 * @param decimals - Number of decimal places
 * @returns Formatted string
 */
export function formatNumber(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '–';
  return n.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

