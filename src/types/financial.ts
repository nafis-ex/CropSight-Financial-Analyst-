export type CurrencyCode = string;
export type ScaleUnit = 'actual' | 'thousands' | 'millions';

export interface StockListingInfo {
  isListed: boolean;
  exchangeCode: string;
  ticker: string;
  sharePrice: number;
  sharesOutstanding: number; // in the same reporting scale (e.g. millions if scale === 'millions')
  week52High: number;
  week52Low: number;
  beta: number;
  periodsPerYear: 1 | 4; // 4 for quarterly statements, 1 for annual
}

export type DataSourceType =
  | 'sample_preset'
  | 'user_uploaded'
  | 'manual_entry'
  | 'gl_prepared'
  | 'estimated'
  | 'forecast';

export type AuditClassification =
  | 'audited'
  | 'unaudited'
  | 'estimated'
  | 'forecast'
  | 'user_uploaded';

export interface DataProvenance {
  sourceType: DataSourceType;
  auditStatus: AuditClassification;
  sourceDocument: string;
  updatedAt: string;
  periodType: 'quarterly' | 'annual';
  notes?: string;
}

export interface CompanyProfile {
  name: string;
  industry: string;
  currency: CurrencyCode;
  scale: ScaleUnit;
  stockListing?: StockListingInfo;
  provenance?: DataProvenance;
}

export interface IncomeStatementInput {
  revenue: number;
  cogs: number;
  rdExpense: number;
  smExpense: number;
  gaExpense: number;
  depreciationAmortization: number;
  interestExpense: number;
  taxExpense: number;
}

export interface BalanceSheetInput {
  cashAndEquivalents: number;
  accountsReceivable: number;
  inventory: number;
  otherCurrentAssets: number;
  ppeNet: number;
  intangibleAssets: number;
  accountsPayable: number;
  shortTermDebt: number;
  otherCurrentLiabilities: number;
  longTermDebt: number;
  otherNonCurrentLiabilities: number;
  commonStock: number;
  retainedEarnings: number;
}

export interface CashFlowInput {
  workingCapitalChange: number;
  otherOperatingCashFlow: number;
  capex: number; // Entered as positive cash outflow magnitude and subtracted in FCF = OCF - CapEx
  acquisitionsAndInvestments: number;
  assetSales: number;
  debtIssuedRepaid: number; // positive = issued, negative = repaid
  equityIssuedBuybacks: number; // positive = issued, negative = buyback
  dividendsPaid: number; // positive magnitude of outflow
  beginningCash: number;
}

export interface FinancialPeriod {
  id: string;
  label: string;
  periodType?: 'quarterly' | 'annual';
  auditStatus?: AuditClassification;
  incomeStatement: IncomeStatementInput;
  balanceSheet: BalanceSheetInput;
  cashFlow: CashFlowInput;
}

export interface ComputedStatements {
  // Income Statement
  revenue: number;
  cogs: number;
  grossProfit: number;
  totalOpEx: number;
  ebitda: number;
  ebit: number;
  ebt: number;
  netIncome: number;

  // Balance Sheet
  totalCurrentAssets: number;
  totalNonCurrentAssets: number;
  totalAssets: number;
  totalCurrentLiabilities: number;
  totalNonCurrentLiabilities: number;
  totalLiabilities: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
  balanceCheckDelta: number;
  isBalanced: boolean;
  netWorkingCapital: number;
  totalDebt: number;

  // Cash Flow
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  netCashChange: number;
  endingCash: number;
  freeCashFlow: number;
}

export type RatioCategory = 'liquidity' | 'profitability' | 'leverage' | 'efficiency';
export type HealthStatus = 'healthy' | 'watch' | 'critical';

export interface RatioMetric {
  id: string;
  name: string;
  category: RatioCategory;
  value: number | null;
  formattedValue: string;
  unit: '%' | 'x' | 'days';
  formula: string;
  description: string;
  benchmarkLabel: string;
  status: HealthStatus;
  deltaFromPrev: number | null;
  history: { periodLabel: string; value: number | null }[];
}

export type WidgetId =
  | 'revenue-expense-trend'
  | 'cash-flow-dynamics'
  | 'margin-profitability'
  | 'expense-composition'
  | 'balance-sheet-structure'
  | 'core-ratios-matrix';

export type ChartVariant = 'bar' | 'area' | 'stacked' | 'table';

export interface WidgetConfig {
  id: WidgetId;
  title: string;
  subtitle: string;
  visible: boolean;
  span: 1 | 2;
  variant: ChartVariant;
  supportedVariants: ChartVariant[];
  order: number;
}

export type NavSection =
  | 'overview'
  | 'intelligence'
  | 'historical'
  | 'peers'
  | 'statements'
  | 'accounting'
  | 'ratios'
  | 'cashflow'
  | 'stockmarket'
  | 'ias-ifrs'
  | 'isa';

export type HealthDimensionId =
  | 'profitability'
  | 'liquidity'
  | 'solvency'
  | 'efficiency'
  | 'cashFlowQuality';

export interface HealthDimensionComponent {
  metricId: string;
  label: string;
  rawValue: number | null;
  formattedValue: string;
  benchmarkRange: string;
  score: number | null; // 0-100 or null if insufficient data
  formula: string;
  status: 'strong' | 'adequate' | 'weak' | 'insufficient';
}

