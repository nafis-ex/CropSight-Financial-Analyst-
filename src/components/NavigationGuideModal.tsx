import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  FileSpreadsheet,
  GitMerge,
  Globe2,
  HelpCircle,
  History,
  Info,
  LayoutGrid,
  ListChecks,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { NavSection } from '../types/financial';

export interface TourStepSpec {
  id: string;
  nav: NavSection;
  group: 'Executive Intelligence' | 'Statements & Valuation' | 'Standards & Assurance';
  title: string;
  summary: string;
  checklist: string[];
  actionTip: string;
}

export const GUIDED_TOUR_STEPS: TourStepSpec[] = [
  {
    id: 'tour-overview',
    nav: 'overview',
    group: 'Executive Intelligence',
    title: '1. Dashboard Overview & Formula Inspector',
    summary:
      'Your command center for Revenue & Growth, Profitability, Free Cash Flow (OCF − CapEx), and Liquidity & Solvency across every reporting period.',
    checklist: [
      'Pick a preset or your uploaded company in the left sidebar (Active Company Dataset).',
      'Select your Display Currency (150+ currencies) and active reporting period in the top-right bar.',
      'Click the (i) icon on any KPI card to verify exact inputs and underlying formulas.',
    ],
    actionTip:
      'Use "Customize Widgets" on the dashboard to reorder charts or switch between bar, line, and area views.',
  },
  {
    id: 'tour-intelligence',
    nav: 'intelligence',
    group: 'Executive Intelligence',
    title: '2. Financial Health Score & 12 Red Flags',
    summary:
      'Inspect the transparent 0–100 Health Score across 5 weighted dimensions (Profitability, Liquidity, Solvency, Efficiency, Cash Quality) plus automated risk alerts.',
    checklist: [
      'Check overall score and completeness % to see how many metrics have valid statement inputs.',
      'Review any High or Moderate red-flag cards for revenue-vs-cash divergence or leverage strain.',
      'Read recommended audit procedures inside each red-flag card to investigate root causes.',
    ],
    actionTip:
      'Missing fields are never scored as zero—Corp Sight clearly discloses completeness and exact benchmark thresholds.',
  },
  {
    id: 'tour-historical',
    nav: 'historical',
    group: 'Executive Intelligence',
    title: '3. Historical Trends (3–5 Years)',
    summary:
      'Evaluate multi-year or multi-quarter revenue trajectory, margin expansion/compression, operating leverage, and balance sheet progression side by side.',
    checklist: [
      'Toggle between Financial Summary, Margins & Ratios, and Cash Quality views.',
      'Spot inflection points where Revenue grew faster than Operating Cash Flow or Expenses.',
      'Click any period column or switch the active period selector to cross-check details.',
    ],
    actionTip:
      'For annual comparability, confirm whether your uploaded dataset uses quarterly or annual periods.',
  },
  {
    id: 'tour-peers',
    nav: 'peers',
    group: 'Executive Intelligence',
    title: '4. Peer Benchmarking',
    summary:
      'Compare your target company against competitors across 13 standardized financial metrics with automatic scale and FX normalization.',
    checklist: [
      'Click "Load Reference Peers", "Add Peer Manually", or "Import Peer Excel / CSV".',
      'If a peer reports in a different currency (e.g. USD vs BDT), enter the FX rate in the table.',
      'Select different metrics in Visual Peer Comparison and review Competitive Strengths vs Gaps.',
    ],
    actionTip:
      'Always verify the FX conversion rate when comparing local companies against foreign global peers.',
  },
  {
    id: 'tour-statements',
    nav: 'statements',
    group: 'Statements & Valuation',
    title: '5. Financial Statements & Line-Item Editor',
    summary:
      'Inspect or directly edit Income Statement, Balance Sheet, and Cash Flow Statement line items across all reporting periods with real-time validation.',
    checklist: [
      'Download the Excel template or upload your own multi-period Excel/CSV statements.',
      'Edit any cell directly—totals, margins, ratios, and charts recalculate instantaneously.',
      'Confirm the Balance Sheet tie-out indicator shows Balanced (Assets = Liabilities + Equity).',
    ],
    actionTip:
      'Click "+ Add Period" to append a new quarter or fiscal year to your active financial model.',
  },
  {
    id: 'tour-accounting',
    nav: 'accounting',
    group: 'Statements & Valuation',
    title: '6. Trial Balance & Automated GL Mapping',
    summary:
      'Convert raw general ledger Trial Balances or Journal Entry Dumps into IFRS-aligned Financial Statements without manual spreadsheet formulas.',
    checklist: [
      'Download either the Trial Balance Template or Journal Entry Dump Template.',
      'Upload your CSV/Excel file and confirm Total Debits equal Total Credits.',
      'Review auto-mapped GL targets, adjust any unmapped rows, and click "Publish Mapped Statements".',
    ],
    actionTip:
      'Publishing pushes your balanced statements directly into Overview, Health Score, Ratios, and Export.',
  },
  {
    id: 'tour-ratios',
    nav: 'ratios',
    group: 'Statements & Valuation',
    title: '7. Ratio Intelligence Matrix',
    summary:
      'Examine deep operational and credit ratios grouped by Liquidity, Profitability, Leverage, and Efficiency with sparklines and historical context.',
    checklist: [
      'Filter by Liquidity, Profitability, Leverage, or Efficiency tabs.',
      'Inspect Working Capital cycle indicators (Receivable Days, Inventory Days, Asset Turnover).',
      'Compare current-period ratios against prior periods using the inline sparkline trends.',
    ],
    actionTip:
      'Pay close attention to Interest Coverage and Debt-to-Equity if evaluating creditworthiness.',
  },
  {
    id: 'tour-cashflow',
    nav: 'cashflow',
    group: 'Statements & Valuation',
    title: '8. Cash Flow & Liquidity Bridge',
    summary:
      'Analyze Operating Cash Flow (OCF), Investing outflows (CapEx), Financing flows, Free Cash Flow (FCF = OCF − CapEx), and cash conversion quality.',
    checklist: [
      'Verify Operating Cash Flow exceeds or closely tracks Net Income (Cash Conversion >= 80%).',
      'Check whether CapEx is funded organically by OCF rather than new debt issuance.',
      'Review Ending Cash bridge consistency across consecutive periods.',
    ],
    actionTip:
      'Persistent negative Free Cash Flow despite positive Net Income signals working-capital buildup or heavy CapEx.',
  },
  {
    id: 'tour-stockmarket',
    nav: 'stockmarket',
    group: 'Statements & Valuation',
    title: '9. Stock Market Overview & Valuation Multiples',
    summary:
      'Calculate Market Cap, Enterprise Value, P/E, EV/EBITDA, P/B, Dividend Yield, and Valuation Health across global exchanges including DSE & CSE.',
    checklist: [
      'Select your company exchange (e.g. DSE, CSE, NYSE, NASDAQ, LSE) and ticker symbol.',
      'Enter current Share Price and Diluted Shares Outstanding.',
      'Review live implied P/E, EV/EBITDA, Price-to-Book, and Earnings Yield valuation bands.',
    ],
    actionTip:
      'Use Share Price sensitivity to test upside/downside multiples before generating valuation reports.',
  },
  {
    id: 'tour-ias-ifrs',
    nav: 'ias-ifrs',
    group: 'Standards & Assurance',
    title: '10. IAS & IFRS Accounting Standards Reference',
    summary:
      'Searchable complete library covering the Conceptual Framework, IAS 1–41, IFRS 1–19 (including IFRS 18 & 19), and IFRS S1/S2 sustainability disclosures.',
    checklist: [
      'Search by standard number (e.g. "IFRS 16", "IAS 36") or accounting topic.',
      'Review Recognition, Initial/Subsequent Measurement rules, and Statement Impacts.',
      'Open the Worked Numerical & Journal Entry Examples to verify Dr/Cr accounting treatment.',
    ],
    actionTip:
      'Use this section whenever mapping complex Trial Balance items like leases, impairment, or deferred tax.',
  },
  {
    id: 'tour-isa',
    nav: 'isa',
    group: 'Standards & Assurance',
    title: '11. ISA Auditing Standards + Cloud Save & Export',
    summary:
      'Complete IAASB auditing playbook (ISQM 1–2 and ISA 200–810) covering risk assessment, materiality, fraud, going concern, KAMs, and audit opinions.',
    checklist: [
      'Search any ISA number (e.g. "ISA 315", "ISA 570", "ISA 701") for audit procedures & case studies.',
      'Click your Account badge in the top-right header to save your workspace privately to the cloud.',
      'Click "Export PDF / Excel" in the top-right header to download charts, statements, and reports.',
    ],
    actionTip:
      'Visit Dashboard Overview right before exporting to ensure all rendered trend charts capture cleanly in your PDF.',
  },
];

