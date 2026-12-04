import {
  ComputedStatements,
  CurrencyCode,
  FinancialPeriod,
  HealthStatus,
  RatioMetric,
  ScaleUnit,
} from '../types/financial';
import { getCurrencySymbol, isZeroDecimalCurrency } from './currencies';

export const SCALE_SUFFIX: Record<ScaleUnit, string> = {
  actual: '',
  thousands: 'K',
  millions: 'M',
};

export function formatMoney(
  value: number,
  currency: CurrencyCode,
  scale: ScaleUnit,
  options?: { compact?: boolean; decimals?: number; showSign?: boolean }
): string {
  const symbol = getCurrencySymbol(currency);
  const suffix = SCALE_SUFFIX[scale] || '';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : options?.showSign && value > 0 ? '+' : '';

  if (options?.compact) {
    if (abs >= 1_000_000) {
      return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)}M${suffix ? ` (${suffix})` : ''}`;
    }
    if (abs >= 1_000) {
      return `${sign}${symbol}${(abs / 1_000).toFixed(1)}K${suffix ? ` ${suffix}` : ''}`;
    }
  }

  const decimals = options?.decimals ?? (isZeroDecimalCurrency(currency) ? 0 : 1);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(abs) && decimals === 1 ? 0 : decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${symbol}${formatted}${suffix ? ` ${suffix}` : ''}`;
}

export function formatMoneyShort(
  value: number,
  currency: CurrencyCode,
  scale: ScaleUnit
): string {
  const symbol = getCurrencySymbol(currency);
  const suffix = SCALE_SUFFIX[scale] || '';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs >= 1_000_000) {
    return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    return `${sign}${symbol}${(abs / 1_000).toFixed(1)}K`;
  }
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  return `${sign}${symbol}${formatted}${suffix}`;
}

export function formatPercent(value: number | null, decimals = 1): string {
  if (value === null || !Number.isFinite(value)) return 'N/A';
  return `${value.toFixed(decimals)}%`;
}

export function formatMultiple(value: number | null, decimals = 2): string {
  if (value === null || !Number.isFinite(value)) return 'N/A';
  return `${value.toFixed(decimals)}x`;
}

export function computeStatements(period: FinancialPeriod): ComputedStatements {
  const is = period.incomeStatement;
  const bs = period.balanceSheet;
  const cf = period.cashFlow;

  // Income Statement
  const revenue = is.revenue;
  const cogs = is.cogs;
  const grossProfit = revenue - cogs;
  const totalOpEx =
    is.rdExpense + is.smExpense + is.gaExpense + is.depreciationAmortization;
  const ebit = grossProfit - totalOpEx;
  const ebitda = ebit + is.depreciationAmortization;
  const ebt = ebit - is.interestExpense;
  const netIncome = ebt - is.taxExpense;

  // Balance Sheet
  const totalCurrentAssets =
    bs.cashAndEquivalents +
    bs.accountsReceivable +
    bs.inventory +
    bs.otherCurrentAssets;
  const totalNonCurrentAssets = bs.ppeNet + bs.intangibleAssets;
  const totalAssets = totalCurrentAssets + totalNonCurrentAssets;

  const totalCurrentLiabilities =
    bs.accountsPayable + bs.shortTermDebt + bs.otherCurrentLiabilities;
  const totalNonCurrentLiabilities =
    bs.longTermDebt + bs.otherNonCurrentLiabilities;
  const totalLiabilities = totalCurrentLiabilities + totalNonCurrentLiabilities;
  const totalEquity = bs.commonStock + bs.retainedEarnings;
  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
  const balanceCheckDelta = Number(
    (totalAssets - totalLiabilitiesAndEquity).toFixed(2)
  );
  const isBalanced = Math.abs(balanceCheckDelta) < 0.05;
  const netWorkingCapital = totalCurrentAssets - totalCurrentLiabilities;
  const totalDebt = bs.shortTermDebt + bs.longTermDebt;

  // Cash Flow Statement
  const operatingCashFlow =
    netIncome +
    is.depreciationAmortization +
    cf.workingCapitalChange +
    cf.otherOperatingCashFlow;
  const investingCashFlow =
    -Math.abs(cf.capex) - Math.abs(cf.acquisitionsAndInvestments) + cf.assetSales;
  const financingCashFlow =
    cf.debtIssuedRepaid + cf.equityIssuedBuybacks - Math.abs(cf.dividendsPaid);
  const netCashChange =
    operatingCashFlow + investingCashFlow + financingCashFlow;
  const endingCash = cf.beginningCash + netCashChange;
  const freeCashFlow = operatingCashFlow - Math.abs(cf.capex);

  return {
    revenue,
    cogs,
    grossProfit,
    totalOpEx,
    ebitda,
    ebit,
    ebt,
    netIncome,
    totalCurrentAssets,
    totalNonCurrentAssets,
    totalAssets,
    totalCurrentLiabilities,
    totalNonCurrentLiabilities,
    totalLiabilities,
    totalEquity,
    totalLiabilitiesAndEquity,
    balanceCheckDelta,
    isBalanced,
    netWorkingCapital,
    totalDebt,
    operatingCashFlow,
    investingCashFlow,
    financingCashFlow,
    netCashChange,
    endingCash,
    freeCashFlow,
  };
}

