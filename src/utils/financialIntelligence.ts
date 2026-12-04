import {
  CompanyProfile,
  ComputedStatements,
  CurrencyCode,
  DataReliabilityReport,
  FinancialPeriod,
  HealthDimensionComponent,
  HealthDimensionScore,
  HealthScoreReport,
  PeerCompanyEntry,
  RedFlagIndicator,
  ScaleUnit,
  ValidationIssue,
} from '../types/financial';
import { computeStatements, formatMoney } from './financialEngine';

export interface IndustryBenchmarkProfile {
  id: string;
  name: string;
  grossMargin: [number, number]; // [adequateFloor, strongTarget] (%)
  operatingMargin: [number, number];
  netMargin: [number, number];
  roe: [number, number]; // per-period % adjusted or annualized
  currentRatio: [number, number];
  quickRatio: [number, number];
  cashRatio: [number, number];
  debtToEquity: [number, number]; // [strongMax, watchMax]
  debtToAssets: [number, number];
  interestCoverage: [number, number];
  assetTurnover: [number, number]; // annualized
  dsoDays: [number, number]; // [strongMax, watchMax]
  cashConversion: [number, number]; // %
  fcfMargin: [number, number]; // %
  ocfRatio: [number, number]; // x
}

export const INDUSTRY_PROFILES: IndustryBenchmarkProfile[] = [
  {
    id: 'saas-tech',
    name: 'Software, Cloud & Technology',
    grossMargin: [55, 72],
    operatingMargin: [8, 20],
    netMargin: [5, 15],
    roe: [8, 18],
    currentRatio: [1.3, 2.0],
    quickRatio: [1.2, 1.8],
    cashRatio: [0.5, 1.0],
    debtToEquity: [0.6, 1.4],
    debtToAssets: [0.3, 0.55],
    interestCoverage: [5.0, 2.5],
    assetTurnover: [0.6, 1.1],
    dsoDays: [55, 85],
    cashConversion: [100, 75],
    fcfMargin: [15, 6],
    ocfRatio: [0.5, 0.25],
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Industrial',
    grossMargin: [28, 44],
    operatingMargin: [8, 16],
    netMargin: [5, 11],
    roe: [8, 15],
    currentRatio: [1.3, 2.0],
    quickRatio: [0.9, 1.3],
    cashRatio: [0.3, 0.6],
    debtToEquity: [0.9, 1.8],
    debtToAssets: [0.4, 0.65],
    interestCoverage: [4.5, 2.0],
    assetTurnover: [0.8, 1.3],
    dsoDays: [55, 85],
    cashConversion: [95, 70],
    fcfMargin: [10, 4],
    ocfRatio: [0.45, 0.2],
  },
  {
    id: 'pharma-healthcare',
    name: 'Pharmaceuticals & Healthcare',
    grossMargin: [42, 58],
    operatingMargin: [12, 22],
    netMargin: [8, 16],
    roe: [10, 18],
    currentRatio: [1.5, 2.4],
    quickRatio: [1.0, 1.5],
    cashRatio: [0.4, 0.8],
    debtToEquity: [0.7, 1.4],
    debtToAssets: [0.35, 0.55],
    interestCoverage: [6.0, 3.0],
    assetTurnover: [0.65, 1.0],
    dsoDays: [55, 85],
    cashConversion: [95, 70],
    fcfMargin: [12, 5],
    ocfRatio: [0.5, 0.25],
  },
  {
    id: 'general-corporate',
    name: 'General Corporate Standard',
    grossMargin: [25, 42],
    operatingMargin: [7, 15],
    netMargin: [4, 10],
    roe: [8, 16],
    currentRatio: [1.2, 1.8],
    quickRatio: [0.85, 1.25],
    cashRatio: [0.25, 0.5],
    debtToEquity: [1.0, 2.0],
    debtToAssets: [0.45, 0.65],
    interestCoverage: [4.0, 2.0],
    assetTurnover: [0.7, 1.2],
    dsoDays: [60, 90],
    cashConversion: [95, 65],
    fcfMargin: [9, 3],
    ocfRatio: [0.45, 0.2],
  },
];

export function resolveIndustryProfile(industry: string): IndustryBenchmarkProfile {
  const lower = industry.toLowerCase();
  if (/saas|software|cloud|tech|ai|data|digital|it\b/.test(lower)) {
    return INDUSTRY_PROFILES[0];
  }
  if (/manufactur|industrial|hardware|automation|textile|steel|cement|auto/.test(lower)) {
    return INDUSTRY_PROFILES[1];
  }
  if (/pharma|health|med|biotech|hospital/.test(lower)) {
    return INDUSTRY_PROFILES[2];
  }
  return INDUSTRY_PROFILES[3];
}

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

/** Linear interpolation score where higher values are better: floor->40, strong->95 */
function scoreHigherBetter(val: number | null, floor: number, strong: number): number | null {
  if (val === null || !Number.isFinite(val)) return null;
  if (val >= strong) {
    const bonus = ((val - strong) / Math.max(Math.abs(strong), 1)) * 5;
    return clamp(Math.round(92 + Math.min(8, bonus)));
  }
  if (val >= floor) {
    const ratio = (val - floor) / Math.max(strong - floor, 0.0001);
    return clamp(Math.round(60 + ratio * 32));
  }
  if (val <= 0) return clamp(Math.round(Math.max(5, 25 + val)));
  const subRatio = val / Math.max(floor, 0.0001);
  return clamp(Math.round(25 + subRatio * 35));
}

/** Linear interpolation score where lower values are better: <=strongMax -> 90..100, watchMax -> 55 */
function scoreLowerBetter(val: number | null, strongMax: number, watchMax: number): number | null {
  if (val === null || !Number.isFinite(val)) return null;
  if (val < 0) return 20;
  if (val <= strongMax) {
    const ratio = strongMax > 0 ? (strongMax - val) / strongMax : 1;
    return clamp(Math.round(85 + ratio * 15));
  }
  if (val <= watchMax) {
    const ratio = (watchMax - val) / Math.max(watchMax - strongMax, 0.0001);
    return clamp(Math.round(55 + ratio * 30));
  }
  const over = (val - watchMax) / Math.max(watchMax, 0.1);
  return clamp(Math.round(Math.max(10, 55 - over * 35)));
}

function componentStatus(score: number | null): 'strong' | 'adequate' | 'weak' | 'insufficient' {
  if (score === null) return 'insufficient';
  if (score >= 78) return 'strong';
  if (score >= 55) return 'adequate';
  return 'weak';
}

function getAnnualizationFactor(period: FinancialPeriod, profile: CompanyProfile): number {
  const pt = period.periodType ?? profile.provenance?.periodType;
  if (pt === 'annual') return 1;
  if (pt === 'quarterly') return 4;
  if (/^fy\b|annual|20\d{2}$/i.test(period.label.trim())) return 1;
  return profile.stockListing?.periodsPerYear ?? 4;
}