interface ModuleGuideCard {
  nav: NavSection;
  tourIndex: number;
  group: 'Executive Intelligence' | 'Statements & Valuation' | 'Standards & Assurance';
  title: string;
  purpose: string;
  requiredInputs: string;
  executionSteps: [string, string, string];
  expectedOutcome: string;
  watchOut: string;
  icon: React.ReactNode;
}

const MODULE_CARDS: ModuleGuideCard[] = [
  {
    nav: 'overview',
    tourIndex: 0,
    group: 'Executive Intelligence',
    title: 'Dashboard Overview',
    purpose:
      'Four-pillar KPI cards, customizable multi-period charts, and click-to-inspect calculation formulas.',
    requiredInputs: 'Active company dataset with at least 1 period (2+ periods recommended for growth deltas).',
    executionSteps: [
      'Confirm Active Company Dataset & Display Currency in the left sidebar.',
      'Choose the reporting period from the top-right dropdown selector.',
      'Click (i) on any KPI card to audit its formula and line-item values.',
    ],
    expectedOutcome: 'Immediate snapshot of Revenue Growth, Margins, FCF, Liquidity & Solvency.',
    watchOut: 'Wait to interpret growth deltas until at least 2 sequential periods are loaded.',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    nav: 'intelligence',
    tourIndex: 1,
    group: 'Executive Intelligence',
    title: 'Health Score & Red Flags',
    purpose:
      'Weighted 0–100 financial health score across 5 dimensions plus 12 automated risk & fraud checks.',
    requiredInputs: 'Income Statement, Balance Sheet, and Cash Flow Statement figures.',
    executionSteps: [
      'Check the overall 0–100 Health Score and Data Completeness % banner.',
      'Expand any of the 5 weighted dimensions to see exact metric benchmarks.',
      'Inspect triggered Red Flag cards and review suggested audit procedures.',
    ],
    expectedOutcome: 'Clear diagnostic of earnings quality, liquidity stress, and leverage risk.',
    watchOut: 'High completeness requires Cash Flow & prior-period data; missing items are disclosed, not zeroed.',
    icon: <ShieldAlert className="w-4 h-4" />,
  },
  {
    nav: 'historical',
    tourIndex: 2,
    group: 'Executive Intelligence',
    title: 'Historical Trends (3–5Y)',
    purpose:
      'Multi-period trajectory tables and charts tracking revenue scaling, margin stability, and capital shifts.',
    requiredInputs: '2 to 24 sequential reporting periods loaded in the active workspace.',
    executionSteps: [
      'Switch tabs between Summary Metrics, Margins & Ratios, and Balance/Cash progression.',
      'Compare multi-period compound direction rather than single-quarter spikes.',
      'Spot diverging lines (e.g., Revenue rising while Gross Margin or OCF falls).',
    ],
    expectedOutcome: 'Multi-year trend proof for board decks, credit memos, or investment theses.',
    watchOut: 'Avoid mixing quarterly and annual periods inside the same upload file.',
    icon: <History className="w-4 h-4" />,
  },
  {
    nav: 'peers',
    tourIndex: 3,
    group: 'Executive Intelligence',
    title: 'Peer Benchmarking',
    purpose:
      'Side-by-side competitor matrix across 13 standardized financial metrics with FX and scale alignment.',
    requiredInputs: 'Active target company plus 1+ loaded, manually entered, or uploaded peer statements.',
    executionSteps: [
      'Click "Load Reference Peers", "Add Peer Manually", or "Import Peer Excel / CSV".',
      'Verify each peer native currency/scale and update "FX to Target Currency" if needed.',
      'Pick comparison charts and inspect Competitive Strengths vs Watch Areas vs peer median.',
    ],
    expectedOutcome: 'Apples-to-apples competitive ranking on growth, margins, leverage, and returns.',
    watchOut: 'Foreign peers default to FX = 1 until you supply their exchange rate to your target currency.',
    icon: <Users className="w-4 h-4" />,
  },
  {
    nav: 'statements',
    tourIndex: 4,
    group: 'Statements & Valuation',
    title: 'Financial Statements',
    purpose:
      'Full Income Statement, Balance Sheet, and Cash Flow Statement editor with live accounting balance checks.',
    requiredInputs: 'Excel/CSV statement upload, template import, manual entry, or published Trial Balance.',
    executionSteps: [
      'Download the Excel Template if starting from scratch, or upload your own spreadsheet.',
      'Review Income Statement, Balance Sheet, and Cash Flow rows across period columns.',
      'Verify the Balance Check badge reads Balanced (Assets = Liabilities + Equity).',
    ],
    expectedOutcome: 'Verified, clean multi-period financial statements powering every analytics screen.',
    watchOut: 'An out-of-balance Balance Sheet will flag a warning until Assets equal Liabilities + Equity.',
    icon: <FileSpreadsheet className="w-4 h-4" />,
  },
  {
    nav: 'accounting',
    tourIndex: 5,
    group: 'Statements & Valuation',
    title: 'Trial Balance & GL Mapping',
    purpose:
      'Automated ingestion of raw Trial Balances or Journal Entry Dumps into IFRS-structured statements.',
    requiredInputs: 'Raw Trial Balance or Journal Entry Dump CSV/Excel with Account Codes, Names & Dr/Cr.',
    executionSteps: [
      'Download the Trial Balance or Journal Dump template to match required columns.',
      'Upload your raw ledger and confirm Total Debits equal Total Credits per period.',
      'Review auto-mapped GL targets, fix any unmapped lines, and click "Publish Mapped Statements".',
    ],
    expectedOutcome: 'Automated, balanced Income Statement, Balance Sheet & Cash Flow ready for analysis.',
    watchOut: 'Ensure Debits = Credits and no critical accounts remain unmapped before publishing.',
    icon: <GitMerge className="w-4 h-4" />,
  },
  {
    nav: 'ratios',
    tourIndex: 6,
    group: 'Statements & Valuation',
    title: 'Ratio Intelligence',
    purpose:
      'Detailed calculation matrix across Liquidity, Profitability, Leverage, and Efficiency with sparklines.',
    requiredInputs: 'Balanced Income Statement and Balance Sheet values.',
    executionSteps: [
      'Switch category filters (All, Liquidity, Profitability, Leverage, Efficiency).',
      'Inspect trend sparklines and period-over-period directional shifts.',
      'Check Working Capital days (Receivable Days, Inventory Days) for cash traps.',
    ],
    expectedOutcome: 'Full ratio breakdown ready for credit underwriting or financial modeling.',
    watchOut: 'Turnover and ROE/ROA ratios rely on non-zero Revenue, Assets, and Equity.',
    icon: <TrendingUp className="w-4 h-4" />,
  },
  {
    nav: 'cashflow',
    tourIndex: 7,
    group: 'Statements & Valuation',
    title: 'Cash Flow & Liquidity',
    purpose:
      'Operating Cash Flow, CapEx, Free Cash Flow bridge, and OCF-to-Net-Income cash quality check.',
    requiredInputs: 'Operating Cash Flow, CapEx, Financing Cash Flows, and Beginning/Ending Cash.',
    executionSteps: [
      'Verify Free Cash Flow (OCF − CapEx) is positive and sustainable.',
      'Check Cash Conversion (OCF / Net Income) to confirm profits turn into real cash.',
      'Review Debt Issued/Repaid and Dividends Paid under Financing activities.',
    ],
    expectedOutcome: 'Confidence that earnings are backed by cash rather than aggressive accruals.',
    watchOut: 'Enter CapEx as a positive outflow amount matching the template convention.',
    icon: <Wallet className="w-4 h-4" />,
  },
  {
    nav: 'stockmarket',
    tourIndex: 8,
    group: 'Statements & Valuation',
    title: 'Stock Market Overview',
    purpose:
      'Public-equity multiples (P/E, EV/EBITDA, P/B, Dividend Yield) across DSE, CSE & global exchanges.',
    requiredInputs: 'Share Price, Diluted Shares Outstanding, Exchange selection, and Statement Net Debt/EBITDA.',
    executionSteps: [
      'Choose the listing exchange (DSE, CSE, NYSE, NASDAQ, LSE, etc.) and ticker symbol.',
      'Enter current Share Price and Shares Outstanding in the Market Valuation Inputs card.',
      'Evaluate Market Cap, Enterprise Value, P/E, EV/EBITDA, and Valuation Health score.',
    ],
    expectedOutcome: 'Complete equity valuation summary linked live to company fundamentals.',
    watchOut: 'Double-check Share Count scale (e.g. Millions vs Actual) matches your statement scale.',
    icon: <Globe2 className="w-4 h-4" />,
  },
  {
    nav: 'ias-ifrs',
    tourIndex: 9,
    group: 'Standards & Assurance',
    title: 'IAS & IFRS Standards',
    purpose:
      'Complete searchable reference for Conceptual Framework, IAS 1–41, IFRS 1–19, and IFRS S1/S2.',
    requiredInputs: 'No data upload needed—filter by category or search any standard number/topic.',
    executionSteps: [
      'Search by standard code (e.g. IFRS 15, IAS 16) or topic keyword.',
      'Inspect Objective, Scope, Recognition & Measurement criteria, and Disclosures.',
      'Review the Worked Journal Entry & Numerical Example to verify Dr/Cr treatment.',
    ],
    expectedOutcome: 'Authoritative IFRS compliance check while preparing or auditing financial statements.',
    watchOut: 'Cross-check superseded IAS references (e.g., IAS 11/18 -> IFRS 15, IAS 17 -> IFRS 16).',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    nav: 'isa',
    tourIndex: 10,
    group: 'Standards & Assurance',
    title: 'ISA Auditing Standards',
    purpose:
      'Complete IAASB auditing reference covering ISQM 1–2 and ISA 200–810 with field procedures.',
    requiredInputs: 'No data upload needed—filter by audit stage or search any ISA number.',
    executionSteps: [
      'Filter by Audit Stage (Risk Assessment, Audit Evidence, Reporting, Specialized Areas).',
      'Inspect Core Auditor Objectives, Mandatory Procedures, and Documentation requirements.',
      'Connect Red Flag alerts from Health Score directly to ISA fraud/going-concern procedures.',
    ],
    expectedOutcome: 'Audit-ready procedural checklist aligned with international assurance standards.',
    watchOut: 'Combine ISA 315/330 risk responses with quantitative Red Flags found in Health Score.',
    icon: <ClipboardCheck className="w-4 h-4" />,
  },
];