export interface HealthDimensionScore {
  id: HealthDimensionId;
  name: string;
  weight: number; // percentage e.g. 25
  score: number | null; // 0-100 or null when insufficient metrics
  methodology: string;
  availableMetrics: number;
  totalMetrics: number;
  components: HealthDimensionComponent[];
  observation: string;
}

export interface HealthScoreReport {
  overallScore: number | null;
  ratingLabel:
    | 'Strong Financial Health'
    | 'Satisfactory'
    | 'Watch / Moderate Risk'
    | 'Elevated Financial Risk'
    | 'Insufficient Data';
  industryProfileName: string;
  benchmarkSourceNote: string;
  availableDimensions: number;
  totalDimensions: number;
  completenessPct: number;
  dimensions: HealthDimensionScore[];
  strengths: string[];
  weaknesses: string[];
  actionableObservations: string[];
  historicalScores: { periodLabel: string; score: number | null }[];
  disclaimer: string;
}

export type RedFlagSeverity = 'low' | 'moderate' | 'high' | 'critical';

export interface RedFlagIndicator {
  id: string;
  title: string;
  category: 'cash_flow' | 'margins' | 'working_capital' | 'liquidity' | 'leverage' | 'earnings' | 'anomaly';
  severity: RedFlagSeverity;
  relevantFigures: string;
  historicalComparison: string;
  thresholdMethodology: string;
  explanation: string;
  implications: string;
  auditProcedures: string[];
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
  periodLabel?: string;
}

export interface DataReliabilityReport {
  isSampleData: boolean;
  completenessScore: number; // 0-100
  checksPassed: number;
  totalChecks: number;
  issues: ValidationIssue[];
}

export interface PeerCompanyEntry {
  id: string;
  name: string;
  industry: string;
  sourceLabel: string;
  reportingDate: string;
  periodLabel: string;
  currency: CurrencyCode;
  scale: ScaleUnit;
  fxRateToTarget: number; // multiplier to convert peer monetary figures to active company currency & scale
  isReferencePreset?: boolean;
  revenue: number;
  prevRevenue: number | null;
  grossProfit: number;
  ebitda: number;
  ebit: number;
  netIncome: number;
  currentAssets: number;
  inventory: number;
  currentLiabilities: number;
  totalAssets: number;
  totalDebt: number;
  totalEquity: number;
  operatingCashFlow: number;
  capex: number;
}


export type AccountClass = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export type StatementTargetKey =
  | 'is.revenue'
  | 'is.cogs'
  | 'is.rdExpense'
  | 'is.smExpense'
  | 'is.gaExpense'
  | 'is.depreciationAmortization'
  | 'is.interestExpense'
  | 'is.taxExpense'
  | 'bs.cashAndEquivalents'
  | 'bs.accountsReceivable'
  | 'bs.inventory'
  | 'bs.otherCurrentAssets'
  | 'bs.ppeNet'
  | 'bs.intangibleAssets'
  | 'bs.accountsPayable'
  | 'bs.shortTermDebt'
  | 'bs.otherCurrentLiabilities'
  | 'bs.longTermDebt'
  | 'bs.otherNonCurrentLiabilities'
  | 'bs.commonStock'
  | 'bs.retainedEarnings'
  | 'cf.capex'
  | 'cf.dividendsPaid'
  | 'ignore';

export type MappingSource = 'explicit' | 'keyword' | 'code_range' | 'manual' | 'unmapped';

export interface JournalEntryRow {
  id: string;
  entryId: string;
  date: string;
  periodLabel: string;
  accountCode: string;
  accountName: string;
  accountClass?: AccountClass;
  debit: number;
  credit: number;
  description: string;
}

export interface TrialBalanceAccount {
  id: string;
  accountCode: string;
  accountName: string;
  accountClass: AccountClass;
  normalBalance: 'debit' | 'credit';
  /** Signed Debit - Credit balance per period label */
  netByPeriod: Record<string, number>;
  mappedTarget: StatementTargetKey | '';
  mappingSource: MappingSource;
}

export type AccountingStandardType = 'CONCEPTUAL' | 'IAS' | 'IFRS';

export type AccountingTopicCategory =
  | 'Presentation & Reporting'
  | 'Assets, Leases & Intangibles'
  | 'Revenue, Taxes & Grants'
  | 'Liabilities, Provisions & Benefits'
  | 'Financial Instruments'
  | 'Group, Consolidation & Equity'
  | 'Specialized & Sustainability';

export interface AccountingStandardDoc {
  code: string;
  standardType: AccountingStandardType;
  title: string;
  topic: AccountingTopicCategory;
  status: 'Active' | 'Transitional / Legacy Ref';
  effectiveNote: string;
  objectiveAndScope: string;
  recognitionAndMeasurement: string[];
  presentationAndDisclosure: string[];
  statementImpact: string;
  workedExample: {
    title: string;
    scenario: string;
    calculationOrJournal: string[];
    financialImpact: string;
  };
  corpSightLink?: {
    nav: NavSection;
    label: string;
  };
}

export type AuditingSeriesCode = 'QM' | '200' | '300-450' | '500' | '600' | '700' | '800';

export interface AuditingStandardDoc {
  code: string;
  series: AuditingSeriesCode;
  seriesLabel: string;
  title: string;
  effectiveNote: string;
  objective: string;
  keyRequirements: string[];
  coreProcedures: string[];
  documentationAndReporting: string[];
  practicalExample: {
    title: string;
    scenario: string;
    auditSteps: string[];
    opinionImpact: string;
  };
  corpSightLink?: {
    nav: NavSection;
    label: string;
  };
}