function computeHealthForPeriod(
  profile: CompanyProfile,
  period: FinancialPeriod,
  bench: IndustryBenchmarkProfile
): {
  overallScore: number | null;
  dimensions: HealthDimensionScore[];
  availableDimensions: number;
  completenessPct: number;
} {
  const c = computeStatements(period);
  const is = period.incomeStatement;
  const bs = period.balanceSheet;
  const ann = getAnnualizationFactor(period, profile);
  const periodDays = ann === 1 ? 365 : 91.25;

  const grossMargin = c.revenue > 0 ? (c.grossProfit / c.revenue) * 100 : null;
  const operatingMargin = c.revenue > 0 ? (c.ebit / c.revenue) * 100 : null;
  const netMargin = c.revenue > 0 ? (c.netIncome / c.revenue) * 100 : null;
  const annRoe = c.totalEquity > 0 ? ((c.netIncome * ann) / c.totalEquity) * 100 : null;

  const currentRatio = c.totalCurrentLiabilities > 0 ? c.totalCurrentAssets / c.totalCurrentLiabilities : null;
  const quickRatio =
    c.totalCurrentLiabilities > 0 ? (c.totalCurrentAssets - bs.inventory) / c.totalCurrentLiabilities : null;
  const cashRatio = c.totalCurrentLiabilities > 0 ? bs.cashAndEquivalents / c.totalCurrentLiabilities : null;

  const debtToEquity = c.totalEquity > 0 ? c.totalDebt / c.totalEquity : null;
  const debtToAssets = c.totalAssets > 0 ? c.totalDebt / c.totalAssets : null;
  const interestCoverage = is.interestExpense > 0 ? c.ebit / is.interestExpense : null;

  const annAssetTurnover = c.totalAssets > 0 ? (c.revenue * ann) / c.totalAssets : null;
  const dso = c.revenue > 0 && bs.accountsReceivable > 0 ? (bs.accountsReceivable / c.revenue) * periodDays : null;
  const dio = c.cogs > 0 && bs.inventory > 0 ? (bs.inventory / c.cogs) * periodDays : null;

  const cashConversion = c.netIncome > 0 ? (c.operatingCashFlow / c.netIncome) * 100 : null;
  const fcfMargin = c.revenue > 0 ? (c.freeCashFlow / c.revenue) * 100 : null;
  const ocfRatio = c.totalCurrentLiabilities > 0 ? c.operatingCashFlow / c.totalCurrentLiabilities : null;

  const buildDim = (
    id: HealthDimensionScore['id'],
    name: string,
    weight: number,
    methodology: string,
    components: HealthDimensionComponent[]
  ): HealthDimensionScore => {
    const scored = components.filter((comp) => comp.score !== null);
    const dimScore =
      scored.length > 0
        ? Math.round(scored.reduce((s, comp) => s + (comp.score ?? 0), 0) / scored.length)
        : null;

    let observation = 'Insufficient underlying statement figures to evaluate this dimension.';
    if (dimScore !== null) {
      if (dimScore >= 80) {
        observation = `Strong ${name.toLowerCase()} relative to ${bench.name} benchmarks across ${scored.length} measured metrics.`;
      } else if (dimScore >= 60) {
        observation = `Satisfactory ${name.toLowerCase()}, though select indicators sit near sector median thresholds.`;
      } else {
        observation = `Pressured ${name.toLowerCase()} profile; weaker component metrics warrant management review.`;
      }
    }

    return {
      id,
      name,
      weight,
      score: dimScore,
      methodology,
      availableMetrics: scored.length,
      totalMetrics: components.length,
      components,
      observation,
    };
  };

  const profitComps: HealthDimensionComponent[] = [
    {
      metricId: 'grossMargin',
      label: 'Gross Profit Margin',
      rawValue: grossMargin,
      formattedValue: grossMargin !== null ? `${grossMargin.toFixed(1)}%` : 'Insufficient Data',
      benchmarkRange: `${bench.grossMargin[0]}% – ${bench.grossMargin[1]}%+`,
      score: scoreHigherBetter(grossMargin, bench.grossMargin[0], bench.grossMargin[1]),
      formula: '(Revenue - COGS) / Revenue',
      status: 'insufficient',
    },
    {
      metricId: 'operatingMargin',
      label: 'Operating Margin (EBIT)',
      rawValue: operatingMargin,
      formattedValue: operatingMargin !== null ? `${operatingMargin.toFixed(1)}%` : 'Insufficient Data',
      benchmarkRange: `${bench.operatingMargin[0]}% – ${bench.operatingMargin[1]}%+`,
      score: scoreHigherBetter(operatingMargin, bench.operatingMargin[0], bench.operatingMargin[1]),
      formula: 'EBIT / Revenue',
      status: 'insufficient',
    },
    {
      metricId: 'netMargin',
      label: 'Net Profit Margin',
      rawValue: netMargin,
      formattedValue: netMargin !== null ? `${netMargin.toFixed(1)}%` : 'Insufficient Data',
      benchmarkRange: `${bench.netMargin[0]}% – ${bench.netMargin[1]}%+`,
      score: scoreHigherBetter(netMargin, bench.netMargin[0], bench.netMargin[1]),
      formula: 'Net Income / Revenue',
      status: 'insufficient',
    },
    {
      metricId: 'roe',
      label: 'Annualized Return on Equity',
      rawValue: annRoe,
      formattedValue: annRoe !== null ? `${annRoe.toFixed(1)}%` : 'Insufficient Data',
      benchmarkRange: `${bench.roe[0]}% – ${bench.roe[1]}%+`,
      score: scoreHigherBetter(annRoe, bench.roe[0], bench.roe[1]),
      formula: `(Net Income × ${ann}) / Equity`,
      status: 'insufficient',
    },
  ];
  profitComps.forEach((x) => (x.status = componentStatus(x.score)));

  const liqComps: HealthDimensionComponent[] = [
    {
      metricId: 'currentRatio',
      label: 'Current Ratio',
      rawValue: currentRatio,
      formattedValue: currentRatio !== null ? `${currentRatio.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `${bench.currentRatio[0]}x – ${bench.currentRatio[1]}x+`,
      score: scoreHigherBetter(currentRatio, bench.currentRatio[0], bench.currentRatio[1]),
      formula: 'Current Assets / Current Liabilities',
      status: 'insufficient',
    },
    {
      metricId: 'quickRatio',
      label: 'Quick Ratio (Acid-Test)',
      rawValue: quickRatio,
      formattedValue: quickRatio !== null ? `${quickRatio.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `${bench.quickRatio[0]}x – ${bench.quickRatio[1]}x+`,
      score: scoreHigherBetter(quickRatio, bench.quickRatio[0], bench.quickRatio[1]),
      formula: '(Current Assets - Inventory) / Current Liabilities',
      status: 'insufficient',
    },
    {
      metricId: 'cashRatio',
      label: 'Cash Ratio',
      rawValue: cashRatio,
      formattedValue: cashRatio !== null ? `${cashRatio.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `${bench.cashRatio[0]}x – ${bench.cashRatio[1]}x+`,
      score: scoreHigherBetter(cashRatio, bench.cashRatio[0], bench.cashRatio[1]),
      formula: 'Cash & Equivalents / Current Liabilities',
      status: 'insufficient',
    },
  ];
  liqComps.forEach((x) => (x.status = componentStatus(x.score)));

  const solvComps: HealthDimensionComponent[] = [
    {
      metricId: 'debtToEquity',
      label: 'Debt-to-Equity Ratio',
      rawValue: debtToEquity,
      formattedValue: debtToEquity !== null ? `${debtToEquity.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `<= ${bench.debtToEquity[0]}x (Watch > ${bench.debtToEquity[1]}x)`,
      score: scoreLowerBetter(debtToEquity, bench.debtToEquity[0], bench.debtToEquity[1]),
      formula: 'Total Debt / Total Equity',
      status: 'insufficient',
    },
    {
      metricId: 'debtToAssets',
      label: 'Debt-to-Assets Ratio',
      rawValue: debtToAssets,
      formattedValue: debtToAssets !== null ? `${debtToAssets.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `<= ${bench.debtToAssets[0]}x (Watch > ${bench.debtToAssets[1]}x)`,
      score: scoreLowerBetter(debtToAssets, bench.debtToAssets[0], bench.debtToAssets[1]),
      formula: 'Total Debt / Total Assets',
      status: 'insufficient',
    },
    {
      metricId: 'interestCoverage',
      label: 'Interest Coverage Ratio',
      rawValue: interestCoverage,
      formattedValue: interestCoverage !== null ? `${interestCoverage.toFixed(2)}x` : 'N/A (Zero Interest)',
      benchmarkRange: `>= ${bench.interestCoverage[0]}x (Watch < ${bench.interestCoverage[1]}x)`,
      score: scoreHigherBetter(interestCoverage, bench.interestCoverage[1], bench.interestCoverage[0]),
      formula: 'EBIT / Interest Expense',
      status: 'insufficient',
    },
  ];
  solvComps.forEach((x) => (x.status = componentStatus(x.score)));

  const effComps: HealthDimensionComponent[] = [
    {
      metricId: 'assetTurnover',
      label: 'Annualized Asset Turnover',
      rawValue: annAssetTurnover,
      formattedValue: annAssetTurnover !== null ? `${annAssetTurnover.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `${bench.assetTurnover[0]}x – ${bench.assetTurnover[1]}x+`,
      score: scoreHigherBetter(annAssetTurnover, bench.assetTurnover[0], bench.assetTurnover[1]),
      formula: `(Revenue × ${ann}) / Total Assets`,
      status: 'insufficient',
    },
    {
      metricId: 'dso',
      label: 'Receivables Collection (DSO)',
      rawValue: dso,
      formattedValue: dso !== null ? `${dso.toFixed(0)} days` : 'Insufficient Data',
      benchmarkRange: `<= ${bench.dsoDays[0]}d (Watch > ${bench.dsoDays[1]}d)`,
      score: scoreLowerBetter(dso, bench.dsoDays[0], bench.dsoDays[1]),
      formula: `(Accounts Receivable / Revenue) × ${periodDays}`,
      status: 'insufficient',
    },
    {
      metricId: 'dio',
      label: 'Inventory Holding (DIO)',
      rawValue: dio,
      formattedValue: dio !== null ? `${dio.toFixed(0)} days` : 'N/A (No Inventory)',
      benchmarkRange: '<= 75d (Watch > 110d)',
      score: scoreLowerBetter(dio, 75, 110),
      formula: `(Inventory / COGS) × ${periodDays}`,
      status: 'insufficient',
    },
  ];
  effComps.forEach((x) => (x.status = componentStatus(x.score)));

  const cfComps: HealthDimensionComponent[] = [
    {
      metricId: 'cashConversion',
      label: 'Cash Conversion (OCF / NI)',
      rawValue: cashConversion,
      formattedValue: cashConversion !== null ? `${cashConversion.toFixed(1)}%` : 'Insufficient Data',
      benchmarkRange: `${bench.cashConversion[1]}% – ${bench.cashConversion[0]}%+`,
      score: scoreHigherBetter(cashConversion, bench.cashConversion[1], bench.cashConversion[0]),
      formula: '(Operating Cash Flow / Net Income) × 100',
      status: 'insufficient',
    },
    {
      metricId: 'fcfMargin',
      label: 'Free Cash Flow Margin',
      rawValue: fcfMargin,
      formattedValue: fcfMargin !== null ? `${fcfMargin.toFixed(1)}%` : 'Insufficient Data',
      benchmarkRange: `${bench.fcfMargin[1]}% – ${bench.fcfMargin[0]}%+`,
      score: scoreHigherBetter(fcfMargin, bench.fcfMargin[1], bench.fcfMargin[0]),
      formula: '(OCF - CapEx) / Revenue',
      status: 'insufficient',
    },
    {
      metricId: 'ocfRatio',
      label: 'OCF / Current Liabilities',
      rawValue: ocfRatio,
      formattedValue: ocfRatio !== null ? `${ocfRatio.toFixed(2)}x` : 'Insufficient Data',
      benchmarkRange: `${bench.ocfRatio[1]}x – ${bench.ocfRatio[0]}x+`,
      score: scoreHigherBetter(ocfRatio, bench.ocfRatio[1], bench.ocfRatio[0]),
      formula: 'Operating Cash Flow / Current Liabilities',
      status: 'insufficient',
    },
  ];
  cfComps.forEach((x) => (x.status = componentStatus(x.score)));

  const dimensions: HealthDimensionScore[] = [
    buildDim(
      'profitability',
      'Profitability',
      25,
      'Equal-weighted score of Gross Margin, Operating Margin, Net Margin, and Annualized ROE benchmarked against sector norms; missing components excluded rather than zeroed.',
      profitComps
    ),
    buildDim(
      'liquidity',
      'Liquidity',
      20,
      'Equal-weighted score of Current Ratio, Quick Ratio, and Cash Ratio evaluating 12-month short-term obligation coverage.',
      liqComps
    ),
    buildDim(
      'solvency',
      'Solvency & Leverage',
      20,
      'Evaluates Debt-to-Equity, Debt-to-Assets, and Interest Coverage; inverse-scored on leverage ratios so lower debt carries higher score.',
      solvComps
    ),
    buildDim(
      'efficiency',
      'Operational Efficiency',
      15,
      'Evaluates Asset Turnover, Days Sales Outstanding (DSO), and Days Inventory Outstanding (DIO) where applicable.',
      effComps
    ),
    buildDim(
      'cashFlowQuality',
      'Cash Flow Quality',
      20,
      'Evaluates OCF-to-Net Income conversion, Free Cash Flow Margin (OCF - CapEx), and OCF coverage of current liabilities.',
      cfComps
    ),
  ];

  const validDims = dimensions.filter((d) => d.score !== null);
  const totalWeightAvailable = validDims.reduce((s, d) => s + d.weight, 0);

  const totalComponents = dimensions.reduce((s, d) => s + d.totalMetrics, 0);
  const availableComponents = dimensions.reduce((s, d) => s + d.availableMetrics, 0);
  const completenessPct = Math.round((availableComponents / totalComponents) * 100);

  // Require at least 3 dimensions and >= 45% metric coverage to issue an overall composite score
  const overallScore =
    validDims.length >= 3 && totalWeightAvailable > 0 && completenessPct >= 45
      ? Math.round(
          validDims.reduce((s, d) => s + (d.score ?? 0) * (d.weight / totalWeightAvailable), 0)
        )
      : null;

  return {
    overallScore,
    dimensions,
    availableDimensions: validDims.length,
    completenessPct,
  };
}

export function computeHealthScoreReport(
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  selectedIndex: number
): HealthScoreReport {
  const bench = resolveIndustryProfile(profile.industry);
  const safeIdx = Math.max(0, Math.min(selectedIndex, periods.length - 1));
  const activePeriod = periods[safeIdx] ?? periods[0];

  if (!activePeriod) {
    return {
      overallScore: null,
      ratingLabel: 'Insufficient Data',
      industryProfileName: bench.name,
      benchmarkSourceNote: `Sector model: ${bench.name}`,
      availableDimensions: 0,
      totalDimensions: 5,
      completenessPct: 0,
      dimensions: [],
      strengths: [],
      weaknesses: [],
      actionableObservations: ['Add or import at least one financial statement period to compute a Health Score.'],
      historicalScores: [],
      disclaimer:
        'Analytical indicator computed strictly from disclosed statement ratios. Not investment, credit, or audit advice.',
    };
  }

  const current = computeHealthForPeriod(profile, activePeriod, bench);
  const historicalScores = periods.map((p) => ({
    periodLabel: p.label,
    score: computeHealthForPeriod(profile, p, bench).overallScore,
  }));

  let ratingLabel: HealthScoreReport['ratingLabel'] = 'Insufficient Data';
  if (current.overallScore !== null) {
    if (current.overallScore >= 80) ratingLabel = 'Strong Financial Health';
    else if (current.overallScore >= 65) ratingLabel = 'Satisfactory';
    else if (current.overallScore >= 45) ratingLabel = 'Watch / Moderate Risk';
    else ratingLabel = 'Elevated Financial Risk';
  }

  const allComponents = current.dimensions.flatMap((d) => d.components);
  const strengths = allComponents
    .filter((c) => c.status === 'strong')
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 4)
    .map((c) => `${c.label} at ${c.formattedValue} exceeds ${bench.name} target (${c.benchmarkRange}).`);

  const weaknesses = allComponents
    .filter((c) => c.status === 'weak')
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, 4)
    .map((c) => `${c.label} at ${c.formattedValue} trails sector threshold (${c.benchmarkRange}).`);

  const actionableObservations: string[] = [];
  if (current.completenessPct < 100) {
    actionableObservations.push(
      `Score is calculated across ${current.completenessPct}% of core indicators (${current.availableDimensions}/5 dimensions populated). Missing ratios are excluded rather than penalized as zero.`
    );
  }
  const cfDim = current.dimensions.find((d) => d.id === 'cashFlowQuality');
  if (cfDim && cfDim.score !== null && cfDim.score < 60) {
    actionableObservations.push(
      'Investigate working capital cash absorption (receivables, inventory, payables timing) and capital expenditure pacing to strengthen Free Cash Flow conversion.'
    );
  }
  const solvDim = current.dimensions.find((d) => d.id === 'solvency');
  if (solvDim && solvDim.score !== null && solvDim.score < 60) {
    actionableObservations.push(
      'Review debt maturity schedule and EBIT interest coverage headroom; prioritize deleveraging or refinancing high-cost debt.'
    );
  }
  if (actionableObservations.length === 0 && current.overallScore !== null) {
    actionableObservations.push(
      'Financial indicators are balanced across profitability, liquidity, and solvency; monitor quarter-over-quarter cash conversion stability.'
    );
  }

  return {
    overallScore: current.overallScore,
    ratingLabel,
    industryProfileName: bench.name,
    benchmarkSourceNote: `Evaluated using Corp Sight ${bench.name} ratio calibration profile (disclosed thresholds per metric).`,
    availableDimensions: current.availableDimensions,
    totalDimensions: 5,
    completenessPct: current.completenessPct,
    dimensions: current.dimensions,
    strengths,
    weaknesses,
    actionableObservations,
    historicalScores,
    disclaimer:
      'Analytical indicator calculated strictly from available statement figures. Missing data is never scored as zero. Not an investment recommendation.',
  };
}

// =========================================================================
// AUTOMATED FINANCIAL RED FLAG DETECTION (12 RISK VECTORS)
// =========================================================================

export function detectFinancialRedFlags(
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  selectedIndex: number
): RedFlagIndicator[] {
  const safeIdx = Math.max(0, Math.min(selectedIndex, periods.length - 1));
  const currP = periods[safeIdx];
  if (!currP) return [];
  const prevP = safeIdx > 0 ? periods[safeIdx - 1] : null;

  const currC = computeStatements(currP);
  const prevC = prevP ? computeStatements(prevP) : null;
  const ann = getAnnualizationFactor(currP, profile);
  const periodDays = ann === 1 ? 365 : 91.25;
  const flags: RedFlagIndicator[] = [];

  const money = (n: number) => formatMoney(n, profile.currency, profile.scale);

  // 1. Revenue growth without corresponding OCF growth
  if (prevC && prevC.revenue > 0 && currC.revenue > prevC.revenue) {
    const revGrowth = ((currC.revenue - prevC.revenue) / prevC.revenue) * 100;
    const ocfGrowth =
      prevC.operatingCashFlow !== 0
        ? ((currC.operatingCashFlow - prevC.operatingCashFlow) / Math.abs(prevC.operatingCashFlow)) * 100
        : null;
    if (revGrowth >= 5 && (currC.operatingCashFlow < prevC.operatingCashFlow || (ocfGrowth !== null && revGrowth - ocfGrowth >= 15))) {
      const gap = ocfGrowth !== null ? revGrowth - ocfGrowth : revGrowth;
      flags.push({
        id: 'rf-rev-ocf-divergence',
        title: 'Revenue Expansion Diverging from Operating Cash Flow',
        category: 'cash_flow',
        severity: gap >= 30 || currC.operatingCashFlow < 0 ? 'high' : 'moderate',
        relevantFigures: `Revenue: ${money(currC.revenue)} (+${revGrowth.toFixed(1)}%) | OCF: ${money(currC.operatingCashFlow)}`,
        historicalComparison: `Prior period (${prevP!.label}): Revenue ${money(prevC.revenue)}, OCF ${money(prevC.operatingCashFlow)}`,
        thresholdMethodology: 'Triggered when Revenue grows >= 5% while OCF declines or lags Revenue growth by >= 15 percentage points.',
        explanation:
          'Top-line sales expanded compared to the prior period, but cash generated from operations declined or trailed growth materially.',
        implications:
          'May indicate aggressive credit sales, slower customer collections, inventory buildup, or non-cash revenue recognition timing differences.',
        auditProcedures: [
          'Reconcile revenue recognition cut-off around period-end.',
          'Review accounts receivable aging schedule and bad debt allowance adequacy.',
          'Trace working capital cash outflow components in the indirect Cash Flow Statement.',
        ],
      });
    }
  }

  // 2. Deteriorating Gross Profit Margin
  if (currC.revenue > 0 && prevC && prevC.revenue > 0) {
    const currGm = (currC.grossProfit / currC.revenue) * 100;
    const prevGm = (prevC.grossProfit / prevC.revenue) * 100;
    const gmDrop = prevGm - currGm;
    if (gmDrop >= 2.0) {
      flags.push({
        id: 'rf-gross-margin-drop',
        title: 'Gross Profit Margin Compression',
        category: 'margins',
        severity: gmDrop >= 6.0 ? 'high' : 'moderate',
        relevantFigures: `Gross Margin: ${currGm.toFixed(1)}% (Gross Profit ${money(currC.grossProfit)})`,
        historicalComparison: `Down ${gmDrop.toFixed(1)} pp from ${prevGm.toFixed(1)}% in ${prevP!.label}`,
        thresholdMethodology: 'Moderate >= 2.0 pp contraction; High >= 6.0 pp contraction vs prior period.',
        explanation:
          'Direct production or service delivery costs grew faster than sales revenue, compressing unit-level profitability.',
        implications:
          'Could reflect supplier input inflation, discounting pressure, unfavorable product mix, or unabsorbed fixed overhead.',
        auditProcedures: [
          'Inspect unit cost variance and raw material/COGS purchase price movements.',
          'Review pricing discounts, rebates, and sales returns by customer tier.',
        ],
      });
    }
  }

  // 3. Increasing Receivable Days (DSO)
  if (currC.revenue > 0 && prevC && prevC.revenue > 0 && currP.balanceSheet.accountsReceivable > 0) {
    const currDso = (currP.balanceSheet.accountsReceivable / currC.revenue) * periodDays;
    const prevDso = (prevP!.balanceSheet.accountsReceivable / prevC.revenue) * periodDays;
    const dsoDelta = currDso - prevDso;
    if (dsoDelta >= 7 || currDso > 90) {
      flags.push({
        id: 'rf-dso-increase',
        title: 'Lengthening Receivables Collection Cycle (DSO)',
        category: 'working_capital',
        severity: currDso > 110 || dsoDelta >= 18 ? 'high' : 'moderate',
        relevantFigures: `AR: ${money(currP.balanceSheet.accountsReceivable)} | Est. DSO: ${currDso.toFixed(0)} days`,
        historicalComparison: `Prior ${prevP!.label} DSO: ${prevDso.toFixed(0)} days (${dsoDelta >= 0 ? '+' : ''}${dsoDelta.toFixed(0)}d change)`,
        thresholdMethodology: 'Triggered when DSO widens by >= 7 days or exceeds 90 days.',
        explanation:
          'Trade receivables are taking longer to convert into cash relative to sales volume.',
        implications:
          'Increases working capital lock-up and elevates credit default or write-off risk on aging customer balances.',
        auditProcedures: [
          'Examine AR aging buckets > 90 days and post-period cash collections.',
          'Test top customer balances via independent confirmations and review credit limit overrides.',
        ],
      });
    }
  }

  // 4. Increasing Inventory Days (DIO)
  if (currC.cogs > 0 && prevC && prevC.cogs > 0 && currP.balanceSheet.inventory > 0) {
    const currDio = (currP.balanceSheet.inventory / currC.cogs) * periodDays;
    const prevDio = (prevP!.balanceSheet.inventory / prevC.cogs) * periodDays;
    const dioDelta = currDio - prevDio;
    if (dioDelta >= 10 || currDio > 120) {
      flags.push({
        id: 'rf-dio-increase',
        title: 'Elevated or Rising Inventory Holding Days (DIO)',
        category: 'working_capital',
        severity: currDio > 150 || dioDelta >= 25 ? 'high' : 'moderate',
        relevantFigures: `Inventory: ${money(currP.balanceSheet.inventory)} | Est. DIO: ${currDio.toFixed(0)} days`,
        historicalComparison: `Prior ${prevP!.label} DIO: ${prevDio.toFixed(0)} days (${dioDelta >= 0 ? '+' : ''}${dioDelta.toFixed(0)}d change)`,
        thresholdMethodology: 'Triggered when DIO rises >= 10 days or exceeds 120 days.',
        explanation:
          'Inventory is turning over more slowly relative to Cost of Goods Sold.',
        implications:
          'Signals potential slow-moving or obsolete stock, over-procurement, or softer demand than forecasted.',
        auditProcedures: [
          'Review slow-moving/obsolete inventory aging and NRV (Lower of Cost or Net Realizable Value) testing.',
          'Verify physical inventory count reconciliations and standard cost variance allocations.',
        ],
      });
    }
  }

  // 5. Deteriorating Current & Quick Ratios
  if (currC.totalCurrentLiabilities > 0) {
    const currCr = currC.totalCurrentAssets / currC.totalCurrentLiabilities;
    const currQr = (currC.totalCurrentAssets - currP.balanceSheet.inventory) / currC.totalCurrentLiabilities;
    const prevCr =
      prevC && prevC.totalCurrentLiabilities > 0
        ? prevC.totalCurrentAssets / prevC.totalCurrentLiabilities
        : null;
    if (currCr < 1.1 || currQr < 0.8 || (prevCr !== null && prevCr - currCr >= 0.25)) {
      flags.push({
        id: 'rf-liquidity-strain',
        title: 'Tight Short-Term Liquidity Coverage',
        category: 'liquidity',
        severity: currCr < 0.9 || currQr < 0.6 ? 'critical' : currCr < 1.05 ? 'high' : 'moderate',
        relevantFigures: `Current Ratio: ${currCr.toFixed(2)}x | Quick Ratio: ${currQr.toFixed(2)}x`,
        historicalComparison: prevCr !== null ? `Prior Current Ratio: ${prevCr.toFixed(2)}x` : 'Single-period assessment',
        thresholdMethodology: 'Critical < 0.90x Current Ratio; High < 1.05x; Moderate if Quick < 0.80x or >= 0.25x decline.',
        explanation:
          'Short-term liquid assets provide narrow coverage against liabilities due within 12 months.',
        implications:
          'Tightens supplier payment flexibility and exposes the business to refinancing or working capital strain.',
        auditProcedures: [
          'Verify short-term debt maturities, undrawn credit facilities, and bank covenant headroom.',
          'Review 13-week rolling cash flow forecast and subsequent debt service capacity.',
        ],
      });
    }
  }

  // 6. Increasing or Elevated Debt-to-Equity
  if (currC.totalEquity > 0) {
    const currDe = currC.totalDebt / currC.totalEquity;
    const prevDe = prevC && prevC.totalEquity > 0 ? prevC.totalDebt / prevC.totalEquity : null;
    if (currDe > 1.8 || (prevDe !== null && currDe - prevDe >= 0.25)) {
      flags.push({
        id: 'rf-leverage-rise',
        title: 'Elevated or Rising Debt-to-Equity Leverage',
        category: 'leverage',
        severity: currDe > 2.8 ? 'critical' : currDe > 1.8 ? 'high' : 'moderate',
        relevantFigures: `Debt-to-Equity: ${currDe.toFixed(2)}x | Total Debt: ${money(currC.totalDebt)}`,
        historicalComparison: prevDe !== null ? `Prior ${prevP!.label}: ${prevDe.toFixed(2)}x` : 'Current capital structure snapshot',
        thresholdMethodology: 'Critical > 2.80x; High > 1.80x; Moderate if D/E increased >= 0.25x vs prior period.',
        explanation:
          'Debt obligations represent a growing or substantial share relative to shareholders equity.',
        implications:
          'Amplifies earnings volatility, interest burden, and sensitivity to refinancing interest rates.',
        auditProcedures: [
          'Inspect debt agreements for leverage covenants, cross-default clauses, and pledged collateral.',
          'Confirm off-balance-sheet lease or guarantee commitments.',
        ],
      });
    }
  }

  // 7. Declining or Thin Interest Coverage
  if (currP.incomeStatement.interestExpense > 0) {
    const currIc = currC.ebit / currP.incomeStatement.interestExpense;
    const prevIc =
      prevP && prevP.incomeStatement.interestExpense > 0 && prevC
        ? prevC.ebit / prevP.incomeStatement.interestExpense
        : null;
    if (currIc < 2.5 || (prevIc !== null && prevIc - currIc >= 1.5 && currIc < 5)) {
      flags.push({
        id: 'rf-interest-coverage',
        title: 'Thin or Weakening Interest Coverage Headroom',
        category: 'leverage',
        severity: currIc < 1.2 ? 'critical' : currIc < 2.0 ? 'high' : 'moderate',
        relevantFigures: `Interest Coverage: ${currIc.toFixed(2)}x (EBIT ${money(currC.ebit)} / Interest ${money(currP.incomeStatement.interestExpense)})`,
        historicalComparison: prevIc !== null ? `Prior ${prevP!.label}: ${prevIc.toFixed(2)}x` : 'Single-period snapshot',
        thresholdMethodology: 'Critical < 1.2x; High < 2.0x; Moderate < 2.5x or >= 1.5x drop below 5.0x.',
        explanation:
          'Operating earnings cushion relative to periodic interest expense is narrow or shrinking.',
        implications:
          'Small downturns in operating profit could impair scheduled debt service coverage.',
        auditProcedures: [
          'Verify completeness of accrued interest and capitalized borrowing costs.',
          'Run stress sensitivity on EBIT against variable-rate debt exposure.',
        ],
      });
    }
  }

  // 8. Persistent Negative Operating Cash Flow
  const negOcfCount = periods.slice(0, safeIdx + 1).filter((p) => computeStatements(p).operatingCashFlow < 0).length;
  if (currC.operatingCashFlow < 0) {
    flags.push({
      id: 'rf-negative-ocf',
      title: negOcfCount >= 2 ? 'Persistent Negative Operating Cash Flow' : 'Negative Operating Cash Flow',
      category: 'cash_flow',
      severity: negOcfCount >= 2 ? 'critical' : 'high',
      relevantFigures: `OCF: ${money(currC.operatingCashFlow)} | FCF: ${money(currC.freeCashFlow)}`,
      historicalComparison: `${negOcfCount} of ${safeIdx + 1} recorded periods show negative OCF`,
      thresholdMethodology: 'High on single-period negative OCF; Critical when >= 2 periods record negative OCF.',
      explanation:
        'Core business operations consumed cash rather than generating net cash inflows.',
      implications:
        'Operations require external financing or cash reserve drawdowns to fund ongoing expenses and CapEx.',
      auditProcedures: [
        'Assess going-concern cash runway and liquidity contingency plans.',
        'Separate structural operating losses from one-time working capital timing effects.',
      ],
    });
  }

  // 9. Net Profit Without Corresponding Cash Generation
  if (currC.netIncome > 0 && currC.operatingCashFlow < currC.netIncome * 0.65) {
    const convPct = (currC.operatingCashFlow / currC.netIncome) * 100;
    flags.push({
      id: 'rf-earnings-quality',
      title: 'Low Cash Conversion of Accounting Net Profit',
      category: 'earnings',
      severity: convPct < 40 ? 'high' : 'moderate',
      relevantFigures: `Net Income: ${money(currC.netIncome)} | OCF: ${money(currC.operatingCashFlow)} (${convPct.toFixed(0)}% conversion)`,
      historicalComparison:
        prevC && prevC.netIncome > 0
          ? `Prior cash conversion: ${((prevC.operatingCashFlow / prevC.netIncome) * 100).toFixed(0)}%`
          : 'Benchmark target >= 90%',
      thresholdMethodology: 'Moderate when OCF < 65% of positive Net Income; High when < 40%.',
      explanation:
        'Reported accounting earnings are converting poorly into operating cash inflows.',
      implications:
        'Higher accrual component in earnings reduces cash available for debt reduction, CapEx, or dividends.',
      auditProcedures: [
        'Examine non-cash accrual adjustments and working capital bridge items.',
        'Inspect accrued revenue / unbilled receivables vs cash collections.',
      ],
    });
  }

  // 10. Significant Working Capital Swings
  if (prevC && currC.revenue > 0) {
    const nwcDelta = currC.netWorkingCapital - prevC.netWorkingCapital;
    const pctOfRev = (Math.abs(nwcDelta) / currC.revenue) * 100;
    if (pctOfRev >= 15) {
      flags.push({
        id: 'rf-nwc-swing',
        title: 'Material Working Capital Movement',
        category: 'working_capital',
        severity: pctOfRev >= 30 ? 'high' : 'low',
        relevantFigures: `NWC: ${money(currC.netWorkingCapital)} (Change ${nwcDelta >= 0 ? '+' : ''}${money(nwcDelta)}, ${pctOfRev.toFixed(1)}% of Rev)`,
        historicalComparison: `Prior ${prevP!.label} NWC: ${money(prevC.netWorkingCapital)}`,
        thresholdMethodology: 'Low >= 15% of period revenue; High >= 30% of period revenue.',
        explanation:
          'Net Working Capital shifted substantially relative to operating scale, affecting period liquidity.',
        implications:
          'Large swings can distort short-term Free Cash Flow and warrant checking seasonality or balance reclassifications.',
        auditProcedures: [
          'Verify classification consistency between current and non-current assets/liabilities.',
          'Review quarter-end supplier payment deferrals or customer collection timing.',
        ],
      });
    }
  }

  // 11. Unusual Line-Item Movements
  if (prevP && prevC) {
    const checks: { name: string; curr: number; prev: number }[] = [
      { name: 'General & Administrative Expense', curr: currP.incomeStatement.gaExpense, prev: prevP.incomeStatement.gaExpense },
      { name: 'Other Current Assets', curr: currP.balanceSheet.otherCurrentAssets, prev: prevP.balanceSheet.otherCurrentAssets },
      { name: 'Intangible Assets', curr: currP.balanceSheet.intangibleAssets, prev: prevP.balanceSheet.intangibleAssets },
      { name: 'Other Current Liabilities', curr: currP.balanceSheet.otherCurrentLiabilities, prev: prevP.balanceSheet.otherCurrentLiabilities },
    ];
    const jumps = checks
      .filter((ch) => Math.abs(ch.prev) > 1 && Math.abs((ch.curr - ch.prev) / ch.prev) >= 0.35)
      .map((ch) => {
        const pct = ((ch.curr - ch.prev) / Math.abs(ch.prev)) * 100;
        return `${ch.name} (${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%)`;
      });

    if (jumps.length > 0) {
      flags.push({
        id: 'rf-line-item-jump',
        title: 'Unusual Period-over-Period Line-Item Variance',
        category: 'anomaly',
        severity: jumps.length >= 2 ? 'moderate' : 'low',
        relevantFigures: jumps.join(' · '),
        historicalComparison: `Compared against ${prevP.label} (>= 35% swing threshold)`,
        thresholdMethodology: 'Flagged when non-trivial statement line items shift by >= 35% in one period.',
        explanation:
          'One or more supporting balance sheet or overhead lines experienced a pronounced period-over-period movement.',
        implications:
          'Could stem from legitimate M&A, policy reclassifications, one-off charges, or data-mapping errors—not necessarily a misstatement.',
        auditProcedures: [
          'Inspect general ledger sub-ledger detail for the flagged account(s).',
          'Confirm whether movement reflects one-time non-recurring events vs recurring run-rate shifts.',
        ],
      });
    }
  }

  // 12. Recurring Losses or Negative Equity
  const lossCount = periods.slice(0, safeIdx + 1).filter((p) => computeStatements(p).netIncome < 0).length;
  if (currC.totalEquity <= 0 || lossCount >= 2 || currC.netIncome < 0) {
    flags.push({
      id: 'rf-losses-equity',
      title:
        currC.totalEquity <= 0
          ? 'Negative or Zero Shareholders Equity'
          : lossCount >= 2
          ? 'Recurring Net Losses Across Periods'
          : 'Net Operating Loss in Active Period',
      category: 'earnings',
      severity: currC.totalEquity <= 0 ? 'critical' : lossCount >= 2 ? 'high' : 'moderate',
      relevantFigures: `Net Income: ${money(currC.netIncome)} | Shareholders Equity: ${money(currC.totalEquity)}`,
      historicalComparison: `${lossCount} of ${safeIdx + 1} period(s) recorded net losses`,
      thresholdMethodology: 'Critical if Equity <= 0; High if >= 2 loss periods; Moderate for single-period loss.',
      explanation:
        currC.totalEquity <= 0
          ? 'Total liabilities equal or exceed total assets, leaving negative accounting book equity.'
          : 'Bottom-line profitability is negative, eroding retained earnings over time.',
      implications:
        'Constrains borrowing capacity, dividend eligibility, and long-term capital resilience unless reversed or recapitalized.',
      auditProcedures: [
        'Review management turnaround plan, cost structure breakeven, and capital injection commitments.',
        'Test long-lived assets and goodwill for impairment indicators.',
      ],
    });
  }

  return flags;
}

// =========================================================================
// DATA TRANSPARENCY & RELIABILITY VALIDATION ENGINE
// =========================================================================

export function validateFinancialDataset(
  profile: CompanyProfile,
  periods: FinancialPeriod[]
): DataReliabilityReport {
  const issues: ValidationIssue[] = [];
  const isSampleData =
    !profile.provenance || profile.provenance.sourceType === 'sample_preset';

  let checksPassed = 0;
  const totalChecks = 6;

  // 1. Sample vs Verified Data Disclosure
  if (isSampleData) {
    issues.push({
      id: 'val-sample',
      severity: 'info',
      title: 'Illustrative Sample Dataset Active',
      detail:
        'Displayed figures come from a built-in reference preset for demonstration. Upload your company Excel/CSV statements or Trial Balance before relying on decisions.',
    });
  } else {
    checksPassed++;
  }

  // 2. Duplicate Period Labels
  const seenLabels = new Set<string>();
  const dupLabels: string[] = [];
  for (const p of periods) {
    const key = p.label.trim().toLowerCase();
    if (seenLabels.has(key)) dupLabels.push(p.label);
    seenLabels.add(key);
  }
  if (dupLabels.length > 0) {
    issues.push({
      id: 'val-dup-periods',
      severity: 'warning',
      title: 'Duplicate Reporting Period Labels',
      detail: `Duplicate period labels detected (${dupLabels.join(', ')}). Historical growth and YoY comparisons require unique period labels.`,
    });
  } else {
    checksPassed++;
  }

  // 3. Missing / Zero Core Figures
  const incompletePeriods = periods.filter((p) => {
    const c = computeStatements(p);
    return p.incomeStatement.revenue === 0 && c.totalAssets === 0;
  });
  if (incompletePeriods.length > 0) {
    issues.push({
      id: 'val-empty-periods',
      severity: 'error',
      title: 'Missing Core Financial Figures',
      detail: `${incompletePeriods.map((p) => p.label).join(', ')} show zero Revenue and zero Total Assets. Missing metrics are reported as Insufficient Data rather than zero.`,
    });
  } else {
    checksPassed++;
  }

  // 4. Sign Convention Consistency
  const signIssues = periods.filter(
    (p) =>
      p.incomeStatement.revenue < 0 ||
      p.incomeStatement.cogs < 0 ||
      p.balanceSheet.cashAndEquivalents < 0
  );
  if (signIssues.length > 0) {
    issues.push({
      id: 'val-sign',
      severity: 'warning',
      title: 'Sign Convention Anomaly Detected',
      detail: `Negative values entered for Revenue, COGS, or Cash in ${signIssues.map((p) => p.label).join(', ')}. Verify sign conventions in Financial Statements.`,
    });
  } else {
    checksPassed++;
  }

  // 5. Balance Sheet Equation Reconciliation (Assets = Liabilities + Equity)
  const unbalancedBS = periods
    .map((p) => ({ p, c: computeStatements(p) }))
    .filter((x) => !x.c.isBalanced);
  if (unbalancedBS.length > 0) {
    issues.push({
      id: 'val-bs-imbalance',
      severity: 'error',
      title: 'Balance Sheet Reconciliation Variance',
      detail: unbalancedBS
        .map((x) => `${x.p.label}: Δ ${x.c.balanceCheckDelta.toFixed(2)}`)
        .join(' | '),
    });
  } else {
    checksPassed++;
  }

  // 6. Cash Flow to Balance Sheet Ending Cash Reconciliation
  const cashGaps = periods
    .map((p) => {
      const c = computeStatements(p);
      const diff = Number((c.endingCash - p.balanceSheet.cashAndEquivalents).toFixed(2));
      return { label: p.label, diff };
    })
    .filter((x) => Math.abs(x.diff) > 0.5);
  if (cashGaps.length > 0) {
    issues.push({
      id: 'val-cf-cash-gap',
      severity: 'warning',
      title: 'Ending Cash Flow vs. Balance Sheet Cash Variance',
      detail: cashGaps.map((x) => `${x.label}: Δ ${x.diff.toFixed(2)}`).join(' | '),
    });
  } else {
    checksPassed++;
  }

  const completenessScore = Math.round((checksPassed / totalChecks) * 100);
  return {
    isSampleData,
    completenessScore,
    checksPassed,
    totalChecks,
    issues,
  };
}

// =========================================================================
// HISTORICAL GROWTH & ANNUAL AGGREGATION HELPERS
// =========================================================================

export interface GrowthSummary {
  qoqRevGrowthPct: number | null;
  yoyRevGrowthPct: number | null;
  yoyPeriodLabel: string | null;
  prevPeriodLabel: string | null;
}

export function computeGrowthSummary(
  periods: FinancialPeriod[],
  computedList: ComputedStatements[],
  selectedIndex: number
): GrowthSummary {
  const safeIdx = Math.max(0, Math.min(selectedIndex, periods.length - 1));
  const curr = computedList[safeIdx];
  const prev = safeIdx > 0 ? computedList[safeIdx - 1] : null;
  const yoyIdx = safeIdx >= 4 ? safeIdx - 4 : null;
  const yoyPrev = yoyIdx !== null ? computedList[yoyIdx] : null;

  const qoqRevGrowthPct =
    curr && prev && prev.revenue > 0
      ? ((curr.revenue - prev.revenue) / prev.revenue) * 100
      : null;

  const yoyRevGrowthPct =
    curr && yoyPrev && yoyPrev.revenue > 0
      ? ((curr.revenue - yoyPrev.revenue) / yoyPrev.revenue) * 100
      : null;

  return {
    qoqRevGrowthPct,
    yoyRevGrowthPct,
    yoyPeriodLabel: yoyIdx !== null ? periods[yoyIdx]?.label ?? null : null,
    prevPeriodLabel: prev ? periods[safeIdx - 1]?.label ?? null : null,
  };
}

export function aggregateAnnualPeriods(periods: FinancialPeriod[]): FinancialPeriod[] {
  const groups = new Map<string, FinancialPeriod[]>();
  for (const p of periods) {
    const yearMatch = p.label.match(/(20\d{2})/);
    const yearKey = yearMatch ? `FY ${yearMatch[1]}` : p.label;
    const list = groups.get(yearKey) ?? [];
    list.push(p);
    groups.set(yearKey, list);
  }

  const annuals: FinancialPeriod[] = [];
  groups.forEach((group, yearLabel) => {
    const last = group[group.length - 1];
    const first = group[0];
    const sumIS = (k: keyof FinancialPeriod['incomeStatement']) =>
      group.reduce((s, p) => s + p.incomeStatement[k], 0);
    const sumCF = (k: keyof FinancialPeriod['cashFlow']) =>
      group.reduce((s, p) => s + p.cashFlow[k], 0);

    annuals.push({
      id: `ann-${yearLabel}`,
      label: group.length > 1 ? `${yearLabel} (${group.length}P)` : yearLabel,
      periodType: 'annual',
      auditStatus: last.auditStatus,
      incomeStatement: {
        revenue: Number(sumIS('revenue').toFixed(2)),
        cogs: Number(sumIS('cogs').toFixed(2)),
        rdExpense: Number(sumIS('rdExpense').toFixed(2)),
        smExpense: Number(sumIS('smExpense').toFixed(2)),
        gaExpense: Number(sumIS('gaExpense').toFixed(2)),
        depreciationAmortization: Number(sumIS('depreciationAmortization').toFixed(2)),
        interestExpense: Number(sumIS('interestExpense').toFixed(2)),
        taxExpense: Number(sumIS('taxExpense').toFixed(2)),
      },
      // Balance sheet is a point-in-time snapshot -> ending period snapshot
      balanceSheet: { ...last.balanceSheet },
      cashFlow: {
        workingCapitalChange: Number(sumCF('workingCapitalChange').toFixed(2)),
        otherOperatingCashFlow: Number(sumCF('otherOperatingCashFlow').toFixed(2)),
        capex: Number(sumCF('capex').toFixed(2)),
        acquisitionsAndInvestments: Number(sumCF('acquisitionsAndInvestments').toFixed(2)),
        assetSales: Number(sumCF('assetSales').toFixed(2)),
        debtIssuedRepaid: Number(sumCF('debtIssuedRepaid').toFixed(2)),
        equityIssuedBuybacks: Number(sumCF('equityIssuedBuybacks').toFixed(2)),
        dividendsPaid: Number(sumCF('dividendsPaid').toFixed(2)),
        beginningCash: first.cashFlow.beginningCash,
      },
    });
  });

  return annuals;
}

// =========================================================================
// PEER BENCHMARKING HELPERS (STANDARDIZED UNITS & CURRENCY CONVERSION)
// =========================================================================

const SCALE_MULT: Record<ScaleUnit, number> = {
  actual: 1,
  thousands: 1_000,
  millions: 1_000_000,
};

export interface ComputedPeerMetrics {
  id: string;
  name: string;
  sourceLabel: string;
  periodLabel: string;
  reportingDate: string;
  isTarget: boolean;
  currencyMismatchWarning: boolean;
  revenueGrowthPct: number | null;
  grossMarginPct: number | null;
  ebitdaMarginPct: number | null;
  operatingMarginPct: number | null;
  netMarginPct: number | null;
  currentRatio: number | null;
  quickRatio: number | null;
  debtToEquity: number | null;
  roaPct: number | null;
  roePct: number | null;
  assetTurnover: number | null;
  standardizedOcf: number;
  standardizedFcf: number;
}

export function buildTargetPeerEntry(
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  selectedIndex: number
): PeerCompanyEntry {
  const safeIdx = Math.max(0, Math.min(selectedIndex, periods.length - 1));
  const currP = periods[safeIdx];
  const prevP = safeIdx > 0 ? periods[safeIdx - 1] : null;
  const c = computeStatements(currP);
  const prevC = prevP ? computeStatements(prevP) : null;

  return {
    id: '__target__',
    name: profile.name,
    industry: profile.industry,
    sourceLabel: profile.provenance?.sourceDocument || 'Active Corp Sight Workspace',
    reportingDate: profile.provenance?.updatedAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    periodLabel: currP.label,
    currency: profile.currency,
    scale: profile.scale,
    fxRateToTarget: 1,
    revenue: c.revenue,
    prevRevenue: prevC ? prevC.revenue : null,
    grossProfit: c.grossProfit,
    ebitda: c.ebitda,
    ebit: c.ebit,
    netIncome: c.netIncome,
    currentAssets: c.totalCurrentAssets,
    inventory: currP.balanceSheet.inventory,
    currentLiabilities: c.totalCurrentLiabilities,
    totalAssets: c.totalAssets,
    totalDebt: c.totalDebt,
    totalEquity: c.totalEquity,
    operatingCashFlow: c.operatingCashFlow,
    capex: currP.cashFlow.capex,
  };
}

export function computePeerComparisonMetrics(
  peer: PeerCompanyEntry,
  targetCurrency: CurrencyCode,
  targetScale: ScaleUnit,
  isTarget = false
): ComputedPeerMetrics {
  // Convert peer monetary figures into target scale and currency using disclosed fxRateToTarget
  const scaleRatio = SCALE_MULT[peer.scale] / SCALE_MULT[targetScale];
  const fx = peer.currency === targetCurrency ? 1 : peer.fxRateToTarget || 1;
  const mult = scaleRatio * fx;

  const ocf = peer.operatingCashFlow * mult;
  const fcf = (peer.operatingCashFlow - Math.abs(peer.capex)) * mult;

  return {
    id: peer.id,
    name: peer.name,
    sourceLabel: peer.sourceLabel,
    periodLabel: peer.periodLabel,
    reportingDate: peer.reportingDate,
    isTarget,
    currencyMismatchWarning: peer.currency !== targetCurrency && (!peer.fxRateToTarget || peer.fxRateToTarget === 1),
    revenueGrowthPct:
      peer.prevRevenue && peer.prevRevenue > 0
        ? ((peer.revenue - peer.prevRevenue) / peer.prevRevenue) * 100
        : null,
    grossMarginPct: peer.revenue > 0 ? (peer.grossProfit / peer.revenue) * 100 : null,
    ebitdaMarginPct: peer.revenue > 0 ? (peer.ebitda / peer.revenue) * 100 : null,
    operatingMarginPct: peer.revenue > 0 ? (peer.ebit / peer.revenue) * 100 : null,
    netMarginPct: peer.revenue > 0 ? (peer.netIncome / peer.revenue) * 100 : null,
    currentRatio:
      peer.currentLiabilities > 0 ? peer.currentAssets / peer.currentLiabilities : null,
    quickRatio:
      peer.currentLiabilities > 0
        ? (peer.currentAssets - peer.inventory) / peer.currentLiabilities
        : null,
    debtToEquity: peer.totalEquity > 0 ? peer.totalDebt / peer.totalEquity : null,
    roaPct: peer.totalAssets > 0 ? (peer.netIncome / peer.totalAssets) * 100 : null,
    roePct: peer.totalEquity > 0 ? (peer.netIncome / peer.totalEquity) * 100 : null,
    assetTurnover: peer.totalAssets > 0 ? peer.revenue / peer.totalAssets : null,
    standardizedOcf: Number(ocf.toFixed(2)),
    standardizedFcf: Number(fcf.toFixed(2)),
  };
}