interface ChecklistMilestone {
  id: string;
  step: string;
  title: string;
  detail: string;
  targetNav: NavSection;
  ctaLabel: string;
}

const FIRST_PROJECT_MILESTONES: ChecklistMilestone[] = [
  {
    id: 'm1-setup',
    step: '01',
    title: 'Select Company Profile & Reporting Currency',
    detail:
      'In the left sidebar, pick an illustrative company preset (or "Blank Custom Company" to start fresh) and choose any of 150+ Display Currencies.',
    targetNav: 'overview',
    ctaLabel: 'Go to Dashboard Overview',
  },
  {
    id: 'm2-ingest',
    step: '02',
    title: 'Import Financial Statements OR Map a Raw Trial Balance',
    detail:
      'Have raw ledger books? Open Trial Balance & GL Mapping to upload your TB/Journal Dump and auto-generate statements. Have finished statements? Open Financial Statements to upload or edit them directly.',
    targetNav: 'accounting',
    ctaLabel: 'Open Trial Balance & GL Mapping',
  },
  {
    id: 'm3-verify',
    step: '03',
    title: 'Verify Balance Sheet Tie-Out & Formula Accuracy',
    detail:
      'Confirm Assets = Liabilities + Equity in Financial Statements, then click (i) on Dashboard KPI cards to verify exact Growth, Margin, and FCF calculations.',
    targetNav: 'statements',
    ctaLabel: 'Verify Financial Statements',
  },
  {
    id: 'm4-risk',
    step: '04',
    title: 'Screen Health Score, Ratios & Cash Quality',
    detail:
      'Open Health Score & Red Flags to review your 0–100 rating and 12 risk checks, then inspect Working Capital days in Ratio Intelligence and OCF conversion in Cash Flow.',
    targetNav: 'intelligence',
    ctaLabel: 'Inspect Health & Red Flags',
  },
  {
    id: 'm5-benchmark',
    step: '05',
    title: 'Benchmark Against Peers & Compute Stock Multiples',
    detail:
      'Load or upload competitors in Peer Benchmarking (setting FX rates for foreign peers), then enter Share Price & Shares in Stock Market Overview for P/E & EV/EBITDA.',
    targetNav: 'peers',
    ctaLabel: 'Open Peer Benchmarking',
  },
  {
    id: 'm6-export',
    step: '06',
    title: 'Cross-Check Standards, Save to Cloud & Export Report',
    detail:
      'Consult IAS/IFRS & ISA guides if needed, save your dataset via your Account button in the header, and click "Export PDF / Excel" for board-ready charts and tables.',
    targetNav: 'overview',
    ctaLabel: 'Return to Dashboard & Export',
  },
];

