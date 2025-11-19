import React from 'react';
import { MonthlyRow } from '../types';
import { formatCurrency } from '../lib/formatters';

interface YearlyPivotProps {
  rows: MonthlyRow[];
  taxReturnPct: number;
}

interface YearlyData {
  y: number;
  carry: number;
  cashflowSum: number;
  taxSum: number;
  totalBeforeReturn: number;
  taxReturn: number;
  totalAfterReturn: number;
}

export function YearlyPivot({ rows, taxReturnPct }: YearlyPivotProps) {
  const years: YearlyData[] = [];
  let carry = 0;
  const totalYears = Math.ceil(rows.length / 12);

  for (let y = 1; y <= totalYears; y++) {
    const startIdx = (y - 1) * 12;
    const endIdx = Math.min(startIdx + 12, rows.length);
    const slice = rows.slice(startIdx, endIdx);

    const cashflowSum = slice.reduce((sum, row) => sum + row.finalCF, 0);
    const taxSum = slice.reduce((sum, row) => sum + row.tax, 0);
    const totalBeforeReturn = carry + cashflowSum;
    const taxReturn = taxSum * taxReturnPct;
    const totalAfterReturn = totalBeforeReturn + taxReturn;

    years.push({
      y,
      carry,
      cashflowSum,
      taxSum,
      totalBeforeReturn,
      taxReturn,
      totalAfterReturn,
    });

    carry = totalAfterReturn;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left">
          <th className="p-2">Year</th>
          <th className="p-2">Opening base</th>
          <th className="p-2">12-month cashflow (after tax)</th>
          <th className="p-2">12-month tax paid</th>
          <th className="p-2">Total before return</th>
          <th className="p-2">Tax return</th>
          <th className="p-2">Total after return</th>
        </tr>
      </thead>
      <tbody>
        {years.map((row, i) => (
          <tr key={`yp-${i}`} className="border-t">
            <td className="p-2">{row.y}</td>
            <td className="p-2">{formatCurrency(row.carry)}</td>
            <td className="p-2">{formatCurrency(row.cashflowSum)}</td>
            <td className="p-2">{formatCurrency(row.taxSum)}</td>
            <td className="p-2">{formatCurrency(row.totalBeforeReturn)}</td>
            <td className="p-2">{formatCurrency(row.taxReturn)}</td>
            <td className="p-2 font-medium">{formatCurrency(row.totalAfterReturn)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

