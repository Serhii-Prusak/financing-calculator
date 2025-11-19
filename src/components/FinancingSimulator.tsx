import React, { useState, useMemo } from 'react';
import { Info } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  BarChart,
  Legend,
  ReferenceLine,
} from 'recharts';

import { FinancingParameters } from '../types';
import { DEFAULT_PARAMETERS } from '../lib/defaults';
import {
  calculateMonthlyProjections,
  calculateHorizonStats,
  calculateYearTicks,
  calculateDownPayment,
  calculateFeesAmount,
  calculateFeesPctTotal,
  calculateLoanPrincipal,
  calculateLoan1Principal,
  calculateLoan2Principal,
  calculateAfaAnnual,
  calculateGrossMonthlyRentY1,
  calculateAnnuityMonthlyStartTotal,
} from '../lib/calculations';
import { formatCurrency, formatPercentage } from '../lib/formatters';
import {
  calculateNPVFromCashflows,
  calculateIRR,
  calculatePaybackPeriod,
} from '../lib/advancedCalculations';

import { Card, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/Tabs';
import { ConfigCard } from './ConfigCard';
import { SliderRow } from './SliderRow';
import { KPI } from './KPI';
import { YearlyPivot } from './YearlyPivot';
import { ValidationWarnings } from './ValidationWarnings';

export function FinancingSimulator() {
  const [params, setParams] = useState<FinancingParameters>(DEFAULT_PARAMETERS);

  // Update parameter helper
  const updateParam = <K extends keyof FinancingParameters>(
    key: K,
    value: FinancingParameters[K]
  ) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  // Calculate derived values
  const feesPctTotal = useMemo(() => calculateFeesPctTotal(params), [params]);
  const feesAmount = useMemo(() => calculateFeesAmount(params), [params]);
  const downPayment = useMemo(() => calculateDownPayment(params), [params]);
  const loanPrincipal = useMemo(() => calculateLoanPrincipal(params), [params]);
  const loan1Principal = useMemo(() => calculateLoan1Principal(params), [params]);
  const loan2Principal = useMemo(() => calculateLoan2Principal(params), [params]);
  const afaAnnual = useMemo(() => calculateAfaAnnual(params), [params]);
  const grossMonthlyRentY1 = useMemo(() => calculateGrossMonthlyRentY1(params), [params]);
  const annuityMonthlyStartTotal = useMemo(
    () => calculateAnnuityMonthlyStartTotal(params),
    [params]
  );

  // Calculate monthly projections
  const monthly = useMemo(() => calculateMonthlyProjections(params), [params]);

  // Year ticks for charts
  const yearTicks = useMemo(() => calculateYearTicks(params.horizonYears), [params.horizonYears]);

  // Summary metrics
  const payoffMonths = monthly.paidOffAtMonth ?? params.horizonYears * 12;
  const payoffYears = payoffMonths / 12;
  const totalInterestPaid = monthly.totalInterest;
  const upfrontCashNeeded = downPayment + feesAmount;
  const pricePerM2 = params.purchasePrice / Math.max(1, params.areaM2);
  const warmRentStart =
    grossMonthlyRentY1 +
    (params.hoaAllocatedMonthly + params.propertyTaxAnnual / 12 + params.otherAllocatedMonthly);

  const houseBase = params.purchasePrice + params.additionalInvestment;
  const houseValueAtHorizon =
    houseBase * Math.pow(1 + params.valueIncreasePct, params.horizonYears);

  // Horizon statistics
  const statsHorizon = useMemo(
    () => calculateHorizonStats(params, monthly, params.horizonYears),
    [params, monthly]
  );
  const stats10y = useMemo(() => calculateHorizonStats(params, monthly, 10), [params, monthly]);

  // Advanced metrics
  const npvFromCashflows = useMemo(
    () => calculateNPVFromCashflows(params, monthly, params.horizonYears),
    [params, monthly]
  );
  const npvFromCashflows10y = useMemo(
    () => calculateNPVFromCashflows(params, monthly, 10),
    [params, monthly]
  );
  const irr = useMemo(
    () => calculateIRR(params, monthly, params.horizonYears),
    [params, monthly]
  );
  const paybackPeriod = useMemo(
    () => calculatePaybackPeriod(params, monthly),
    [params, monthly]
  );

  // Reset all parameters
  const onResetAll = () => {
    setParams(DEFAULT_PARAMETERS);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">Real‑Estate Financing & Cashflow Simulator</h1>
        <span className="text-sm text-gray-500 flex items-center gap-1">
          <Info className="h-4 w-4" /> Full inputs, results, taxes and amortization
        </span>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={onResetAll}>
            Reset to defaults
          </Button>
        </div>
      </div>

      <ValidationWarnings params={params} />

      <Tabs defaultValue="inputs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="inputs">Inputs</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="taxes">Taxes</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="inputs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Acquisition & Unit */}
            <ConfigCard title="Acquisition & Unit">
              <SliderRow
                label="Purchase price"
                min={50_000}
                max={2_000_000}
                step={1_000}
                value={params.purchasePrice}
                setValue={(v) => updateParam('purchasePrice', v)}
                suffix={formatCurrency(params.purchasePrice)}
              />
              <SliderRow
                label="Down payment (% of purchase price)"
                min={0}
                max={0.5}
                step={0.005}
                value={params.downPaymentPct}
                setValue={(v) => updateParam('downPaymentPct', v)}
                suffix={formatPercentage(params.downPaymentPct)}
              />
              <SliderRow
                label="Area (m²)"
                min={10}
                max={250}
                step={1}
                value={params.areaM2}
                setValue={(v) => updateParam('areaM2', v)}
                suffix={`${params.areaM2} m²`}
              />
              <SliderRow
                label="Additional investment (financed)"
                min={0}
                max={200_000}
                step={500}
                value={params.additionalInvestment}
                setValue={(v) => updateParam('additionalInvestment', v)}
                suffix={formatCurrency(params.additionalInvestment)}
              />
            </ConfigCard>

            {/* Rent & Forecasts */}
            <ConfigCard title="Rent & Forecasts">
              <SliderRow
                label="Cold rent per m²"
                min={5}
                max={40}
                step={0.25}
                value={params.coldRentPerM2}
                setValue={(v) => updateParam('coldRentPerM2', v)}
                suffix={`${params.coldRentPerM2.toFixed(2)} €`}
              />
              <SliderRow
                label="Loss of rent (vacancy)"
                min={0}
                max={0.2}
                step={0.001}
                value={params.lossOfRentPct}
                setValue={(v) => updateParam('lossOfRentPct', v)}
                suffix={formatPercentage(params.lossOfRentPct)}
              />
              <SliderRow
                label="Rent increase p.a."
                min={-0.05}
                max={0.08}
                step={0.001}
                value={params.forecastRentIncreasePct}
                setValue={(v) => updateParam('forecastRentIncreasePct', v)}
                suffix={formatPercentage(params.forecastRentIncreasePct)}
              />
              <SliderRow
                label="Cost increase p.a."
                min={-0.05}
                max={0.08}
                step={0.001}
                value={params.forecastCostIncreasePct}
                setValue={(v) => updateParam('forecastCostIncreasePct', v)}
                suffix={formatPercentage(params.forecastCostIncreasePct)}
              />
              <SliderRow
                label="Value increase p.a."
                min={-0.05}
                max={0.1}
                step={0.001}
                value={params.valueIncreasePct}
                setValue={(v) => updateParam('valueIncreasePct', v)}
                suffix={formatPercentage(params.valueIncreasePct)}
              />
              <SliderRow
                label="Maintenance reserve €/m² p.a."
                min={0}
                max={50}
                step={1}
                value={params.maintenanceReservesPerM2PA}
                setValue={(v) => updateParam('maintenanceReservesPerM2PA', v)}
                suffix={`${params.maintenanceReservesPerM2PA.toFixed(0)} €/m²`}
              />
            </ConfigCard>

            {/* Ongoing Costs */}
            <ConfigCard title="Ongoing Costs">
              <SliderRow
                label="HOA (allocated) / mo"
                min={0}
                max={500}
                step={5}
                value={params.hoaAllocatedMonthly}
                setValue={(v) => updateParam('hoaAllocatedMonthly', v)}
                suffix={formatCurrency(params.hoaAllocatedMonthly)}
              />
              <SliderRow
                label="HOA (non-allocated) / mo"
                min={0}
                max={500}
                step={5}
                value={params.hoaNonAllocatedMonthly}
                setValue={(v) => updateParam('hoaNonAllocatedMonthly', v)}
                suffix={formatCurrency(params.hoaNonAllocatedMonthly)}
              />
              <SliderRow
                label="Property tax / yr"
                min={0}
                max={3_000}
                step={10}
                value={params.propertyTaxAnnual}
                setValue={(v) => updateParam('propertyTaxAnnual', v)}
                suffix={formatCurrency(params.propertyTaxAnnual)}
              />
              <SliderRow
                label="Other allocated / mo"
                min={0}
                max={2_000}
                step={5}
                value={params.otherAllocatedMonthly}
                setValue={(v) => updateParam('otherAllocatedMonthly', v)}
                suffix={formatCurrency(params.otherAllocatedMonthly)}
              />
              <div className="text-xs text-gray-500 -mt-2">
                Examples: electricity, internet, heating add-ons, waste, water, chimney sweep, building insurance.
              </div>
              <SliderRow
                label="Other non-allocated / mo"
                min={0}
                max={2_000}
                step={5}
                value={params.otherNonAllocatedMonthly}
                setValue={(v) => updateParam('otherNonAllocatedMonthly', v)}
                suffix={formatCurrency(params.otherNonAllocatedMonthly)}
              />
            </ConfigCard>

            {/* Financing source 1 */}
            <ConfigCard title="Financing source 1">
              <SliderRow
                label="Share of financing"
                min={0}
                max={1}
                step={0.01}
                value={params.loan1SharePct}
                setValue={(v) => updateParam('loan1SharePct', v)}
                suffix={formatPercentage(params.loan1SharePct)}
              />
              <SliderRow
                label="Interest p.a."
                min={0}
                max={0.1}
                step={0.0005}
                value={params.effectiveRate1Pct}
                setValue={(v) => updateParam('effectiveRate1Pct', v)}
                suffix={formatPercentage(params.effectiveRate1Pct)}
              />
              <SliderRow
                label="Repay p.a."
                min={0}
                max={0.08}
                step={0.0005}
                value={params.repaymentRate1Pct}
                setValue={(v) => updateParam('repaymentRate1Pct', v)}
                suffix={formatPercentage(params.repaymentRate1Pct)}
              />
              <SliderRow
                label="Extra / yr"
                min={0}
                max={200_000}
                step={500}
                value={params.extraPrincipal1Annual}
                setValue={(v) => updateParam('extraPrincipal1Annual', v)}
                suffix={formatCurrency(params.extraPrincipal1Annual)}
              />
            </ConfigCard>

            {/* Financing source 2 */}
            <ConfigCard title="Financing source 2">
              <div className="text-xs text-gray-500">
                Principal is remaining share of total loan.
              </div>
              <SliderRow
                label="Interest p.a."
                min={0}
                max={0.1}
                step={0.0005}
                value={params.effectiveRate2Pct}
                setValue={(v) => updateParam('effectiveRate2Pct', v)}
                suffix={formatPercentage(params.effectiveRate2Pct)}
              />
              <SliderRow
                label="Repay p.a."
                min={0}
                max={0.08}
                step={0.0005}
                value={params.repaymentRate2Pct}
                setValue={(v) => updateParam('repaymentRate2Pct', v)}
                suffix={formatPercentage(params.repaymentRate2Pct)}
              />
              <SliderRow
                label="Extra / yr"
                min={0}
                max={200_000}
                step={500}
                value={params.extraPrincipal2Annual}
                setValue={(v) => updateParam('extraPrincipal2Annual', v)}
                suffix={formatCurrency(params.extraPrincipal2Annual)}
              />
            </ConfigCard>

            {/* Taxes & Horizon */}
            <ConfigCard title="Taxes & Horizon">
              <SliderRow
                label="Personal tax rate"
                min={0}
                max={0.6}
                step={0.005}
                value={params.personalTaxRate}
                setValue={(v) => updateParam('personalTaxRate', v)}
                suffix={formatPercentage(params.personalTaxRate)}
              />
              <SliderRow
                label="Tax return on taxes (year-end)"
                min={0}
                max={0.5}
                step={0.005}
                value={params.taxReturnPct}
                setValue={(v) => updateParam('taxReturnPct', v)}
                suffix={formatPercentage(params.taxReturnPct)}
              />
              <SliderRow
                label="Horizon (years)"
                min={1}
                max={50}
                step={1}
                value={params.horizonYears}
                setValue={(v) => updateParam('horizonYears', v)}
                suffix={`${params.horizonYears}`}
              />
            </ConfigCard>

            {/* Rate Change */}
            <ConfigCard title="Rate Change (Refix)">
              <SliderRow
                label="Rate changes after (years)"
                min={1}
                max={40}
                step={1}
                value={params.rateChangeYears}
                setValue={(v) => updateParam('rateChangeYears', v)}
                suffix={`${params.rateChangeYears} yrs`}
              />
              <SliderRow
                label="New interest p.a."
                min={0}
                max={0.2}
                step={0.0005}
                value={params.newEffectiveRatePct}
                setValue={(v) => updateParam('newEffectiveRatePct', v)}
                suffix={formatPercentage(params.newEffectiveRatePct)}
              />
              <SliderRow
                label="New repay p.a."
                min={0}
                max={0.1}
                step={0.0005}
                value={params.newRepaymentRatePct}
                setValue={(v) => updateParam('newRepaymentRatePct', v)}
                suffix={formatPercentage(params.newRepaymentRatePct)}
              />
            </ConfigCard>

            {/* Valuation & Discount */}
            <ConfigCard title="Valuation & Discount">
              <SliderRow
                label="Bank interest for PV (p.a.)"
                min={0}
                max={0.15}
                step={0.0005}
                value={params.bankInterestPct}
                setValue={(v) => updateParam('bankInterestPct', v)}
                suffix={formatPercentage(params.bankInterestPct)}
              />
            </ConfigCard>

            {/* Acquisition Fees */}
            <ConfigCard title="Acquisition Fees (upfront, not financed)">
              <SliderRow
                label="Broker (Makler)"
                min={0}
                max={0.08}
                step={0.0005}
                value={params.feeBrokerPct}
                setValue={(v) => updateParam('feeBrokerPct', v)}
                suffix={formatPercentage(params.feeBrokerPct)}
              />
              <SliderRow
                label="Notary (Notar)"
                min={0}
                max={0.03}
                step={0.0005}
                value={params.feeNotaryPct}
                setValue={(v) => updateParam('feeNotaryPct', v)}
                suffix={formatPercentage(params.feeNotaryPct)}
              />
              <SliderRow
                label="Registry"
                min={0}
                max={0.02}
                step={0.0005}
                value={params.feeRegistryPct}
                setValue={(v) => updateParam('feeRegistryPct', v)}
                suffix={formatPercentage(params.feeRegistryPct)}
              />
              <SliderRow
                label="Purchase tax (GrESt)"
                min={0}
                max={0.1}
                step={0.0005}
                value={params.feePurchaseTaxPct}
                setValue={(v) => updateParam('feePurchaseTaxPct', v)}
                suffix={formatPercentage(params.feePurchaseTaxPct)}
              />
              <SliderRow
                label="Other"
                min={0}
                max={0.05}
                step={0.0005}
                value={params.feeOtherPct}
                setValue={(v) => updateParam('feeOtherPct', v)}
                suffix={formatPercentage(params.feeOtherPct)}
              />
              <div className="text-sm text-gray-500">
                Total: <strong>{formatPercentage(feesPctTotal)}</strong> ={' '}
                {formatCurrency(feesAmount)}
              </div>
              <div className="text-xs text-gray-500">
                Computed AFA (annual): <strong>{formatCurrency(afaAnnual)}</strong>
              </div>
            </ConfigCard>

            {/* AFA Parameters */}
            <ConfigCard title="AFA Parameters">
              <SliderRow
                label="Building share of price"
                min={0}
                max={1}
                step={0.005}
                value={params.buildingSharePct}
                setValue={(v) => updateParam('buildingSharePct', v)}
                suffix={formatPercentage(params.buildingSharePct)}
              />
              <SliderRow
                label="Depreciation rate (p.a.)"
                min={0}
                max={0.1}
                step={0.0005}
                value={params.depreciationRatePct}
                setValue={(v) => updateParam('depreciationRatePct', v)}
                suffix={formatPercentage(params.depreciationRatePct)}
              />
            </ConfigCard>
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="col-span-1 lg:col-span-2">
              <CardContent className="p-4">
                <h2 className="font-semibold mb-2">Income vs Expenses</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthly.rows}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(v) => formatCurrency(v)} />
                      <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                      <Legend />
                      <Bar dataKey="income" name="Income" fill="#2563eb" />
                      <Bar dataKey="expenses" name="Expenses" fill="#f97316" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 space-y-2">
                <h2 className="font-semibold">Key Figures</h2>
                <KPI label="Price per m²" value={formatCurrency(pricePerM2)} />
                <KPI
                  label="Cold rent (start)"
                  value={formatCurrency(monthly.rows[0]?.coldRent ?? 0)}
                />
                <KPI
                  label="Allocated costs (start)"
                  value={formatCurrency(monthly.rows[0]?.allocHOA ?? 0)}
                />
                <KPI
                  label="Non-allocated (start)"
                  value={formatCurrency(monthly.rows[0]?.nonAllocHOA ?? 0)}
                />
                <KPI label="Warm rent (start)" value={formatCurrency(warmRentStart)} />
                <div className="h-px bg-gray-300 my-2" />
                <KPI
                  label="Monthly annuity (start, total)"
                  value={formatCurrency(annuityMonthlyStartTotal)}
                />
                <KPI
                  label="Monthly annuity (current, total)"
                  value={formatCurrency(monthly.annuityMonthly)}
                />
                <KPI
                  label="Payoff time"
                  value={`${payoffMonths} months (${payoffYears.toFixed(1)} yrs)`}
                />
                <KPI
                  label="Total interest (to payoff/horizon)"
                  value={formatCurrency(totalInterestPaid)}
                />
                <div className="h-px bg-gray-300 my-2" />
                <KPI
                  label="Upfront fees (not financed)"
                  value={`${formatPercentage(feesPctTotal)} = ${formatCurrency(feesAmount)}`}
                />
                <KPI label="Down payment" value={formatCurrency(downPayment)} />
                <KPI label="Upfront cash needed" value={formatCurrency(upfrontCashNeeded)} />
                <div className="h-px bg-gray-300 my-2" />
                <KPI
                  label="Cumulative cashflow to horizon"
                  value={formatCurrency(statsHorizon.cumCF)}
                />
                <KPI
                  label="House value at horizon"
                  value={formatCurrency(statsHorizon.houseVal)}
                />
                <KPI
                  label="Remaining debt at horizon"
                  value={formatCurrency(statsHorizon.remaining)}
                />
                <KPI
                  label="Combined future value (horizon)"
                  value={formatCurrency(statsHorizon.combined)}
                />
                <KPI label="Net ROI (horizon)" value={formatCurrency(statsHorizon.net)} />
                <KPI
                  label="Present value needed (bank rate, horizon)"
                  value={formatCurrency(statsHorizon.pv)}
                />
                <KPI
                  label="Monthly deposit needed (bank rate, horizon)"
                  value={formatCurrency(statsHorizon.pvMonthly)}
                />
                <div className="h-px bg-gray-300 my-2" />
                <KPI label="Net ROI (10 years)" value={formatCurrency(stats10y.net)} />
                <KPI
                  label="Present value needed (bank rate, 10y)"
                  value={formatCurrency(stats10y.pv)}
                />
                <KPI
                  label="Monthly deposit needed (bank rate, 10y)"
                  value={formatCurrency(stats10y.pvMonthly)}
                />
                <div className="h-px bg-gray-300 my-2" />
                <h3 className="font-semibold text-sm">Advanced Metrics</h3>
                <KPI
                  label="NPV from cashflows (horizon)"
                  value={formatCurrency(npvFromCashflows)}
                />
                <KPI
                  label="NPV from cashflows (10y)"
                  value={formatCurrency(npvFromCashflows10y)}
                />
                <KPI
                  label="IRR (Internal Rate of Return)"
                  value={irr !== null ? formatPercentage(irr) : 'N/A'}
                />
                <KPI
                  label="Payback period"
                  value={
                    paybackPeriod !== null
                      ? `${paybackPeriod} months (${(paybackPeriod / 12).toFixed(1)} yrs)`
                      : 'Beyond horizon'
                  }
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold mb-2">Cashflow (after tax)</h2>
              <div className="h-[28rem]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly.rows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      ticks={yearTicks}
                      tickFormatter={(v) => `Year ${Math.round(Number(v) / 12)}`}
                    />
                    <YAxis domain={['dataMin', 'dataMax']} tickFormatter={(v) => formatCurrency(v)} />
                    <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                    <Legend />
                    <ReferenceLine y={0} stroke="black" strokeDasharray="3 3" />
                    <Line
                      type="monotone"
                      dataKey="finalCFAfterReturn"
                      name="Cashflow (after tax)"
                      stroke="#2563eb"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 overflow-x-auto">
              <h2 className="font-semibold mb-3">Monthly Table (income, expenses, cashflow)</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2 border-r-2 border-black font-bold">Month</th>
                    <th className="p-2">Cold rent</th>
                    <th className="p-2">Allocated costs</th>
                    <th className="p-2">Warm rent (after loss)</th>
                    <th className="p-2">Expenses</th>
                    <th className="p-2">Interest</th>
                    <th className="p-2">Repay</th>
                    <th className="p-2">Non-alloc</th>
                    <th className="p-2">Tax</th>
                    <th className="p-2">Tax return</th>
                    <th className="p-2">Cashflow (after tax)</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.rows.map((r) => (
                    <tr
                      key={r.month}
                      className={`border-t ${r.month % 12 === 0 ? 'border-b-4 border-black' : ''}`}
                    >
                      <td className="p-2 border-r-2 border-black">{r.month}</td>
                      <td className="p-2">{formatCurrency(r.coldRent)}</td>
                      <td className="p-2">{formatCurrency(r.allocHOA)}</td>
                      <td className="p-2">{formatCurrency(r.warmRent)}</td>
                      <td className="p-2">{formatCurrency(r.expenses)}</td>
                      <td className="p-2">{formatCurrency(r.interest)}</td>
                      <td className="p-2">
                        {formatCurrency(r.principalRepayment + r.extraRepayment)}
                      </td>
                      <td className="p-2">{formatCurrency(r.nonAllocHOA)}</td>
                      <td className="p-2">{formatCurrency(r.tax)}</td>
                      <td className="p-2">{formatCurrency(r.taxRefund)}</td>
                      <td className="p-2">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            r.color === 'green'
                              ? 'bg-green-600'
                              : r.color === 'yellow'
                              ? 'bg-yellow-500'
                              : 'bg-red-600'
                          }`}
                        >
                          {formatCurrency(r.finalCFAfterReturn)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="taxes" className="space-y-6">
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold mb-2">Taxes over time</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly.rows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => formatCurrency(v)} />
                    <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                    <Legend />
                    <Line type="monotone" dataKey="tax" name="Tax per month" stroke="#f97316" />
                    <Line
                      type="monotone"
                      dataKey="taxableIncome"
                      name="Taxable income"
                      stroke="#2563eb"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 overflow-x-auto">
              <h2 className="font-semibold mb-3">Yearly Pivot (Cashflow, Taxes, Refunds)</h2>
              <YearlyPivot rows={monthly.rows} taxReturnPct={params.taxReturnPct} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardContent className="p-4 overflow-x-auto">
              <h2 className="font-semibold mb-3">Amortization (monthly, two loans)</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2 border-r-2 border-black font-bold">M</th>
                    <th className="p-2">Open tot</th>
                    <th className="p-2">Annuity</th>
                    <th className="p-2">Int tot</th>
                    <th className="p-2">Princ tot</th>
                    <th className="p-2 border-r-2 border-black">Close tot</th>
                    <th className="p-2">Open L1</th>
                    <th className="p-2">Princ L1</th>
                    <th className="p-2 border-r-2 border-black">Close L1</th>
                    <th className="p-2">Open L2</th>
                    <th className="p-2">Princ L2</th>
                    <th className="p-2">Close L2</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.rows.map((r) => (
                    <tr
                      key={`sch-${r.month}`}
                      className={`border-t ${r.month % 12 === 0 ? 'border-b-4 border-black' : ''}`}
                    >
                      <td className="p-2 border-r-2 border-black">{r.month}</td>
                      <td className="p-2">{formatCurrency(r.opening)}</td>
                      <td className="p-2">{formatCurrency(r.annuityPayment)}</td>
                      <td className="p-2">{formatCurrency(r.interest)}</td>
                      <td className="p-2">
                        {formatCurrency(r.principalRepayment + r.extraRepayment)}
                      </td>
                      <td className="p-2 border-r-2 border-black">{formatCurrency(r.closing)}</td>
                      <td className="p-2">{formatCurrency(r.opening1)}</td>
                      <td className="p-2">{formatCurrency(r.principalRepayment1)}</td>
                      <td className="p-2 border-r-2 border-black">{formatCurrency(r.closing1)}</td>
                      <td className="p-2">{formatCurrency(r.opening2)}</td>
                      <td className="p-2">{formatCurrency(r.principalRepayment2)}</td>
                      <td className="p-2">{formatCurrency(r.closing2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-xs text-gray-500 mt-2">
                Closing = Opening − Principal − Extra (per loan, summed to total).
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