const DATA_PATHS = [
  {
    badge: 'Path A · Raw Books',
    title: 'Trial Balance Upload (CSV / Excel)',
    bestFor: 'Accountants & auditors starting from an unmapped general ledger Trial Balance.',
    steps: 'Download TB template -> Verify Dr = Cr -> Auto-Map GL -> Publish Statements.',
    target: 'accounting' as NavSection,
    cta: 'Open TB Mapping',
  },
  {
    badge: 'Path B · Transactions',
    title: 'Journal Entry Dump Upload',
    bestFor: 'Teams exporting raw Debit/Credit journal voucher logs from ERP or Tally/QuickBooks.',
    steps: 'Download Journal Dump template -> Upload voucher log -> Auto-aggregate into TB & Statements.',
    target: 'accounting' as NavSection,
    cta: 'Open Journal Dump',
  },
  {
    badge: 'Path C · Finished Reports',
    title: 'Financial Statements Import / Editor',
    bestFor: 'Analysts & investors with existing multi-year P&L, Balance Sheet & Cash Flow tables.',
    steps: 'Click Import Excel/CSV or Download Template -> Edit cells -> Auto-sync all ratios & charts.',
    target: 'statements' as NavSection,
    cta: 'Open Statements',
  },
];

const TROUBLESHOOTING_FAQ = [
  {
    issue: 'Balance Sheet shows "Out of Balance"',
    fix: 'Open Financial Statements and compare Total Assets vs Total Liabilities + Equity for the flagged period—check Retained Earnings, Other Current Liabilities, or Debt.',
  },
  {
    issue: 'Trial Balance will not publish',
    fix: 'Verify Total Debits equal Total Credits within each period and assign a statement category to any row marked "Unmapped".',
  },
  {
    issue: 'Foreign peer comparison numbers look huge or tiny',
    fix: 'In Peer Benchmarking -> Selected Companies table, update the "FX to [Currency]" column (e.g., 120 for USD to BDT) and verify Native Unit scale (Millions vs Thousands).',
  },
  {
    issue: 'P/E or EV/EBITDA displays N/A in Stock Market Overview',
    fix: 'Enter non-zero Share Price and Shares Outstanding in Market Valuation Inputs, and confirm Net Income / EBITDA is positive for meaningful positive multiples.',
  },
  {
    issue: 'How do I keep my first project permanently?',
    fix: 'Click your Account name button in the top-right header and click "Save Now" to back up your company profile, periods, and peers to your private cloud workspace.',
  },
];

