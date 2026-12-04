import React, { useMemo, useState } from 'react';
import {
  Building2,
  Globe2,
  Landmark,
  Lock,
  TrendingUp,
} from 'lucide-react';
import {
  CompanyProfile,
  ComputedStatements,
  FinancialPeriod,
  StockListingInfo,
} from '../types/financial';
import { formatMoney, formatMoneyShort } from '../utils/financialEngine';
import {
  EXCHANGE_REGIONS,
  getExchangeByCode,
  WORLD_STOCK_EXCHANGES,
} from '../utils/stockExchanges';
import { getCurrencySymbol } from '../utils/currencies';

interface StockMarketOverviewProps {
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  computedList: ComputedStatements[];
  selectedIndex: number;
  onSelectPeriod: (idx: number) => void;
  onUpdateListing: (listing: StockListingInfo) => void;
  onSwitchCurrency?: (currencyCode: string) => void;
}

const DEFAULT_LISTING: StockListingInfo = {
  isListed: true,
  exchangeCode: 'DSE',
  ticker: 'CORP',
  sharePrice: 120,
  sharesOutstanding: 50,
  week52High: 138,
  week52Low: 94,
  beta: 1.0,
  periodsPerYear: 4,
};

export const StockMarketOverview: React.FC<StockMarketOverviewProps> = ({
  profile,
  periods,
  computedList,
  selectedIndex,
  onSelectPeriod,
  onUpdateListing,
  onSwitchCurrency,
}) => {
  const listing: StockListingInfo = profile.stockListing ?? DEFAULT_LISTING;
  const exchange = getExchangeByCode(listing.exchangeCode);
  const [chartTab, setChartTab] = useState<'perShare' | 'multiples'>('perShare');

  const activePeriod = periods[selectedIndex] ?? periods[0];
  const activeComputed = computedList[selectedIndex] ?? computedList[0];

  const updateField = <K extends keyof StockListingInfo>(
    key: K,
    value: StockListingInfo[K]
  ) => {
    onUpdateListing({ ...listing, [key]: value });
  };

  const handleExchangeChange = (code: string) => {
    const nextEx = getExchangeByCode(code);
    onUpdateListing({ ...listing, exchangeCode: code });
    if (onSwitchCurrency && nextEx.currency !== profile.currency) {
      onSwitchCurrency(nextEx.currency);
    }
  };

  // Core Valuation Calculations from Financial Statements + Share Data
  const metrics = useMemo(() => {
    const shares = listing.sharesOutstanding > 0 ? listing.sharesOutstanding : 0;
    const price = listing.sharePrice > 0 ? listing.sharePrice : 0;
    const annFactor = listing.periodsPerYear || 4;

    const marketCap = price * shares;
    const totalDebt = activeComputed.totalDebt;
    const cash = activePeriod.balanceSheet.cashAndEquivalents;
    const netDebt = totalDebt - cash;
    const enterpriseValue = marketCap + netDebt;

    const annRevenue = activeComputed.revenue * annFactor;
    const annEbitda = activeComputed.ebitda * annFactor;
    const annNetIncome = activeComputed.netIncome * annFactor;
    const annFcf = activeComputed.freeCashFlow * annFactor;
    const annDividends = Math.abs(activePeriod.cashFlow.dividendsPaid) * annFactor;

    const eps = shares > 0 ? annNetIncome / shares : null;
    const bvps = shares > 0 ? activeComputed.totalEquity / shares : null;
    const fcfPerShare = shares > 0 ? annFcf / shares : null;

    const pe = eps && eps > 0 ? price / eps : null;
    const pb = bvps && bvps > 0 ? price / bvps : null;
    const ps = annRevenue > 0 && marketCap > 0 ? marketCap / annRevenue : null;
    const evEbitda = annEbitda > 0 && enterpriseValue > 0 ? enterpriseValue / annEbitda : null;
    const evRevenue = annRevenue > 0 && enterpriseValue > 0 ? enterpriseValue / annRevenue : null;
    const pFcf = annFcf > 0 && marketCap > 0 ? marketCap / annFcf : null;

    const fcfYield = marketCap > 0 ? (annFcf / marketCap) * 100 : null;
    const earningsYield = price > 0 && eps !== null ? (eps / price) * 100 : null;
    const divYield = marketCap > 0 ? (annDividends / marketCap) * 100 : null;
    const payoutRatio = annNetIncome > 0 ? (annDividends / annNetIncome) * 100 : null;
    const netDebtToEbitda = annEbitda > 0 ? netDebt / annEbitda : null;

    return {
      marketCap,
      enterpriseValue,
      netDebt,
      eps,
      bvps,
      fcfPerShare,
      pe,
      pb,
      ps,
      evEbitda,
      evRevenue,
      pFcf,
      fcfYield,
      earningsYield,
      divYield,
      payoutRatio,
      netDebtToEbitda,
    };
  }, [listing, activeComputed, activePeriod]);

  // Multi-period historical valuation trend derived from statement progression
  const trendSeries = useMemo(() => {
    const shares = listing.sharesOutstanding > 0 ? listing.sharesOutstanding : 1;
    const annFactor = listing.periodsPerYear || 4;
    const marketCap = listing.sharePrice * listing.sharesOutstanding;

    return computedList.map((c, idx) => {
      const bvps = c.totalEquity / shares;
      const annEps = (c.netIncome * annFactor) / shares;
      const annFcfPs = (c.freeCashFlow * annFactor) / shares;
      const annEbitda = c.ebitda * annFactor;
      const ev = marketCap + c.totalDebt - periods[idx].balanceSheet.cashAndEquivalents;
      const evEbitda = annEbitda > 0 ? ev / annEbitda : 0;
      const fcfYield = marketCap > 0 ? ((c.freeCashFlow * annFactor) / marketCap) * 100 : 0;
      return {
        label: periods[idx].label,
        bvps,
        annEps,
        annFcfPs,
        evEbitda,
        fcfYield,
      };
    });
  }, [computedList, periods, listing]);

  // 52-week range position
  const rangeSpan = listing.week52High - listing.week52Low;
  const rangePct =
    rangeSpan > 0
      ? Math.max(0, Math.min(100, ((listing.sharePrice - listing.week52Low) / rangeSpan) * 100))
      : 50;

  const fmtRatio = (val: number | null, suffix = 'x') =>
    val === null || !Number.isFinite(val) ? 'N/A' : `${val.toFixed(2)}${suffix}`;

  const fmtShareMoney = (val: number | null) => {
    if (val === null || !Number.isFinite(val)) return 'N/A';
    const sym = getCurrencySymbol(profile.currency);
    return `${val < 0 ? '-' : ''}${sym}${Math.abs(val).toFixed(2)}`;
  };

  return (
    <section className="relative overflow-hidden backdrop-blur-md bg-gradient-to-b from-white via-white/95 to-slate-50/90 dark:from-slate-900 dark:via-slate-900/95 dark:to-slate-950/90 border border-indigo-200/80 dark:border-slate-700/80 rounded-2xl p-5 space-y-5 ring-1 ring-inset ring-white/80 dark:ring-white/10 shadow-[0_8px_24px_-14px_rgba(79,70,229,0.22)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 via-blue-500 to-violet-500 opacity-90"
      />

      {/* Section Header + Listing Status Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
              <span>Global Equity & Investor Intelligence</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                {listing.isListed
                  ? `${exchange.code} (${exchange.country}) · ${exchange.benchmarkIndex}`
                  : 'Private / Unlisted Entity'}
              </span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              Stock Market Overview & Valuation Multiples
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Integrates global exchanges (including Dhaka & Chittagong Stock Exchanges in Bangladesh) with your live financial statements.
            </p>
          </div>
        </div>

        {/* Publicly Listed vs Private Toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-sky-50/90 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700/70 shrink-0">
          <button
            type="button"
            onClick={() => updateField('isListed', true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              listing.isListed
                ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/50'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>Publicly Listed</span>
          </button>
          <button
            type="button"
            onClick={() => updateField('isListed', false)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              !listing.isListed
                ? 'bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-slate-900 dark:hover:bg-slate-900/50'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Private / Unlisted</span>
          </button>
        </div>
      </div>

      {!listing.isListed ? (
        /* Unlisted / Private Entity View */
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Building2 className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {profile.name} is currently marked as a Private / Unlisted Company
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Public equity ratios (Market Cap, P/E, P/B, Dividend Yield) apply when shares trade on an exchange. Current private Net Equity Book Value stands at{' '}
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {formatMoney(activeComputed.totalEquity, profile.currency, profile.scale)}
                </span>{' '}
                with Net Debt of{' '}
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {formatMoney(metrics.netDebt, profile.currency, profile.scale)}
                </span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateField('isListed', true)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Configure Exchange Listing
          </button>
        </div>
      ) : (
        <>
          {/* Exchange & Market Data Input Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <label className="block lg:col-span-2">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Stock Exchange (Global · Incl. Bangladesh)
              </span>
              <select
                value={listing.exchangeCode}
                onChange={(e) => handleExchangeChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {EXCHANGE_REGIONS.map((region) => (
                  <optgroup key={region} label={region}>
                    {WORLD_STOCK_EXCHANGES.filter((ex) => ex.region === region).map((ex) => (
                      <option key={ex.code} value={ex.code}>
                        {ex.code} — {ex.name} ({ex.country} · {ex.currency})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Ticker Symbol
              </span>
              <input
                type="text"
                value={listing.ticker}
                onChange={(e) => updateField('ticker', e.target.value.toUpperCase())}
                placeholder="e.g. GP / AAPL"
                className="w-full px-2.5 py-1.5 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Share Price ({getCurrencySymbol(profile.currency)})
              </span>
              <input
                type="number"
                step="any"
                value={listing.sharePrice}
                onChange={(e) => updateField('sharePrice', Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Diluted Shares ({profile.scale === 'actual' ? 'units' : profile.scale})
              </span>
              <input
                type="number"
                step="any"
                value={listing.sharesOutstanding}
                onChange={(e) =>
                  updateField('sharesOutstanding', Number(e.target.value) || 0)
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Statement Cadence
              </span>
              <select
                value={listing.periodsPerYear}
                onChange={(e) =>
                  updateField('periodsPerYear', Number(e.target.value) === 1 ? 1 : 4)
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value={4}>Quarterly (Annualized ×4)</option>
                <option value={1}>Annual (Full Year ×1)</option>
              </select>
            </label>
          </div>

          {/* 4 Glossy Valuation KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="relative overflow-hidden rounded-xl p-4 border border-sky-200/80 dark:border-sky-800/60 bg-gradient-to-br from-sky-50/90 via-white to-blue-50/80 dark:from-sky-950/55 dark:via-slate-900 dark:to-blue-950/45">
              <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                Market Capitalization ({exchange.code}: {listing.ticker || '—'})
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {formatMoney(metrics.marketCap, profile.currency, profile.scale)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono">
                Price/Sales {fmtRatio(metrics.ps)} · P/B {fmtRatio(metrics.pb)}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl p-4 border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/80 dark:from-indigo-950/55 dark:via-slate-900 dark:to-violet-950/45">
              <div className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                Enterprise Value (EV)
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {formatMoney(metrics.enterpriseValue, profile.currency, profile.scale)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono">
                EV/EBITDA {fmtRatio(metrics.evEbitda)} · EV/Rev {fmtRatio(metrics.evRevenue)}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl p-4 border border-emerald-200/80 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/80 dark:from-emerald-950/55 dark:via-slate-900 dark:to-teal-950/45">
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                P/E Ratio & Annualized EPS
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {fmtRatio(metrics.pe)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono">
                EPS {fmtShareMoney(metrics.eps)} · Yield {fmtRatio(metrics.earningsYield, '%')}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl p-4 border border-amber-200/80 dark:border-amber-800/60 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/80 dark:from-amber-950/50 dark:via-slate-900 dark:to-orange-950/40">
              <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                FCF Yield & Dividend Yield
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {fmtRatio(metrics.fcfYield, '%')}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono">
                Div Yield {fmtRatio(metrics.divYield, '%')} · P/FCF {fmtRatio(metrics.pFcf)}
              </div>
            </div>
          </div>

          {/* Valuation Trend Chart + 52-Week Range & Investor Snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Multi-Period Per-Share & Valuation Trend SVG */}
            <div
              className="lg:col-span-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/50 p-4"
              data-export-chart="true"
              data-export-title={`Stock Valuation Trend (${exchange.code}: ${listing.ticker || 'Equity'})`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Fundamental Equity Trend ({activePeriod.label})
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {chartTab === 'perShare'
                      ? 'Book Value, Annualized EPS & FCF per share trajectory'
                      : 'EV/EBITDA multiple & FCF Yield % progression'}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-sky-50/90 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => setChartTab('perShare')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      chartTab === 'perShare'
                        ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/50'
                    }`}
                  >
                    Per-Share Value
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartTab('multiples')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      chartTab === 'multiples'
                        ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/50'
                    }`}
                  >
                    EV/EBITDA & Yield
                  </button>
                </div>
              </div>

              <StockTrendSvg
                series={trendSeries}
                mode={chartTab}
                selectedIndex={selectedIndex}
                onSelectPeriod={onSelectPeriod}
                currencySymbol={getCurrencySymbol(profile.currency)}
              />
            </div>

            {/* 52-Week Range + Investor Metrics Breakdown */}
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    52-Week Price Range
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                    <TrendingUp className="w-3 h-3" />
                    Beta {listing.beta.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-emerald-500"
                      style={{ width: `${rangePct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    <span>Low {fmtShareMoney(listing.week52Low)}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Now {fmtShareMoney(listing.sharePrice)}
                    </span>
                    <span>High {fmtShareMoney(listing.week52High)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <label className="block">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                      52W Low
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={listing.week52Low}
                      onChange={(e) =>
                        updateField('week52Low', Number(e.target.value) || 0)
                      }
                      className="w-full px-2 py-1 text-[11px] font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                      52W High
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={listing.week52High}
                      onChange={(e) =>
                        updateField('week52High', Number(e.target.value) || 0)
                      }
                      className="w-full px-2 py-1 text-[11px] font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                      Beta
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={listing.beta}
                      onChange={(e) =>
                        updateField('beta', Number(e.target.value) || 0)
                      }
                      className="w-full px-2 py-1 text-[11px] font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2 text-xs">
                {[
                  { label: 'Book Value / Share (BVPS)', val: fmtShareMoney(metrics.bvps) },
                  { label: 'FCF / Share (Annualized)', val: fmtShareMoney(metrics.fcfPerShare) },
                  {
                    label: 'Net Debt / EBITDA',
                    val: fmtRatio(metrics.netDebtToEbitda),
                  },
                  {
                    label: 'Dividend Payout Ratio',
                    val: fmtRatio(metrics.payoutRatio, '%'),
                  },
                  {
                    label: 'Net Cash / (Net Debt)',
                    val: formatMoney(-metrics.netDebt, profile.currency, profile.scale),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {item.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

const StockTrendSvg: React.FC<{
  series: {
    label: string;
    bvps: number;
    annEps: number;
    annFcfPs: number;
    evEbitda: number;
    fcfYield: number;
  }[];
  mode: 'perShare' | 'multiples';
  selectedIndex: number;
  onSelectPeriod: (idx: number) => void;
  currencySymbol: string;
}> = ({ series, mode, selectedIndex, onSelectPeriod, currencySymbol }) => {
  const W = 560;
  const H = 200;
  const pad = { top: 16, right: 16, bottom: 28, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const vals =
    mode === 'perShare'
      ? series.flatMap((s) => [s.bvps, s.annEps, s.annFcfPs])
      : series.flatMap((s) => [s.evEbitda, s.fcfYield]);

  const minV = Math.min(0, ...vals);
  const maxV = Math.max(10, ...vals);
  const span = maxV - minV || 1;
  const toY = (v: number) => pad.top + plotH - ((v - minV) / span) * plotH;
  const colW = plotW / Math.max(series.length, 1);

  const pts = series.map((s, i) => ({
    x: pad.left + colW * i + colW / 2,
    y1: toY(mode === 'perShare' ? s.bvps : s.evEbitda),
    y2: toY(mode === 'perShare' ? s.annEps : s.fcfYield),
    y3: mode === 'perShare' ? toY(s.annFcfPs) : null,
  }));

  const line = (pick: (p: (typeof pts)[number]) => number) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${pick(p)}`).join(' ');

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300">
        {mode === 'perShare' ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
              Book Value / Share
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
              Annualized EPS
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-violet-600" />
              FCF / Share
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600" />
              EV / EBITDA (x)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
              FCF Yield (%)
            </span>
          </>
        )}
      </div>

      <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const v = minV + span * t;
          const y = toY(v);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 3"
              />
              <text
                x={pad.left - 6}
                y={y + 3.5}
                textAnchor="end"
                fontSize="9.5"
                className="fill-slate-500 dark:fill-slate-400 font-mono"
              >
                {mode === 'perShare'
                  ? `${currencySymbol}${formatMoneyShort(v, 'USD', 'actual').replace('$', '')}`
                  : v.toFixed(1)}
              </text>
            </g>
          );
        })}

        <path
          d={line((p) => p.y1)}
          fill="none"
          stroke={mode === 'perShare' ? '#2563eb' : '#4f46e5'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d={line((p) => p.y2)}
          fill="none"
          stroke="#16a34a"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {mode === 'perShare' && (
          <path
            d={line((p) => p.y3 ?? 0)}
            fill="none"
            stroke="#7c3aed"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
        )}

        {pts.map((p, i) => (
          <g
            key={series[i].label}
            onClick={() => onSelectPeriod(i)}
            className="cursor-pointer"
          >
            <rect
              x={pad.left + colW * i}
              y={pad.top}
              width={colW}
              height={plotH + 22}
              fill="transparent"
            />
            <circle
              cx={p.x}
              cy={p.y1}
              r={i === selectedIndex ? 4.5 : 3}
              fill={mode === 'perShare' ? '#2563eb' : '#4f46e5'}
            />
            <circle cx={p.x} cy={p.y2} r={i === selectedIndex ? 4.5 : 3} fill="#16a34a" />
            {mode === 'perShare' && p.y3 !== null && (
              <circle cx={p.x} cy={p.y3} r={i === selectedIndex ? 4 : 2.5} fill="#7c3aed" />
            )}
            <text
              x={p.x}
              y={H - 6}
              textAnchor="middle"
              fontSize="10"
              fontWeight={i === selectedIndex ? '700' : '500'}
              className={
                i === selectedIndex
                  ? 'fill-blue-600 dark:fill-blue-400'
                  : 'fill-slate-500 dark:fill-slate-400'
              }
            >
              {series[i].label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
