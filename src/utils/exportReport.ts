import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CompanyProfile,
  DataReliabilityReport,
  FinancialPeriod,
  HealthScoreReport,
  PeerCompanyEntry,
  RatioMetric,
  RedFlagIndicator,
  WidgetConfig,
} from '../types/financial';
import {
  computeRatios,
  computeStatements,
  SCALE_SUFFIX,
} from './financialEngine';
import {
  buildTargetPeerEntry,
  computePeerComparisonMetrics,
} from './financialIntelligence';
import {
  getCurrencySymbol,
  getPdfSafeCurrencyPrefix,
  isZeroDecimalCurrency,
} from './currencies';

export interface ReportIntelligenceContext {
  healthReport?: HealthScoreReport;
  redFlags?: RedFlagIndicator[];
  reliability?: DataReliabilityReport;
  peers?: PeerCompanyEntry[];
}

function pdfSafe(text: string): string {
  return String(text ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u00d7/g, 'x')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\xFF]/g, ' ');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '') || 'Company';
}

export function exportWorkspaceJSON(
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  widgets: WidgetConfig[]
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    profile,
    periods,
    widgets,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  triggerDownload(blob, `${sanitizeFilename(profile.name)}_LedgerSight.json`);
}

export function exportStatementsCSV(
  profile: CompanyProfile,
  periods: FinancialPeriod[]
): void {
  const computed = periods.map(computeStatements);
  const headers = ['Statement', 'Line Item', ...periods.map((p) => p.label)];

  const rows: (string | number)[][] = [
    ['Metadata', `Company: ${profile.name}`, `Currency: ${profile.currency} (${profile.scale})`],
    headers,
    ['Income Statement', 'Revenue', ...periods.map((p) => p.incomeStatement.revenue)],
    ['Income Statement', 'Cost of Goods Sold (COGS)', ...periods.map((p) => p.incomeStatement.cogs)],
    ['Income Statement', 'Gross Profit', ...computed.map((c) => c.grossProfit)],
    ['Income Statement', 'R&D Expense', ...periods.map((p) => p.incomeStatement.rdExpense)],
    ['Income Statement', 'Sales & Marketing', ...periods.map((p) => p.incomeStatement.smExpense)],
    ['Income Statement', 'General & Administrative', ...periods.map((p) => p.incomeStatement.gaExpense)],
    ['Income Statement', 'Depreciation & Amortization', ...periods.map((p) => p.incomeStatement.depreciationAmortization)],
    ['Income Statement', 'Operating Income (EBIT)', ...computed.map((c) => c.ebit)],
    ['Income Statement', 'EBITDA', ...computed.map((c) => c.ebitda)],
    ['Income Statement', 'Interest Expense', ...periods.map((p) => p.incomeStatement.interestExpense)],
    ['Income Statement', 'Income Tax Expense', ...periods.map((p) => p.incomeStatement.taxExpense)],
    ['Income Statement', 'Net Income', ...computed.map((c) => c.netIncome)],

    ['Balance Sheet', 'Cash & Equivalents', ...periods.map((p) => p.balanceSheet.cashAndEquivalents)],
    ['Balance Sheet', 'Accounts Receivable', ...periods.map((p) => p.balanceSheet.accountsReceivable)],
    ['Balance Sheet', 'Inventory', ...periods.map((p) => p.balanceSheet.inventory)],
    ['Balance Sheet', 'Other Current Assets', ...periods.map((p) => p.balanceSheet.otherCurrentAssets)],
    ['Balance Sheet', 'Total Current Assets', ...computed.map((c) => c.totalCurrentAssets)],
    ['Balance Sheet', 'PP&E (Net)', ...periods.map((p) => p.balanceSheet.ppeNet)],
    ['Balance Sheet', 'Intangible Assets', ...periods.map((p) => p.balanceSheet.intangibleAssets)],
    ['Balance Sheet', 'Total Assets', ...computed.map((c) => c.totalAssets)],
    ['Balance Sheet', 'Accounts Payable', ...periods.map((p) => p.balanceSheet.accountsPayable)],
    ['Balance Sheet', 'Short-Term Debt', ...periods.map((p) => p.balanceSheet.shortTermDebt)],
    ['Balance Sheet', 'Other Current Liabilities', ...periods.map((p) => p.balanceSheet.otherCurrentLiabilities)],
    ['Balance Sheet', 'Total Current Liabilities', ...computed.map((c) => c.totalCurrentLiabilities)],
    ['Balance Sheet', 'Long-Term Debt', ...periods.map((p) => p.balanceSheet.longTermDebt)],
    ['Balance Sheet', 'Other Non-Current Liabilities', ...periods.map((p) => p.balanceSheet.otherNonCurrentLiabilities)],
    ['Balance Sheet', 'Total Liabilities', ...computed.map((c) => c.totalLiabilities)],
    ['Balance Sheet', 'Common Stock', ...periods.map((p) => p.balanceSheet.commonStock)],
    ['Balance Sheet', 'Retained Earnings', ...periods.map((p) => p.balanceSheet.retainedEarnings)],
    ['Balance Sheet', 'Total Equity', ...computed.map((c) => c.totalEquity)],

    ['Cash Flow', 'Operating Cash Flow', ...computed.map((c) => c.operatingCashFlow)],
    ['Cash Flow', 'Capital Expenditures (CapEx)', ...periods.map((p) => p.cashFlow.capex)],
    ['Cash Flow', 'Investing Cash Flow', ...computed.map((c) => c.investingCashFlow)],
    ['Cash Flow', 'Financing Cash Flow', ...computed.map((c) => c.financingCashFlow)],
    ['Cash Flow', 'Free Cash Flow', ...computed.map((c) => c.freeCashFlow)],
    ['Cash Flow', 'Ending Cash Balance', ...computed.map((c) => c.endingCash)],
  ];

  const csvContent = rows
    .map((r) =>
      r
        .map((cell) => {
          const str = String(cell);
          return /[,"\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
        })
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `${sanitizeFilename(profile.name)}_Statements.csv`);
}

export function exportToExcelWorkbook(
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  selectedPeriodIndex: number,
  intel?: ReportIntelligenceContext
): void {
  const wb = XLSX.utils.book_new();
  const computed = periods.map(computeStatements);
  const activePeriod = periods[selectedPeriodIndex] ?? periods[0];
  const activeComputed = computed[selectedPeriodIndex] ?? computed[0];
  const ratios = computeRatios(periods, selectedPeriodIndex);
  const unitLabel = `${profile.currency} (${getCurrencySymbol(profile.currency)}) · ${profile.scale}`;

  // 1. Executive Summary & Provenance Sheet
  const summaryRows: (string | number)[][] = [
    ['Corp Sight Corporate Financial Intelligence Report'],
    ['Company', profile.name],
    ['Industry / Sector', profile.industry],
    ['Reporting Unit', unitLabel],
    ['Selected Period', activePeriod.label],
    ['Data Source Classification', profile.provenance?.sourceType ?? 'manual_entry'],
    ['Audit / Verification Status', profile.provenance?.auditStatus ?? 'unaudited'],
    ['Source Document Reference', profile.provenance?.sourceDocument ?? 'Direct Workspace Input'],
    ['Sample Data Flag', intel?.reliability?.isSampleData ? 'YES - Illustrative Sample Preset' : 'No'],
    ['Dataset Completeness', intel?.reliability ? `${intel.reliability.completenessScore}%` : 'N/A'],
    ['Overall Financial Health Score', intel?.healthReport?.overallScore !== null && intel?.healthReport?.overallScore !== undefined ? `${intel.healthReport.overallScore} / 100 (${intel.healthReport.ratingLabel})` : 'Insufficient Data'],
    ['Red Flags Triggered', intel?.redFlags ? intel.redFlags.length : 0],
    ['Generated On', new Date().toLocaleString()],
    [],
    ['Key Financial Metrics', activePeriod.label, 'Status / Notes'],
    ['Revenue', activeComputed.revenue, 'Top-line sales'],
    ['Gross Profit', activeComputed.grossProfit, `${activeComputed.revenue ? ((activeComputed.grossProfit / activeComputed.revenue) * 100).toFixed(1) : '0.0'}% Gross Margin`],
    ['EBITDA', activeComputed.ebitda, `${activeComputed.revenue ? ((activeComputed.ebitda / activeComputed.revenue) * 100).toFixed(1) : '0.0'}% EBITDA Margin`],
    ['Operating Income (EBIT)', activeComputed.ebit, `${activeComputed.revenue ? ((activeComputed.ebit / activeComputed.revenue) * 100).toFixed(1) : '0.0'}% Operating Margin`],
    ['Net Income', activeComputed.netIncome, `${activeComputed.revenue ? ((activeComputed.netIncome / activeComputed.revenue) * 100).toFixed(1) : '0.0'}% Net Margin`],
    ['Operating Cash Flow', activeComputed.operatingCashFlow, ''],
    ['Capital Expenditures (Outflow)', -Math.abs(activePeriod.cashFlow.capex), 'Subtracted from OCF for FCF'],
    ['Free Cash Flow (FCF)', activeComputed.freeCashFlow, 'FCF = OCF - CapEx'],
    ['Total Assets', activeComputed.totalAssets, activeComputed.isBalanced ? 'Balance Sheet Balanced' : `Delta: ${activeComputed.balanceCheckDelta}`],
    ['Total Liabilities', activeComputed.totalLiabilities, ''],
    ['Shareholders Equity', activeComputed.totalEquity, ''],
  ];
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryRows);
  summaryWs['!cols'] = [{ wch: 32 }, { wch: 24 }, { wch: 36 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Executive Summary');

  // 2. Income Statement Sheet
  const periodLabels = periods.map((p) => p.label);
  const isRows = [
    ['Income Statement', `Unit: ${unitLabel}`, ...periodLabels.slice(1).map(() => '')],
    ['Line Item', ...periodLabels],
    ['Revenue', ...periods.map((p) => p.incomeStatement.revenue)],
    ['Cost of Goods Sold (COGS)', ...periods.map((p) => p.incomeStatement.cogs)],
    ['Gross Profit', ...computed.map((c) => c.grossProfit)],
    ['R&D Expense', ...periods.map((p) => p.incomeStatement.rdExpense)],
    ['Sales & Marketing', ...periods.map((p) => p.incomeStatement.smExpense)],
    ['General & Administrative', ...periods.map((p) => p.incomeStatement.gaExpense)],
    ['Depreciation & Amortization', ...periods.map((p) => p.incomeStatement.depreciationAmortization)],
    ['Total Operating Expenses', ...computed.map((c) => c.totalOpEx)],
    ['Operating Income (EBIT)', ...computed.map((c) => c.ebit)],
    ['EBITDA', ...computed.map((c) => c.ebitda)],
    ['Interest Expense', ...periods.map((p) => p.incomeStatement.interestExpense)],
    ['Earnings Before Tax (EBT)', ...computed.map((c) => c.ebt)],
    ['Income Tax Expense', ...periods.map((p) => p.incomeStatement.taxExpense)],
    ['Net Income', ...computed.map((c) => c.netIncome)],
  ];
  const isWs = XLSX.utils.aoa_to_sheet(isRows);
  isWs['!cols'] = [{ wch: 30 }, ...periods.map(() => ({ wch: 15 }))];
  XLSX.utils.book_append_sheet(wb, isWs, 'Income Statement');

  // 3. Balance Sheet
  const bsRows = [
    ['Balance Sheet', `Unit: ${unitLabel}`, ...periodLabels.slice(1).map(() => '')],
    ['Line Item', ...periodLabels],
    ['Cash & Cash Equivalents', ...periods.map((p) => p.balanceSheet.cashAndEquivalents)],
    ['Accounts Receivable', ...periods.map((p) => p.balanceSheet.accountsReceivable)],
    ['Inventory', ...periods.map((p) => p.balanceSheet.inventory)],
    ['Other Current Assets', ...periods.map((p) => p.balanceSheet.otherCurrentAssets)],
    ['Total Current Assets', ...computed.map((c) => c.totalCurrentAssets)],
    ['Property, Plant & Equipment (Net)', ...periods.map((p) => p.balanceSheet.ppeNet)],
    ['Intangible & Other Non-Current Assets', ...periods.map((p) => p.balanceSheet.intangibleAssets)],
    ['Total Assets', ...computed.map((c) => c.totalAssets)],
    [],
    ['Accounts Payable', ...periods.map((p) => p.balanceSheet.accountsPayable)],
    ['Short-Term Debt', ...periods.map((p) => p.balanceSheet.shortTermDebt)],
    ['Other Current Liabilities', ...periods.map((p) => p.balanceSheet.otherCurrentLiabilities)],
    ['Total Current Liabilities', ...computed.map((c) => c.totalCurrentLiabilities)],
    ['Long-Term Debt', ...periods.map((p) => p.balanceSheet.longTermDebt)],
    ['Other Non-Current Liabilities', ...periods.map((p) => p.balanceSheet.otherNonCurrentLiabilities)],
    ['Total Liabilities', ...computed.map((c) => c.totalLiabilities)],
    ['Common Stock & Paid-in Capital', ...periods.map((p) => p.balanceSheet.commonStock)],
    ['Retained Earnings', ...periods.map((p) => p.balanceSheet.retainedEarnings)],
    ['Total Shareholders Equity', ...computed.map((c) => c.totalEquity)],
    ['Total Liabilities & Equity', ...computed.map((c) => c.totalLiabilitiesAndEquity)],
    ['Accounting Equation Delta', ...computed.map((c) => c.balanceCheckDelta)],
  ];
  const bsWs = XLSX.utils.aoa_to_sheet(bsRows);
  bsWs['!cols'] = [{ wch: 34 }, ...periods.map(() => ({ wch: 15 }))];
  XLSX.utils.book_append_sheet(wb, bsWs, 'Balance Sheet');

  // 4. Cash Flow Statement
  const cfRows = [
    ['Cash Flow Statement', `Unit: ${unitLabel}`, ...periodLabels.slice(1).map(() => '')],
    ['Line Item', ...periodLabels],
    ['Net Income (from P&L)', ...computed.map((c) => c.netIncome)],
    ['Depreciation & Amortization', ...periods.map((p) => p.incomeStatement.depreciationAmortization)],
    ['Changes in Working Capital', ...periods.map((p) => p.cashFlow.workingCapitalChange)],
    ['Other Operating Adjustments', ...periods.map((p) => p.cashFlow.otherOperatingCashFlow)],
    ['Operating Cash Flow (OCF)', ...computed.map((c) => c.operatingCashFlow)],
    ['Capital Expenditures (CapEx)', ...periods.map((p) => -Math.abs(p.cashFlow.capex))],
    ['Acquisitions & Investments', ...periods.map((p) => -Math.abs(p.cashFlow.acquisitionsAndInvestments))],
    ['Proceeds from Asset Sales', ...periods.map((p) => p.cashFlow.assetSales)],
    ['Investing Cash Flow', ...computed.map((c) => c.investingCashFlow)],
    ['Debt Issued / (Repaid)', ...periods.map((p) => p.cashFlow.debtIssuedRepaid)],
    ['Equity Issued / (Buybacks)', ...periods.map((p) => p.cashFlow.equityIssuedBuybacks)],
    ['Dividends Paid', ...periods.map((p) => -Math.abs(p.cashFlow.dividendsPaid))],
    ['Financing Cash Flow', ...computed.map((c) => c.financingCashFlow)],
    ['Net Change in Cash', ...computed.map((c) => c.netCashChange)],
    ['Beginning Cash Balance', ...periods.map((p) => p.cashFlow.beginningCash)],
    ['Ending Cash Balance', ...computed.map((c) => c.endingCash)],
    ['Free Cash Flow (OCF - CapEx)', ...computed.map((c) => c.freeCashFlow)],
  ];
  const cfWs = XLSX.utils.aoa_to_sheet(cfRows);
  cfWs['!cols'] = [{ wch: 34 }, ...periods.map(() => ({ wch: 15 }))];
  XLSX.utils.book_append_sheet(wb, cfWs, 'Cash Flow');

  // 5. Financial Ratios Sheet
  const ratioHeader = [
    'Category',
    'Ratio Name',
    'Formula',
    'Benchmark',
    `Status (${activePeriod.label})`,
    ...periodLabels,
  ];
  const ratioRows = ratios.map((r) => [
    r.category.toUpperCase(),
    r.name,
    r.formula,
    r.benchmarkLabel,
    r.status.toUpperCase(),
    ...r.history.map((h) => {
      if (h.value === null) return 'N/A';
      return r.unit === '%' ? `${h.value.toFixed(1)}%` : `${h.value.toFixed(2)}x`;
    }),
  ]);
  const ratioWs = XLSX.utils.aoa_to_sheet([
    ['Core Financial Ratios Analysis', `Selected Period: ${activePeriod.label}`],
    ratioHeader,
    ...ratioRows,
  ]);
  ratioWs['!cols'] = [
    { wch: 15 },
    { wch: 26 },
    { wch: 42 },
    { wch: 18 },
    { wch: 16 },
    ...periods.map(() => ({ wch: 13 })),
  ];
  XLSX.utils.book_append_sheet(wb, ratioWs, 'Financial Ratios');

  // 6. Chart Data & Trends Sheet (ready for Excel charting)
  const chartSheetRows = [
    ['Dashboard Chart Series', `Company: ${profile.name}`, `Unit: ${unitLabel}`],
    [],
    ['1. Revenue, Costs, EBITDA & Net Income', ...periodLabels],
    ['Revenue', ...computed.map((c) => c.revenue)],
    ['Total Operating Costs', ...computed.map((c) => c.cogs + c.totalOpEx)],
    ['EBITDA', ...computed.map((c) => c.ebitda)],
    ['Net Income', ...computed.map((c) => c.netIncome)],
    [],
    ['2. Cash Flow Dynamics', ...periodLabels],
    ['Operating Cash Flow', ...computed.map((c) => c.operatingCashFlow)],
    ['Investing Cash Flow', ...computed.map((c) => c.investingCashFlow)],
    ['Financing Cash Flow', ...computed.map((c) => c.financingCashFlow)],
    ['Free Cash Flow (FCF)', ...computed.map((c) => c.freeCashFlow)],
    [],
    ['3. Margin Trajectory (%)', ...periodLabels],
    ['Gross Margin %', ...computed.map((c) => (c.revenue ? Number(((c.grossProfit / c.revenue) * 100).toFixed(2)) : 0))],
    ['EBITDA Margin %', ...computed.map((c) => (c.revenue ? Number(((c.ebitda / c.revenue) * 100).toFixed(2)) : 0))],
    ['Operating Margin %', ...computed.map((c) => (c.revenue ? Number(((c.ebit / c.revenue) * 100).toFixed(2)) : 0))],
    ['Net Margin %', ...computed.map((c) => (c.revenue ? Number(((c.netIncome / c.revenue) * 100).toFixed(2)) : 0))],
  ];
  const chartWs = XLSX.utils.aoa_to_sheet(chartSheetRows);
  chartWs['!cols'] = [{ wch: 36 }, ...periods.map(() => ({ wch: 15 }))];
  XLSX.utils.book_append_sheet(wb, chartWs, 'Chart Data & Trends');

  // 7. Financial Health Score Sheet
  if (intel?.healthReport) {
    const hr = intel.healthReport;
    const hsRows: (string | number)[][] = [
      ['Transparent Financial Health Score (0-100)', hr.industryProfileName],
      ['Overall Score', hr.overallScore !== null ? `${hr.overallScore} / 100` : 'Insufficient Data'],
      ['Rating Classification', hr.ratingLabel],
      ['Benchmark Note', hr.benchmarkSourceNote],
      ['Completeness', `${hr.availableDimensions}/${hr.totalDimensions} dimensions (${hr.completenessPct}%)`],
      ['Analytical Disclaimer', hr.disclaimer],
      [],
      ['Dimension', 'Weight (%)', 'Score (/100)', 'Available Metrics', 'Methodology', 'Observation'],
      ...hr.dimensions.map((d) => [
        d.name,
        d.weight,
        d.score !== null ? d.score : 'Insufficient Data',
        `${d.availableMetrics}/${d.totalMetrics}`,
        d.methodology,
        d.observation,
      ]),
      [],
      ['Strengths'],
      ...(hr.strengths.length > 0 ? hr.strengths.map((s) => [s]) : [['None isolated cleanly above benchmark targets.']]),
      [],
      ['Weaknesses & Risk Areas'],
      ...(hr.weaknesses.length > 0 ? hr.weaknesses.map((w) => [w]) : [['No major dimension weaknesses flagged.']]),
    ];
    const hsWs = XLSX.utils.aoa_to_sheet(hsRows);
    hsWs['!cols'] = [{ wch: 24 }, { wch: 12 }, { wch: 16 }, { wch: 16 }, { wch: 45 }, { wch: 52 }];
    XLSX.utils.book_append_sheet(wb, hsWs, 'Health Score');
  }

  // 8. Financial Red Flags Sheet
  if (intel?.redFlags) {
    const rfRows: (string | number)[][] = [
      ['Automated Financial Red Flag Detection', `Period: ${activePeriod.label}`, 'Note: Warning indicators require verification and are not proof of fraud.'],
      [],
      ['Risk Title', 'Category', 'Severity', 'Relevant Figures', 'Historical Comparison', 'Explanation', 'Implications', 'Suggested Audit Procedures'],
      ...(intel.redFlags.length > 0
        ? intel.redFlags.map((f) => [
            f.title,
            f.category,
            f.severity.toUpperCase(),
            f.relevantFigures,
            f.historicalComparison,
            f.explanation,
            f.implications,
            f.auditProcedures.join(' | '),
          ])
        : [['No red-flag warning indicators triggered under defined thresholds.', '', 'NONE', '', '', '', '', '']]),
    ];
    const rfWs = XLSX.utils.aoa_to_sheet(rfRows);
    rfWs['!cols'] = [{ wch: 30 }, { wch: 16 }, { wch: 12 }, { wch: 28 }, { wch: 28 }, { wch: 44 }, { wch: 40 }, { wch: 48 }];
    XLSX.utils.book_append_sheet(wb, rfWs, 'Red Flags');
  }

  // 9. Peer Benchmarking Sheet (only when user added peers)
  if (intel?.peers && intel.peers.length > 0) {
    const targetEntry = buildTargetPeerEntry(profile, periods, selectedPeriodIndex);
    const targetComp = computePeerComparisonMetrics(targetEntry, profile.currency, profile.scale, true);
    const peerComps = intel.peers.map((p) =>
      computePeerComparisonMetrics(p, profile.currency, profile.scale, false)
    );
    const allComps = [targetComp, ...peerComps];
    const peerRows: (string | number)[][] = [
      ['Peer Benchmarking Comparison', `Standardized Unit: ${unitLabel}`],
      [],
      ['Company', 'Source', 'Period', 'Rev Growth %', 'Gross Margin %', 'EBITDA Margin %', 'Op Margin %', 'Net Margin %', 'Current Ratio', 'Quick Ratio', 'Debt/Equity', 'ROA %', 'ROE %', 'Asset Turnover', 'OCF', 'FCF'],
      ...allComps.map((c) => [
        c.isTarget ? `${c.name} (Target)` : c.name,
        `${c.sourceLabel} (${c.reportingDate})`,
        c.periodLabel,
        c.revenueGrowthPct !== null ? Number(c.revenueGrowthPct.toFixed(1)) : 'N/A',
        c.grossMarginPct !== null ? Number(c.grossMarginPct.toFixed(1)) : 'N/A',
        c.ebitdaMarginPct !== null ? Number(c.ebitdaMarginPct.toFixed(1)) : 'N/A',
        c.operatingMarginPct !== null ? Number(c.operatingMarginPct.toFixed(1)) : 'N/A',
        c.netMarginPct !== null ? Number(c.netMarginPct.toFixed(1)) : 'N/A',
        c.currentRatio !== null ? Number(c.currentRatio.toFixed(2)) : 'N/A',
        c.quickRatio !== null ? Number(c.quickRatio.toFixed(2)) : 'N/A',
        c.debtToEquity !== null ? Number(c.debtToEquity.toFixed(2)) : 'N/A',
        c.roaPct !== null ? Number(c.roaPct.toFixed(1)) : 'N/A',
        c.roePct !== null ? Number(c.roePct.toFixed(1)) : 'N/A',
        c.assetTurnover !== null ? Number(c.assetTurnover.toFixed(2)) : 'N/A',
        c.standardizedOcf,
        c.standardizedFcf,
      ]),
    ];
    const peerWs = XLSX.utils.aoa_to_sheet(peerRows);
    peerWs['!cols'] = [{ wch: 24 }, { wch: 28 }, { wch: 12 }, ...Array(13).fill({ wch: 14 })];
    XLSX.utils.book_append_sheet(wb, peerWs, 'Peer Benchmarking');
  }

  XLSX.writeFile(
    wb,
    `${sanitizeFilename(profile.name)}_Financial_Report_${sanitizeFilename(activePeriod.label)}.xlsx`
  );
}

function isLightColorRgb(rgb: string): boolean {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!m) return false;
  const r = Number(m[1]);
  const g = Number(m[2]);
  const b = Number(m[3]);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}

async function svgElementToPngDataUrl(
  svgEl: SVGSVGElement
): Promise<{ dataUrl: string; aspectRatio: number } | null> {
  try {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    const vb = svgEl.viewBox?.baseVal;
    const rect = svgEl.getBoundingClientRect();
    const srcW = vb && vb.width > 0 ? vb.width : Math.max(rect.width || 680, 320);
    const srcH = vb && vb.height > 0 ? vb.height : Math.max(rect.height || 260, 180);
    const aspectRatio = srcW / srcH;

    const targetWidth = 1000;
    const targetHeight = Math.round(targetWidth / aspectRatio);

    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(targetWidth));
    clone.setAttribute('height', String(targetHeight));
    if (!clone.getAttribute('viewBox')) {
      clone.setAttribute('viewBox', `0 0 ${srcW} ${srcH}`);
    }

    // Inline computed styles from DOM so Tailwind fill/stroke classes survive serialization
    const origNodes = svgEl.querySelectorAll('*');
    const cloneNodes = clone.querySelectorAll('*');
    origNodes.forEach((origEl, idx) => {
      const cloneEl = cloneNodes[idx];
      if (!cloneEl) return;
      const cs = window.getComputedStyle(origEl);
      const tag = origEl.tagName.toLowerCase();

      if (tag === 'text') {
        const computedFill = cs.fill && cs.fill !== 'none' ? cs.fill : '#334155';
        const safeFill = isLightColorRgb(computedFill) ? '#334155' : computedFill;
        cloneEl.setAttribute('fill', safeFill);
        cloneEl.setAttribute('font-family', 'Helvetica, Arial, sans-serif');
        if (cs.fontSize) cloneEl.setAttribute('font-size', cs.fontSize);
        if (cs.fontWeight) cloneEl.setAttribute('font-weight', cs.fontWeight);
      } else if (tag === 'line') {
        const cls = origEl.getAttribute('class') || '';
        let safeStroke = cs.stroke && cs.stroke !== 'none' ? cs.stroke : '#e2e8f0';
        if (cls.includes('text-slate-400') || cls.includes('text-slate-600')) {
          safeStroke = '#94a3b8';
        } else if (cls.includes('text-slate-200') || cls.includes('text-slate-800')) {
          safeStroke = '#e2e8f0';
        } else if (isLightColorRgb(safeStroke)) {
          safeStroke = '#e2e8f0';
        }
        cloneEl.setAttribute('stroke', safeStroke);
        if (cs.strokeWidth) cloneEl.setAttribute('stroke-width', cs.strokeWidth);
        if (cs.strokeDasharray && cs.strokeDasharray !== 'none') {
          cloneEl.setAttribute('stroke-dasharray', cs.strokeDasharray);
        }
      } else if (tag === 'rect' || tag === 'path' || tag === 'circle') {
        const attrFill = origEl.getAttribute('fill');
        const computedFill = cs.fill;
        if (attrFill === 'transparent' || computedFill === 'none' || computedFill === 'rgba(0, 0, 0, 0)') {
          if (!attrFill) cloneEl.setAttribute('fill', 'none');
        } else if (computedFill) {
          // Convert dark-mode highlight rects to clean light-surface tint
          if (
            tag === 'rect' &&
            origEl.getAttribute('class')?.includes('fill-slate-')
          ) {
            cloneEl.setAttribute('fill', '#f1f5f9');
          } else if (!attrFill) {
            cloneEl.setAttribute('fill', computedFill);
          }
        }
        if (cs.fillOpacity && !origEl.getAttribute('fill-opacity')) {
          cloneEl.setAttribute('fill-opacity', cs.fillOpacity);
        }
        const attrStroke = origEl.getAttribute('stroke');
        if (!attrStroke && cs.stroke && cs.stroke !== 'none') {
          cloneEl.setAttribute('stroke', cs.stroke);
        }
        if (!origEl.getAttribute('stroke-width') && cs.strokeWidth && cs.strokeWidth !== '0px') {
          cloneEl.setAttribute('stroke-width', cs.strokeWidth);
        }
      }
      cloneEl.removeAttribute('class');
    });

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth * 2;
        canvas.height = targetHeight * 2;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        URL.revokeObjectURL(url);
        resolve({
          dataUrl: canvas.toDataURL('image/png', 0.95),
          aspectRatio,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  } catch {
    return null;
  }
}

export async function exportToFormattedPDF(
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  selectedPeriodIndex: number,
  ratios: RatioMetric[],
  intel?: ReportIntelligenceContext
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  const activePeriod = periods[selectedPeriodIndex] ?? periods[0];
  const computedList = periods.map(computeStatements);
  const activeComputed = computedList[selectedPeriodIndex] ?? computedList[0];
  const prevComputed = selectedPeriodIndex > 0 ? computedList[selectedPeriodIndex - 1] : null;
  const scaleSuffix = SCALE_SUFFIX[profile.scale] ? ` (${profile.scale})` : '';

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(profile.name, margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${profile.industry}  |  Reporting Period: ${activePeriod.label}  |  Unit: ${profile.currency}${scaleSuffix}`,
    margin,
    21
  );
  doc.text(
    `Generated ${new Date().toLocaleDateString()}`,
    pageWidth - margin,
    21,
    { align: 'right' }
  );

  // Executive KPI Grid
  let cursorY = 38;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Executive Performance Snapshot — ${activePeriod.label}`, margin, cursorY);
  cursorY += 4;

  const pdfMoney = (val: number) => {
    const prefix = getPdfSafeCurrencyPrefix(profile.currency);
    const suffix = SCALE_SUFFIX[profile.scale] || '';
    const dec = isZeroDecimalCurrency(profile.currency) ? 0 : 1;
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    const num = abs.toLocaleString('en-US', {
      minimumFractionDigits: Number.isInteger(abs) && dec === 1 ? 0 : dec,
      maximumFractionDigits: dec,
    });
    return `${sign}${prefix}${num}${suffix ? ` ${suffix}` : ''}`;
  };

  const kpis = [
    {
      label: 'Revenue',
      val: pdfMoney(activeComputed.revenue),
      sub:
        prevComputed && prevComputed.revenue > 0
          ? `${(((activeComputed.revenue - prevComputed.revenue) / prevComputed.revenue) * 100).toFixed(1)}% vs prior`
          : 'Top-line sales',
    },
    {
      label: 'Net Income',
      val: pdfMoney(activeComputed.netIncome),
      sub: `${activeComputed.revenue ? ((activeComputed.netIncome / activeComputed.revenue) * 100).toFixed(1) : '0.0'}% net margin`,
    },
    {
      label: 'Free Cash Flow',
      val: pdfMoney(activeComputed.freeCashFlow),
      sub: `OCF ${pdfMoney(activeComputed.operatingCashFlow)}`,
    },
    {
      label: 'Total Assets',
      val: pdfMoney(activeComputed.totalAssets),
      sub: `Equity ${pdfMoney(activeComputed.totalEquity)}`,
    },
  ];

  const boxGap = 3;
  const boxW = (pageWidth - margin * 2 - boxGap * 3) / 4;
  kpis.forEach((k, idx) => {
    const x = margin + idx * (boxW + boxGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cursorY, boxW, 20, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(k.label, x + 3, cursorY + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(k.val, x + 3, cursorY + 12.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(k.sub, x + 3, cursorY + 17.5);
  });

  cursorY += 27;

  // Capture visible SVG charts from the active dashboard view
  const chartContainers = Array.from(
    document.querySelectorAll<HTMLElement>('[data-export-chart]')
  );

  if (chartContainers.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Visual Analytics & Trend Charts', margin, cursorY);
    cursorY += 5;

    for (const container of chartContainers) {
      const title = container.getAttribute('data-export-title') || 'Chart';
      const svg = container.querySelector<SVGSVGElement>('svg[data-chart-svg="true"]');
      if (!svg) continue;

      const rendered = await svgElementToPngDataUrl(svg);
      if (!rendered) continue;

      const chartImgW = pageWidth - margin * 2;
      const chartImgH = chartImgW / rendered.aspectRatio;

      if (cursorY + chartImgH + 14 > pageHeight - 16) {
        doc.addPage();
        cursorY = 18;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text(title, margin, cursorY);

      // Extract and draw compact color legend swatches if present above the chart SVG
      const legendItems: { label: string; rgb: [number, number, number] }[] = [];
      container.querySelectorAll<HTMLElement>('span.inline-flex').forEach((item) => {
        const swatch = item.querySelector<HTMLElement>('span[class*="bg-"]');
        const label = item.textContent?.trim();
        if (!swatch || !label) return;
        const bg = window.getComputedStyle(swatch).backgroundColor;
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
        if (m) {
          legendItems.push({
            label,
            rgb: [Number(m[1]), Number(m[2]), Number(m[3])],
          });
        }
      });

      if (legendItems.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        let legendX = pageWidth - margin;
        for (let i = legendItems.length - 1; i >= 0; i--) {
          const item = legendItems[i];
          const textW = doc.getTextWidth(item.label);
          legendX -= textW;
          doc.setTextColor(71, 85, 105);
          doc.text(item.label, legendX, cursorY);
          legendX -= 3.5;
          doc.setFillColor(item.rgb[0], item.rgb[1], item.rgb[2]);
          doc.rect(legendX, cursorY - 2.3, 2.3, 2.3, 'F');
          legendX -= 4;
        }
      }

      cursorY += 2.5;

      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, cursorY, chartImgW, chartImgH, 'S');
      doc.addImage(
        rendered.dataUrl,
        'PNG',
        margin + 0.5,
        cursorY + 0.5,
        chartImgW - 1,
        chartImgH - 1
      );
      cursorY += chartImgH + 8;
    }
  }

  // Page: Core Financial Ratios Table
  doc.addPage();
  cursorY = 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`Core Financial Ratios — ${activePeriod.label}`, margin, cursorY);
  cursorY += 4;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['Category', 'Ratio', 'Value', 'Benchmark', 'Status', 'Formula']],
    body: ratios.map((r) => [
      r.category.charAt(0).toUpperCase() + r.category.slice(1),
      r.name,
      r.formattedValue,
      r.benchmarkLabel,
      r.status.toUpperCase(),
      r.formula,
    ]),
    styles: { fontSize: 8, cellPadding: 2.2, textColor: [30, 41, 59] },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      2: { halign: 'right', fontStyle: 'bold' },
      4: { halign: 'center' },
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // Page: Financial Statements Summary Table across all periods
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`Consolidated Financial Statements (${profile.currency}${scaleSuffix})`, margin, 18);

  const periodCols = periods.map((p) => p.label);
  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  autoTable(doc, {
    startY: 23,
    margin: { left: margin, right: margin },
    head: [['Income Statement', ...periodCols]],
    body: [
      ['Revenue', ...periods.map((p) => fmt(p.incomeStatement.revenue))],
      ['Cost of Goods Sold', ...periods.map((p) => fmt(p.incomeStatement.cogs))],
      ['Gross Profit', ...computedList.map((c) => fmt(c.grossProfit))],
      ['Operating Expenses (Incl. D&A)', ...computedList.map((c) => fmt(c.totalOpEx))],
      ['Operating Income (EBIT)', ...computedList.map((c) => fmt(c.ebit))],
      ['EBITDA', ...computedList.map((c) => fmt(c.ebitda))],
      ['Interest & Taxes', ...periods.map((p) => fmt(p.incomeStatement.interestExpense + p.incomeStatement.taxExpense))],
      ['Net Income', ...computedList.map((c) => fmt(c.netIncome))],
    ],
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255] },
    columnStyles: Object.fromEntries(periods.map((_, i) => [i + 1, { halign: 'right' }])),
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const afterIS = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  autoTable(doc, {
    startY: afterIS,
    margin: { left: margin, right: margin },
    head: [['Balance Sheet & Cash Flow', ...periodCols]],
    body: [
      ['Total Current Assets', ...computedList.map((c) => fmt(c.totalCurrentAssets))],
      ['Total Non-Current Assets', ...computedList.map((c) => fmt(c.totalNonCurrentAssets))],
      ['Total Assets', ...computedList.map((c) => fmt(c.totalAssets))],
      ['Total Current Liabilities', ...computedList.map((c) => fmt(c.totalCurrentLiabilities))],
      ['Total Liabilities', ...computedList.map((c) => fmt(c.totalLiabilities))],
      ['Total Shareholders Equity', ...computedList.map((c) => fmt(c.totalEquity))],
      ['Operating Cash Flow (OCF)', ...computedList.map((c) => fmt(c.operatingCashFlow))],
      ['Capital Expenditures', ...periods.map((p) => fmt(-Math.abs(p.cashFlow.capex)))],
      ['Free Cash Flow (FCF)', ...computedList.map((c) => fmt(c.freeCashFlow))],
      ['Ending Cash Balance', ...computedList.map((c) => fmt(c.endingCash))],
    ],
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    columnStyles: Object.fromEntries(periods.map((_, i) => [i + 1, { halign: 'right' }])),
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // Page: Financial Health Score & Automated Red Flags
  if (intel?.healthReport || intel?.redFlags) {
    doc.addPage();
    cursorY = 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(
      pdfSafe(`Financial Health Score & Red Flag Assessment - ${activePeriod.label}`),
      margin,
      cursorY
    );
    cursorY += 5;

    if (intel.healthReport) {
      const hr = intel.healthReport;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      doc.text(
        pdfSafe(
          `Overall Score: ${
            hr.overallScore !== null ? `${hr.overallScore}/100` : 'Insufficient Data'
          } (${hr.ratingLabel}) | Industry Profile: ${hr.industryProfileName} | Completeness: ${
            hr.completenessPct
          }%`
        ),
        margin,
        cursorY
      );
      cursorY += 5;

      autoTable(doc, {
        startY: cursorY,
        margin: { left: margin, right: margin },
        head: [['Dimension', 'Weight', 'Score', 'Coverage', 'Key Observation']],
        body: hr.dimensions.map((d) => [
          pdfSafe(d.name),
          `${d.weight}%`,
          d.score !== null ? `${d.score}/100` : 'Insufficient Data',
          `${d.availableMetrics}/${d.totalMetrics}`,
          pdfSafe(d.observation),
        ]),
        styles: { fontSize: 8, cellPadding: 2.2, textColor: [30, 41, 59] },
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
        columnStyles: {
          1: { halign: 'right' },
          2: { halign: 'right', fontStyle: 'bold' },
          3: { halign: 'center' },
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
      cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
    }

    if (intel.redFlags) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(
        pdfSafe(`Automated Financial Red Flags (${intel.redFlags.length} Indicators)`),
        margin,
        cursorY
      );
      cursorY += 4;

      autoTable(doc, {
        startY: cursorY,
        margin: { left: margin, right: margin },
        head: [['Severity', 'Risk Indicator', 'Figures & Comparison', 'Suggested Audit Procedures']],
        body:
          intel.redFlags.length > 0
            ? intel.redFlags.map((f) => [
                f.severity.toUpperCase(),
                pdfSafe(`${f.title}\n${f.explanation}`),
                pdfSafe(`${f.relevantFigures}\n(${f.historicalComparison})`),
                pdfSafe(f.auditProcedures.join('; ')),
              ])
            : [
                [
                  'NONE',
                  'No quantitative red flags triggered under defined thresholds.',
                  '-',
                  'Continue standard periodic ledger reconciliation.',
                ],
              ],
        styles: { fontSize: 7.5, cellPadding: 2.2, textColor: [30, 41, 59] },
        headStyles: { fillColor: [127, 29, 29], textColor: [255, 255, 255] },
        columnStyles: { 0: { halign: 'center', fontStyle: 'bold' } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
    }
  }

  // Page: Peer Benchmarking (when peers configured)
  if (intel?.peers && intel.peers.length > 0) {
    doc.addPage();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(
      pdfSafe(`Peer & Industry Benchmarking (Standardized to ${profile.currency}${scaleSuffix})`),
      margin,
      18
    );

    const targetEntry = buildTargetPeerEntry(profile, periods, selectedPeriodIndex);
    const targetComp = computePeerComparisonMetrics(targetEntry, profile.currency, profile.scale, true);
    const peerComps = intel.peers.map((p) =>
      computePeerComparisonMetrics(p, profile.currency, profile.scale, false)
    );
    const allComps = [targetComp, ...peerComps];

    autoTable(doc, {
      startY: 23,
      margin: { left: margin, right: margin },
      head: [['Company (Period)', 'Source', 'Rev Gr%', 'Gross%', 'EBITDA%', 'Net%', 'Curr R', 'D/E', 'ROA%', 'ROE%']],
      body: allComps.map((c) => [
        pdfSafe(`${c.isTarget ? '* ' : ''}${c.name} (${c.periodLabel})`),
        pdfSafe(`${c.sourceLabel} (${c.reportingDate})`),
        c.revenueGrowthPct !== null ? `${c.revenueGrowthPct.toFixed(1)}%` : 'N/A',
        c.grossMarginPct !== null ? `${c.grossMarginPct.toFixed(1)}%` : 'N/A',
        c.ebitdaMarginPct !== null ? `${c.ebitdaMarginPct.toFixed(1)}%` : 'N/A',
        c.netMarginPct !== null ? `${c.netMarginPct.toFixed(1)}%` : 'N/A',
        c.currentRatio !== null ? `${c.currentRatio.toFixed(2)}x` : 'N/A',
        c.debtToEquity !== null ? `${c.debtToEquity.toFixed(2)}x` : 'N/A',
        c.roaPct !== null ? `${c.roaPct.toFixed(1)}%` : 'N/A',
        c.roePct !== null ? `${c.roePct.toFixed(1)}%` : 'N/A',
      ]),
      styles: { fontSize: 7.5, cellPadding: 2, textColor: [30, 41, 59] },
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
  }

  // Page: Data Provenance, Methodology & Limitations
  doc.addPage();
  cursorY = 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Data Provenance, Methodology & Limitations', margin, cursorY);
  cursorY += 5;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['Provenance, Methodology & Data Limitations Disclosure']],
    body: [
      [
        pdfSafe(
          `Source Classification: ${profile.provenance?.sourceType ?? 'manual_entry'} | Audit Status: ${
            profile.provenance?.auditStatus ?? 'unaudited'
          } | Document: ${profile.provenance?.sourceDocument || 'Direct Entry'}`
        ),
      ],
      [
        pdfSafe(
          `Sample Data Warning: ${
            intel?.reliability?.isSampleData
              ? 'ACTIVE DATASET IS A BUILT-IN ILLUSTRATIVE SAMPLE PRESET.'
              : 'User-entered / imported dataset.'
          } Dataset Completeness: ${intel?.reliability?.completenessScore ?? 100}%`
        ),
      ],
      [
        'Accounting Conventions: Free Cash Flow = Operating Cash Flow - CapEx (magnitude). Missing financial data is excluded from Health Score dimensions rather than scored as zero.',
      ],
      [
        'Analytical Disclaimer: Corp Sight scores and red-flag alerts are informational indicators for financial research and audit triage, not investment advice or a formal audit opinion.',
      ],
    ],
    styles: { fontSize: 7.5, cellPadding: 2.2, textColor: [51, 65, 85] },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255] },
  });

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      pdfSafe(`${profile.name} - Corp Sight Financial Intelligence Report`),
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, {
      align: 'right',
    });
  }

  doc.save(
    `${sanitizeFilename(profile.name)}_Executive_Report_${sanitizeFilename(activePeriod.label)}.pdf`
  );
}