const STORAGE_KEY_GUIDE_PROGRESS = 'corpsight_guide_checklist_v1';

interface NavigationGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (nav: NavSection) => void;
  onStartTour: () => void;
  onStartTourAtStep?: (stepIndex: number) => void;
  currentNav?: NavSection;
}

export const NavigationGuideModal: React.FC<NavigationGuideModalProps> = ({
  open,
  onClose,
  onNavigate,
  onStartTour,
  onStartTourAtStep,
  currentNav,
}) => {
  const [activeTab, setActiveTab] = useState<'checklist' | 'sections' | 'data'>('checklist');
  const [groupFilter, setGroupFilter] = useState<'ALL' | ModuleGuideCard['group']>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GUIDE_PROGRESS);
      if (saved) return JSON.parse(saved) as Record<string, boolean>;
    } catch {
      // Ignore storage failures
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_GUIDE_PROGRESS, JSON.stringify(completedMilestones));
    } catch {
      // Ignore storage failures
    }
  }, [completedMilestones]);

  if (!open) return null;

  const toggleMilestone = (id: string) => {
    setCompletedMilestones((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = FIRST_PROJECT_MILESTONES.filter((m) => completedMilestones[m.id]).length;
  const progressPct = Math.round((completedCount / FIRST_PROJECT_MILESTONES.length) * 100);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleModules = MODULE_CARDS.filter((m) => {
    const matchesGroup = groupFilter === 'ALL' || m.group === groupFilter;
    if (!matchesGroup) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      m.title,
      m.group,
      m.purpose,
      m.requiredInputs,
      m.expectedOutcome,
      m.watchOut,
      ...m.executionSteps,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const handleLaunchSectionTour = (tourIdx: number) => {
    onClose();
    if (onStartTourAtStep) {
      onStartTourAtStep(tourIdx);
    } else {
      onStartTour();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nav-guide-title"
    >
      <div className="w-full max-w-5xl rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden max-h-[92dvh] sm:max-h-[90vh] flex flex-col">
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 shrink-0"
        />

        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-sky-100 dark:border-slate-800 bg-gradient-to-r from-white via-sky-50/70 to-indigo-50/70 dark:from-slate-900 dark:to-slate-950 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="nav-guide-title" className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                Corp Sight Complete Playbook &amp; First-Project Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Step-by-step roadmap, inputs, formulas, and execution steps for every single module
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartTour();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start Live Tour (11 Steps)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation guide"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Guide Navigation Tabs */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-sky-100/80 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700">
            {[
              {
                id: 'checklist' as const,
                label: 'First-Project Roadmap (6 Steps)',
                icon: <ListChecks className="w-3.5 h-3.5" />,
              },
              {
                id: 'sections' as const,
                label: 'All 11 Section Playbooks',
                icon: <BookOpen className="w-3.5 h-3.5" />,
              },
              {
                id: 'data' as const,
                label: 'Data Import & Troubleshooting',
                icon: <HelpCircle className="w-3.5 h-3.5" />,
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            First-Project Progress:{' '}
            <strong className="font-mono text-blue-700 dark:text-sky-300">
              {completedCount}/{FIRST_PROJECT_MILESTONES.length} ({progressPct}%)
            </strong>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-xs">
          {activeTab === 'checklist' && (
            <div className="space-y-5">
              {/* Progress Summary Banner */}
              <div className="rounded-xl border border-sky-200/80 dark:border-slate-800 bg-gradient-to-r from-sky-50/70 via-white to-indigo-50/70 dark:from-slate-950 dark:to-slate-900 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                    <span>Interactive First-Project Execution Checklist</span>
                  </div>
                  {completedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setCompletedMilestones({})}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Progress</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Follow these 6 milestones in order to run your first financial analysis, audit check, peer comparison, and valuation export from start to finish. Check off milestones as you complete them—progress saves automatically.
                </p>
                <div className="h-2 w-full rounded-full bg-sky-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* 6 Interactive Milestones */}
              <div className="space-y-3">
                {FIRST_PROJECT_MILESTONES.map((m) => {
                  const done = !!completedMilestones[m.id];
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                        done
                          ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleMilestone(m.id)}
                          aria-label={done ? `Mark ${m.title} incomplete` : `Mark ${m.title} complete`}
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            done
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-sky-400">
                              STEP {m.step}
                            </span>
                            <h3
                              className={`text-xs font-bold ${
                                done
                                  ? 'line-through text-slate-500 dark:text-slate-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {m.title}
                            </h3>
                          </div>
                          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                            {m.detail}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(m.targetNav);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 bg-sky-50/80 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-blue-700 dark:text-sky-300 font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>{m.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Pro Controls Strip */}
              <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Formula Inspector</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Click <strong>(i)</strong> on any KPI card to audit exact inputs &amp; math.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Download className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">PDF &amp; Excel Exports</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Exports bundle rendered charts, statements, ratios, and red flags.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Private Cloud Sync</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Click your name in the header to save &amp; reload datasets anywhere.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sections' && (
            <div className="space-y-4">
              {/* Filter + Search Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any section, input, or step (e.g. Trial Balance, P/E, IFRS)..."
                    aria-label="Search section playbooks"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-sky-100/80 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700">
                  {(
                    [
                      'ALL',
                      'Executive Intelligence',
                      'Statements & Valuation',
                      'Standards & Assurance',
                    ] as const
                  ).map((grp) => {
                    const active = groupFilter === grp;
                    return (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setGroupFilter(grp)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-xs'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {grp === 'ALL' ? 'All Sections (11)' : grp}
                      </button>
                    );
                  })}
                </div>
              </div>

              {visibleModules.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-slate-500 dark:text-slate-400">
                  No sections match &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {visibleModules.map((mod) => {
                    const isCurrent = currentNav === mod.nav;
                    return (
                      <div
                        key={mod.nav}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                          isCurrent
                            ? 'border-blue-400 dark:border-sky-600 bg-sky-50/40 dark:bg-sky-950/20'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 hover:border-sky-300 dark:hover:border-sky-800'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                              <span className="p-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 text-blue-600 dark:text-sky-400">
                                {mod.icon}
                              </span>
                              <span>{mod.title}</span>
                            </div>
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                              {isCurrent ? 'Current View · ' : ''}
                              {mod.group}
                            </span>
                          </div>

                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {mod.purpose}
                          </p>

                          <div className="rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 px-3 py-2 space-y-1">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Inputs Needed
                            </div>
                            <div className="text-[11px] text-slate-700 dark:text-slate-300">
                              {mod.requiredInputs}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                              How to Execute
                            </div>
                            <ol className="list-decimal pl-4 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                              {mod.executionSteps.map((stepText, idx) => (
                                <li key={idx}>{stepText}</li>
                              ))}
                            </ol>
                          </div>

                          <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 pt-1">
                            <div>
                              <strong className="text-emerald-700 dark:text-emerald-400">
                                Outcome:{' '}
                              </strong>
                              {mod.expectedOutcome}
                            </div>
                            <div>
                              <strong className="text-amber-700 dark:text-amber-400">
                                Watch Out:{' '}
                              </strong>
                              {mod.watchOut}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleLaunchSectionTour(mod.tourIndex)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3 text-blue-600 dark:text-sky-400" />
                            <span>Walk Me Through</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigate(mod.nav);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-blue-700 dark:text-sky-300 font-semibold transition-colors cursor-pointer"
                          >
                            <span>Open {mod.title}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-6">
              {/* 3 Ways to Load Data */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Upload className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                  <span>3 Ways to Load Your Company Data</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {DATA_PATHS.map((dp) => (
                    <div
                      key={dp.title}
                      className="rounded-xl border border-sky-200/80 dark:border-slate-800 bg-sky-50/40 dark:bg-slate-950/70 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="text-[11px] font-mono font-bold text-blue-700 dark:text-sky-400">
                          {dp.badge}
                        </div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                          {dp.title}
                        </h3>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          {dp.bestFor}
                        </p>
                        <div className="text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg p-2.5">
                          {dp.steps}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(dp.target);
                          onClose();
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        <span>{dp.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Common First-Project Troubleshooting */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Common First-Project Fixes &amp; Tips</span>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950/60">
                  {TROUBLESHOOTING_FAQ.map((faq) => (
                    <div key={faq.issue} className="p-4 space-y-1">
                      <div className="font-bold text-slate-900 dark:text-white">{faq.issue}</div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {faq.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface GuidedTourWidgetProps {
  activeStepIndex: number | null;
  onChangeStep: (nextIdx: number) => void;
  onCloseTour: () => void;
  onOpenGuide?: () => void;
}

export const GuidedTourWidget: React.FC<GuidedTourWidgetProps> = ({
  activeStepIndex,
  onChangeStep,
  onCloseTour,
  onOpenGuide,
}) => {
  if (activeStepIndex === null) return null;
  const step = GUIDED_TOUR_STEPS[activeStepIndex];
  if (!step) return null;

  const isFirst = activeStepIndex === 0;
  const isLast = activeStepIndex === GUIDED_TOUR_STEPS.length - 1;

  return (
    <aside
      aria-label="Interactive Corp Sight Guided Tour"
      className="fixed bottom-4 right-4 z-40 w-[min(440px,calc(100vw-2rem))] rounded-2xl border border-sky-300 dark:border-sky-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="h-[3px] bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600"
      />
      <div className="p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-blue-700 dark:text-sky-300">
            <Compass className="w-4 h-4 shrink-0" />
            <span>
              Guided Tour · Step {activeStepIndex + 1} of {GUIDED_TOUR_STEPS.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="px-2 py-1 rounded-md text-[11px] font-semibold text-blue-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Full Playbook
              </button>
            )}
            <button
              type="button"
              onClick={onCloseTour}
              aria-label="Exit guided tour"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clickable Step Progress Bar */}
        <div className="grid grid-cols-11 gap-1" role="group" aria-label="Tour step progress">
          {GUIDED_TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              title={s.title}
              aria-label={`Jump to ${s.title}`}
              onClick={() => onChangeStep(idx)}
              className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                idx <= activeStepIndex
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600'
                  : 'bg-sky-100 dark:bg-slate-800 hover:bg-sky-200 dark:hover:bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            {step.group}
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</h3>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{step.summary}</p>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3 py-2 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Do This Next
            </div>
            <ol className="list-decimal pl-4 space-y-0.5 text-[11px] text-slate-700 dark:text-slate-300">
              {step.checklist.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-lg bg-sky-50/80 dark:bg-slate-950 border border-sky-200/70 dark:border-slate-800 px-3 py-2 text-[11px] text-sky-900 dark:text-sky-200">
            <strong>Pro Tip: </strong>
            {step.actionTip}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onCloseTour}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            End Tour
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => onChangeStep(activeStepIndex - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={onCloseTour}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Finish Tour</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onChangeStep(activeStepIndex + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white font-semibold shadow-xs cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
