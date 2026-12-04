import React, { useMemo, useState } from 'react';
import { CalendarRange, TrendingDown, TrendingUp } from 'lucide-react';
import { CompanyProfile, FinancialPeriod } from '../types/financial';
import { computeRatios, computeStatements, formatMoney } from '../utils/financialEngine';
import { aggregateAnnualPeriods } from '../utils/financialIntelligence';
import {
  BalanceSheetChart,
  CashFlowChart,
  MarginTrajectoryChart,
  RevenueExpenseChart,
} from './charts/FinancialCharts';

interface HistoricalAnalysisViewProps {
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  selectedIndex: number;
  onSelectPeriod: (idx: number) => void;
  onNavigateStatements: () => void;
}

type GranularityMode = 'quarterly' | 'annual';
type MetricDomainTab = 'growth' | 'expenses' | 'balance' | 'cashflow';

export const HistoricalAnalysisView: React.FC<HistoricalAnalysisViewProps> = ({
  profile,
  periods,
  selectedIndex,
  onSelectPeriod,
  onNavigateStatements,
}) => {
  const [granularity, setGranularity] = useState<GranularityMode>('quarterly');
  const [domainTab, setDomainTab] = useState<MetricDomainTab>('growth');

  const activePeriods = useMemo(
    () => (granularity === 'annual' ? aggregateAnnualPeriods(periods) : periods),
    [periods, granularity]
  );

  const computedList = useMemo(
    () => activePeriods.map(computeStatements),
    [activePeriods]
  );

  const safeIdx = Math.max(0, Math.min(selectedIndex, activePeriods.length - 1));
  const latestRatios = useMemo(
    () => computeRatios(activePeriods, safeIdx),
    [activePeriods, safeIdx]
  );

  const firstC = computedList[0];
  const lastC = computedList[computedList.length - 1];
  const firstP = activePeriods[0];
  const lastP = activePeriods[activePeriods.length - 1];

  const pctSpan = (curr: number, prev: number | undefined): number | null => {
    if (prev === undefined || prev === 0) return null;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  const revSpanPct = firstC && lastC ? pctSpan(lastC.revenue, firstC.revenue) : null;
  const assetSpanPct = firstC && lastC ? pctSpan(lastC.totalAssets, firstC.totalAssets) : null;
  const debtSpanPct = firstC && lastC ? pctSpan(lastC.totalDebt, firstC.totalDebt) : null;
  const cumFcf = computedList.reduce((s, c) => s + c.freeCashFlow, 0);

  const uniqueYears = useMemo(() => {
    const yrs = new Set<string>();
    periods.forEach((p) => {
      const m = p.label.match(/(20\d{2})/);
      if (m) yrs.add(m[1]);
    });
    return yrs.size;
  }, [periods]);

  const rowsByDomain = useMemo(() => {
    if (domainTab === 'growth') {
      return [
        { label: 'Revenue', vals: computedList.map((c) => c.revenue), isPct: false },
        { label: 'Gross Profit', vals: computedList.map((c) => c.grossProfit), isPct: false },
        { label: 'EBITDA', vals: computedList.map((c) => c.ebitda), isPct: false },
        { label: 'Operating Income (EBIT)', vals: computedList.map((c) => c.ebit), isPct: false },
        { label: 'Net Income', vals: computedList.map((c) => c.netIncome), isPct: false },
        {
          label: 'Gross Margin (%)',
          vals: computedList.map((c) => (c.revenue ? (c.grossProfit / c.revenue) * 100 : 0)),
          isPct: true,
        },
        {
          label: 'Net Margin (%)',
          vals: computedList.map((c) => (c.revenue ? (c.netIncome / c.revenue) * 100 : 0)),
          isPct: true,
        },
      ];
    }
    if (domainTab === 'expenses') {
      return [
        { label: 'Cost of Goods Sold (COGS)', vals: activePeriods.map((p) => p.incomeStatement.cogs), isPct: false },
        { label: 'R&D Expense', vals: activePeriods.map((p) => p.incomeStatement.rdExpense), isPct: false },
        { label: 'Sales & Marketing', vals: activePeriods.map((p) => p.incomeStatement.smExpense), isPct: false },
        { label: 'General & Administrative', vals: activePeriods.map((p) => p.incomeStatement.gaExpense), isPct: false },
        { label: 'Depreciation & Amortization', vals: activePeriods.map((p) => p.incomeStatement.depreciationAmortization), isPct: false },
        { label: 'Total Operating Expenses', vals: computedList.map((c) => c.totalOpEx), isPct: false },
        { label: 'Interest Expense', vals: activePeriods.map((p) => p.incomeStatement.interestExpense), isPct: false },
      ];
    }
    if (domainTab === 'balance') {
      return [
        { label: 'Cash & Equivalents', vals: activePeriods.map((p) => p.balanceSheet.cashAndEquivalents), isPct: false },
        { label: 'Accounts Receivable', vals: activePeriods.map((p) => p.balanceSheet.accountsReceivable), isPct: false },
        { label: 'Inventory', vals: activePeriods.map((p) => p.balanceSheet.inventory), isPct: false },
        { label: 'Total Assets', vals: computedList.map((c) => c.totalAssets), isPct: false },
        { label: 'Net Working Capital', vals: computedList.map((c) => c.netWorkingCapital), isPct: false },
        { label: 'Total Debt', vals: computedList.map((c) => c.totalDebt), isPct: false },
        { label: 'Shareholders Equity', vals: computedList.map((c) => c.totalEquity), isPct: false },
      ];
    }
    return [
      { label: 'Operating Cash Flow (OCF)', vals: computedList.map((c) => c.operatingCashFlow), isPct: false },
      { label: 'Capital Expenditures (CapEx)', vals: activePeriods.map((p) => p.cashFlow.capex), isPct: false },
      { label: 'Free Cash Flow (FCF)', vals: computedList.map((c) => c.freeCashFlow), isPct: false },
      { label: 'Ending Cash Balance', vals: computedList.map((c) => c.endingCash), isPct: false },
      {
        label: 'Cash Conversion (OCF / NI %)',
        vals: computedList.map((c) => (c.netIncome > 0 ? (c.operatingCashFlow / c.netIncome) * 100 : 0)),
        isPct: true,
      },
    ];
  }, [domainTab, activePeriods, computedList]);

  return (
    <div className="space-y-6">
      {/* Header & View Switcher */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <CalendarRange className="w-4 h-4" />
              <span>Multi-Period & Multi-Year Historical Trend Analysis</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
              {profile.name} — Historical Financial Movements ({firstP?.label} → {lastP?.label})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Supports 3–5+ years of annual or quarterly data. Compare revenue trajectory, margin shifts, expense evolution, asset/debt growth, working capital, and cash conversion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-sky-50/90 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setGranularity('quarterly')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  granularity === 'quarterly'
                    ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/50'
                }`}
              >
                Recorded Periods ({periods.length})
              </button>
              <button
                type="button"
                onClick={() => setGranularity('annual')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  granularity === 'annual'
                    ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/50'
                }`}
              >
                Annual Rollup ({uniqueYears || 1} Yr)
              </button>
            </div>
          </div>
        </div>

        {periods.length < 12 && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              Currently loaded: <strong className="font-mono">{periods.length}</strong> period(s) spanning{' '}
              <strong className="font-mono">{uniqueYears || 1}</strong> calendar year(s). Add more annual or quarterly columns in Financial Statements or import a 3–5 year Excel sheet to extend the horizon.
            </span>
            <button
              type="button"
              onClick={onNavigateStatements}
              className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-900 text-xs font-medium cursor-pointer"
            >
              Add / Import Multi-Year Periods
            </button>
          </div>
        )}

        {/* Horizon Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Revenue Change ({firstP?.label} → {lastP?.label})
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {revSpanPct !== null ? `${revSpanPct >= 0 ? '+' : ''}${revSpanPct.toFixed(1)}%` : 'N/A'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Asset Base Growth</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {assetSpanPct !== null ? `${assetSpanPct >= 0 ? '+' : ''}${assetSpanPct.toFixed(1)}%` : 'N/A'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Debt Movement</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {debtSpanPct !== null ? `${debtSpanPct >= 0 ? '+' : ''}${debtSpanPct.toFixed(1)}%` : 'N/A'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Cumulative Free Cash Flow</div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
              {formatMoney(cumFcf, profile.currency, profile.scale)}
            </div>
          </div>
        </div>
      </section>

      {/* Historical Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          data-export-chart="true"
          data-export-title="Historical Revenue & Cost Trend"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Revenue, Operating Costs & EBITDA Trajectory
          </h3>
          <RevenueExpenseChart
            periods={activePeriods}
            computed={computedList}
            selectedIndex={safeIdx}
            onSelectPeriod={(i) => {
              if (granularity === 'quarterly') onSelectPeriod(i);
            }}
            profile={profile}
            variant="area"
          />
        </div>

        <div
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          data-export-chart="true"
          data-export-title="Historical Margin Evolution"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Gross, EBITDA & Net Margin Progression (%)
          </h3>
          <MarginTrajectoryChart
            periods={activePeriods}
            computed={computedList}
            selectedIndex={safeIdx}
            onSelectPeriod={(i) => {
              if (granularity === 'quarterly') onSelectPeriod(i);
            }}
            profile={profile}
            variant="area"
          />
        </div>

        <div
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          data-export-chart="true"
          data-export-title="Historical Cash Flow & FCF"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Operating, Investing & Free Cash Flow History
          </h3>
          <CashFlowChart
            periods={activePeriods}
            computed={computedList}
            selectedIndex={safeIdx}
            onSelectPeriod={(i) => {
              if (granularity === 'quarterly') onSelectPeriod(i);
            }}
            profile={profile}
            variant="bar"
          />
        </div>

        <div
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          data-export-chart="true"
          data-export-title="Historical Balance Sheet Growth"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Assets, Liabilities & Equity Expansion
          </h3>
          <BalanceSheetChart
            periods={activePeriods}
            computed={computedList}
            selectedIndex={safeIdx}
            onSelectPeriod={(i) => {
              if (granularity === 'quarterly') onSelectPeriod(i);
            }}
            profile={profile}
            variant="bar"
          />
        </div>
      </div>

      {/* Period-by-Period Movement Matrix */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Period-by-Period Historical Variance Table
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect exact values and total horizon percentage change from {firstP?.label} to {lastP?.label}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'growth', label: 'Revenue & Profitability' },
                { id: 'expenses', label: 'Expense Movements' },
                { id: 'balance', label: 'Assets, Debt & NWC' },
                { id: 'cashflow', label: 'Cash Flow & Conversion' },
              ] as { id: MetricDomainTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDomainTab(t.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                  domainTab === t.id
                    ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 border-blue-600 text-white shadow-sm shadow-blue-500/25'
                    : 'bg-sky-50/70 dark:bg-slate-950 border-sky-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white hover:border-sky-300 hover:text-blue-700 dark:hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[660px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 text-left font-medium">Metric</th>
                {activePeriods.map((p) => (
                  <th key={p.id} className="py-2 px-3 text-right font-medium whitespace-nowrap">
                    {p.label}
                  </th>
                ))}
                <th className="py-2 pl-3 text-right font-medium whitespace-nowrap">
                  Horizon Change
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
              {rowsByDomain.map((row) => {
                const startVal = row.vals[0];
                const endVal = row.vals[row.vals.length - 1];
                const diff = endVal - startVal;
                const pct = !row.isPct ? pctSpan(endVal, startVal) : null;
                return (
                  <tr key={row.label} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-4 font-sans font-medium text-slate-800 dark:text-slate-200">
                      {row.label}
                    </td>
                    {row.vals.map((v, i) => (
                      <td key={activePeriods[i].id} className="py-2.5 px-3 text-right text-slate-900 dark:text-slate-100">
                        {row.isPct ? `${v.toFixed(1)}%` : formatMoney(v, profile.currency, profile.scale)}
                      </td>
                    ))}
                    <td className="py-2.5 pl-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          diff > 0.05
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : diff < -0.05
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {diff > 0.05 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : diff < -0.05 ? (
                          <TrendingDown className="w-3 h-3" />
                        ) : null}
                        {row.isPct
                          ? `${diff >= 0 ? '+' : ''}${diff.toFixed(1)} pp`
                          : pct !== null
                          ? `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`
                          : '—'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Multi-Period Key Ratio Trends */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Key Financial Ratio History ({granularity === 'annual' ? 'Annual' : 'Period-by-Period'})
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[660px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 text-left font-medium">Ratio</th>
                  {activePeriods.map((p) => (
                    <th key={p.id} className="py-2 px-3 text-right font-medium">
                      {p.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
                {latestRatios
                  .filter((r) =>
                    ['currentRatio', 'quickRatio', 'grossMargin', 'operatingMargin', 'netMargin', 'debtToEquity', 'roe', 'assetTurnover', 'fcfMargin'].includes(r.id)
                  )
                  .map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 pr-4 font-sans text-slate-700 dark:text-slate-200">
                        {r.name}
                      </td>
                      {r.history.map((h) => (
                        <td key={h.periodLabel} className="py-2 px-3 text-right text-slate-900 dark:text-slate-100">
                          {h.value === null
                            ? 'N/A'
                            : r.unit === '%'
                            ? `${h.value.toFixed(1)}%`
                            : `${h.value.toFixed(2)}x`}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