function safeDivide(numerator: number, denominator: number): number | null {
  if (denominator === 0 || !Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    return null;
  }
  return numerator / denominator;
}

function evaluateHigherBetter(
  val: number | null,
  healthyMin: number,
  watchMin: number
): HealthStatus {
  if (val === null) return 'watch';
  if (val >= healthyMin) return 'healthy';
  if (val >= watchMin) return 'watch';
  return 'critical';
}

function evaluateLowerBetter(
  val: number | null,
  healthyMax: number,
  watchMax: number
): HealthStatus {
  if (val === null) return 'watch';
  if (val <= healthyMax) return 'healthy';
  if (val <= watchMax) return 'watch';
  return 'critical';
}

function computeSinglePeriodRatioMap(period: FinancialPeriod): Record<string, number | null> {
  const c = computeStatements(period);
  const bs = period.balanceSheet;
  const is = period.incomeStatement;

  const currentRatio = safeDivide(c.totalCurrentAssets, c.totalCurrentLiabilities);
  const quickRatio = safeDivide(
    c.totalCurrentAssets - bs.inventory,
    c.totalCurrentLiabilities
  );
  const cashRatio = safeDivide(bs.cashAndEquivalents, c.totalCurrentLiabilities);

  const grossMargin =
    c.revenue !== 0 ? (c.grossProfit / c.revenue) * 100 : null;
  const operatingMargin =
    c.revenue !== 0 ? (c.ebit / c.revenue) * 100 : null;
  const ebitdaMargin =
    c.revenue !== 0 ? (c.ebitda / c.revenue) * 100 : null;
  const netMargin =
    c.revenue !== 0 ? (c.netIncome / c.revenue) * 100 : null;
  const roa =
    c.totalAssets !== 0 ? (c.netIncome / c.totalAssets) * 100 : null;
  const roe =
    c.totalEquity > 0 ? (c.netIncome / c.totalEquity) * 100 : null;

  const debtToEquity = c.totalEquity > 0 ? c.totalDebt / c.totalEquity : null;
  const debtToAssets = safeDivide(c.totalDebt, c.totalAssets);
  const interestCoverage =
    is.interestExpense > 0 ? c.ebit / is.interestExpense : null;
  const equityMultiplier =
    c.totalEquity > 0 ? c.totalAssets / c.totalEquity : null;

  const assetTurnover = safeDivide(c.revenue, c.totalAssets);
  const ocfRatio = safeDivide(c.operatingCashFlow, c.totalCurrentLiabilities);
  const fcfMargin =
    c.revenue !== 0 ? (c.freeCashFlow / c.revenue) * 100 : null;
  const cashConversion =
    c.netIncome > 0 ? (c.operatingCashFlow / c.netIncome) * 100 : null;

  return {
    currentRatio,
    quickRatio,
    cashRatio,
    grossMargin,
    operatingMargin,
    ebitdaMargin,
    netMargin,
    roa,
    roe,
    debtToEquity,
    debtToAssets,
    interestCoverage,
    equityMultiplier,
    assetTurnover,
    ocfRatio,
    fcfMargin,
    cashConversion,
  };
}

export function computeRatios(
  periods: FinancialPeriod[],
  selectedIndex: number
): RatioMetric[] {
  const safeIndex = Math.max(0, Math.min(selectedIndex, periods.length - 1));
  const allMaps = periods.map((p) => ({
    label: p.label,
    ratios: computeSinglePeriodRatioMap(p),
  }));

  const current = allMaps[safeIndex]?.ratios ?? {};
  const previous = safeIndex > 0 ? allMaps[safeIndex - 1]?.ratios ?? null : null;

  const getDelta = (key: string): number | null => {
    const curVal = current[key];
    const prevVal = previous?.[key];
    if (curVal === null || curVal === undefined || prevVal === null || prevVal === undefined) {
      return null;
    }
    return curVal - prevVal;
  };

  const getHistory = (key: string) =>
    allMaps.map((m) => ({
      periodLabel: m.label,
      value: m.ratios[key] ?? null,
    }));

  return [
    // Liquidity
    {
      id: 'currentRatio',
      name: 'Current Ratio',
      category: 'liquidity',
      value: current.currentRatio,
      formattedValue: formatMultiple(current.currentRatio),
      unit: 'x',
      formula: 'Current Assets / Current Liabilities',
      description: 'Measures ability to cover short-term obligations due within 12 months.',
      benchmarkLabel: 'Target >= 1.50x',
      status: evaluateHigherBetter(current.currentRatio, 1.5, 1.0),
      deltaFromPrev: getDelta('currentRatio'),
      history: getHistory('currentRatio'),
    },
    {
      id: 'quickRatio',
      name: 'Quick Ratio (Acid-Test)',
      category: 'liquidity',
      value: current.quickRatio,
      formattedValue: formatMultiple(current.quickRatio),
      unit: 'x',
      formula: '(Current Assets - Inventory) / Current Liabilities',
      description: 'Immediate liquidity excluding inventory that takes longer to liquidate.',
      benchmarkLabel: 'Target >= 1.00x',
      status: evaluateHigherBetter(current.quickRatio, 1.0, 0.75),
      deltaFromPrev: getDelta('quickRatio'),
      history: getHistory('quickRatio'),
    },
    {
      id: 'cashRatio',
      name: 'Cash Ratio',
      category: 'liquidity',
      value: current.cashRatio,
      formattedValue: formatMultiple(current.cashRatio),
      unit: 'x',
      formula: 'Cash & Equivalents / Current Liabilities',
      description: 'Most conservative liquidity test using only unrestricted cash reserves.',
      benchmarkLabel: 'Target >= 0.40x',
      status: evaluateHigherBetter(current.cashRatio, 0.4, 0.2),
      deltaFromPrev: getDelta('cashRatio'),
      history: getHistory('cashRatio'),
    },
    {
      id: 'ocfRatio',
      name: 'Operating Cash Flow Ratio',
      category: 'liquidity',
      value: current.ocfRatio,
      formattedValue: formatMultiple(current.ocfRatio),
      unit: 'x',
      formula: 'Operating Cash Flow / Current Liabilities',
      description: 'Indicates how many times current liabilities are covered by cash generated from operations.',
      benchmarkLabel: 'Target >= 0.50x',
      status: evaluateHigherBetter(current.ocfRatio, 0.5, 0.25),
      deltaFromPrev: getDelta('ocfRatio'),
      history: getHistory('ocfRatio'),
    },

    // Profitability
    {
      id: 'grossMargin',
      name: 'Gross Profit Margin',
      category: 'profitability',
      value: current.grossMargin,
      formattedValue: formatPercent(current.grossMargin),
      unit: '%',
      formula: '(Revenue - COGS) / Revenue',
      description: 'Core unit economics efficiency before operating overhead.',
      benchmarkLabel: 'Target >= 40.0%',
      status: evaluateHigherBetter(current.grossMargin, 40, 25),
      deltaFromPrev: getDelta('grossMargin'),
      history: getHistory('grossMargin'),
    },
    {
      id: 'ebitdaMargin',
      name: 'EBITDA Margin',
      category: 'profitability',
      value: current.ebitdaMargin,
      formattedValue: formatPercent(current.ebitdaMargin),
      unit: '%',
      formula: '(Operating Income + D&A) / Revenue',
      description: 'Cash-proxy operating profitability excluding capital structure and non-cash depreciation.',
      benchmarkLabel: 'Target >= 18.0%',
      status: evaluateHigherBetter(current.ebitdaMargin, 18, 10),
      deltaFromPrev: getDelta('ebitdaMargin'),
      history: getHistory('ebitdaMargin'),
    },
    {
      id: 'operatingMargin',
      name: 'Operating Margin (EBIT)',
      category: 'profitability',
      value: current.operatingMargin,
      formattedValue: formatPercent(current.operatingMargin),
      unit: '%',
      formula: 'Operating Income (EBIT) / Revenue',
      description: 'Percentage of revenue retained after both COGS and operating expenses.',
      benchmarkLabel: 'Target >= 12.0%',
      status: evaluateHigherBetter(current.operatingMargin, 12, 5),
      deltaFromPrev: getDelta('operatingMargin'),
      history: getHistory('operatingMargin'),
    },
    {
      id: 'netMargin',
      name: 'Net Profit Margin',
      category: 'profitability',
      value: current.netMargin,
      formattedValue: formatPercent(current.netMargin),
      unit: '%',
      formula: 'Net Income / Revenue',
      description: 'Bottom-line profit generated per dollar of revenue after interest and taxes.',
      benchmarkLabel: 'Target >= 8.0%',
      status: evaluateHigherBetter(current.netMargin, 8, 2),
      deltaFromPrev: getDelta('netMargin'),
      history: getHistory('netMargin'),
    },
    {
      id: 'roa',
      name: 'Return on Assets (ROA)',
      category: 'profitability',
      value: current.roa,
      formattedValue: formatPercent(current.roa),
      unit: '%',
      formula: 'Net Income / Total Assets',
      description: 'Measures how efficiently total balance sheet assets generate net profit.',
      benchmarkLabel: 'Target >= 3.0%',
      status: evaluateHigherBetter(current.roa, 3, 1),
      deltaFromPrev: getDelta('roa'),
      history: getHistory('roa'),
    },
    {
      id: 'roe',
      name: 'Return on Equity (ROE)',
      category: 'profitability',
      value: current.roe,
      formattedValue: formatPercent(current.roe),
      unit: '%',
      formula: 'Net Income / Shareholders Equity',
      description: 'Rate of return earned on shareholders invested capital.',
      benchmarkLabel: 'Target >= 6.0%',
      status: evaluateHigherBetter(current.roe, 6, 2),
      deltaFromPrev: getDelta('roe'),
      history: getHistory('roe'),
    },

    // Leverage & Solvency
    {
      id: 'debtToEquity',
      name: 'Debt-to-Equity Ratio',
      category: 'leverage',
      value: current.debtToEquity,
      formattedValue: formatMultiple(current.debtToEquity),
      unit: 'x',
      formula: '(Short-Term Debt + Long-Term Debt) / Equity',
      description: 'Financial leverage comparing interest-bearing debt against shareholders equity.',
      benchmarkLabel: 'Target <= 1.00x',
      status: evaluateLowerBetter(current.debtToEquity, 1.0, 2.0),
      deltaFromPrev: getDelta('debtToEquity'),
      history: getHistory('debtToEquity'),
    },
    {
      id: 'debtToAssets',
      name: 'Debt-to-Assets Ratio',
      category: 'leverage',
      value: current.debtToAssets,
      formattedValue: formatMultiple(current.debtToAssets),
      unit: 'x',
      formula: 'Total Debt / Total Assets',
      description: 'Proportion of company assets financed through short- and long-term debt.',
      benchmarkLabel: 'Target <= 0.45x',
      status: evaluateLowerBetter(current.debtToAssets, 0.45, 0.65),
      deltaFromPrev: getDelta('debtToAssets'),
      history: getHistory('debtToAssets'),
    },
    {
      id: 'interestCoverage',
      name: 'Interest Coverage Ratio',
      category: 'leverage',
      value: current.interestCoverage,
      formattedValue: formatMultiple(current.interestCoverage),
      unit: 'x',
      formula: 'EBIT / Interest Expense',
      description: 'Margin of safety for servicing debt interest payments from operating profits.',
      benchmarkLabel: 'Target >= 4.00x',
      status: evaluateHigherBetter(current.interestCoverage, 4.0, 2.0),
      deltaFromPrev: getDelta('interestCoverage'),
      history: getHistory('interestCoverage'),
    },

    // Efficiency & Cash Flow
    {
      id: 'assetTurnover',
      name: 'Asset Turnover',
      category: 'efficiency',
      value: current.assetTurnover,
      formattedValue: formatMultiple(current.assetTurnover),
      unit: 'x',
      formula: 'Revenue / Total Assets',
      description: 'Revenue generated per unit of total assets deployed.',
      benchmarkLabel: 'Target >= 0.30x',
      status: evaluateHigherBetter(current.assetTurnover, 0.3, 0.15),
      deltaFromPrev: getDelta('assetTurnover'),
      history: getHistory('assetTurnover'),
    },
    {
      id: 'fcfMargin',
      name: 'Free Cash Flow Margin',
      category: 'efficiency',
      value: current.fcfMargin,
      formattedValue: formatPercent(current.fcfMargin),
      unit: '%',
      formula: '(Operating Cash Flow - CapEx) / Revenue',
      description: 'Share of revenue converted into unencumbered free cash flow.',
      benchmarkLabel: 'Target >= 10.0%',
      status: evaluateHigherBetter(current.fcfMargin, 10, 3),
      deltaFromPrev: getDelta('fcfMargin'),
      history: getHistory('fcfMargin'),
    },
    {
      id: 'cashConversion',
      name: 'Cash Conversion Rate',
      category: 'efficiency',
      value: current.cashConversion,
      formattedValue: formatPercent(current.cashConversion),
      unit: '%',
      formula: '(Operating Cash Flow / Net Income) × 100',
      description: 'Earnings quality check measuring how effectively accounting profit turns into cash.',
      benchmarkLabel: 'Target >= 95.0%',
      status: evaluateHigherBetter(current.cashConversion, 95, 70),
      deltaFromPrev: getDelta('cashConversion'),
      history: getHistory('cashConversion'),
    },
  ];
}
