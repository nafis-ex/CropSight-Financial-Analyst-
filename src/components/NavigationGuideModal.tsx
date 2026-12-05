import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  FileSpreadsheet,
  GitMerge,
  Globe2,
  History,
  Info,
  LayoutGrid,
  Play,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { NavSection } from '../types/financial';

export interface TourStepSpec {
  id: string;
  nav: NavSection;
  title: string;
  summary: string;
  actionTip: string;
}

export const GUIDED_TOUR_STEPS: TourStepSpec[] = [
  {
    id: 'tour-overview',
    nav: 'overview',
    title: '1. Dashboard Overview & Formula Inspector',
    summary:
      'Monitor Revenue & Growth, Profitability, Cash Flow (FCF = OCF − CapEx), and Liquidity & Solvency in one place. Click the info (i) button on any KPI card to verify exact formulas and period figures.',
    actionTip:
      'Use the left sidebar to switch Active Company Dataset, change Display Currency (150+ currencies), or import an Excel/CSV file.',
  },
  {
    id: 'tour-intelligence',
    nav: 'intelligence',
    title: '2. Financial Health Score & Red Flag Detection',
    summary:
      'Inspect the transparent 0–100 Health Score across 5 weighted dimensions (Profitability, Liquidity, Solvency, Efficiency, Cash Flow Quality) alongside 12 automated financial red-flag checks.',
    actionTip:
      'Expand any dimension or red flag card to inspect thresholds, historical deltas, and recommended audit procedures.',
  },
  {
    id: 'tour-historical',
    nav: 'historical',
    title: '3. Historical Trends (3–5 Years)',
    summary:
      'Analyze multi-year quarterly or annual revenue, margin compression/expansion, cash conversion, and balance sheet strength over time.',
    actionTip:
      'Switch the active period selector in the top-right bar to focus any period across the entire app.',
  },
  {
    id: 'tour-peers',
    nav: 'peers',
    title: '4. Peer Benchmarking',
    summary:
      'Compare the active company side-by-side against competitors on Revenue Growth, Gross/EBITDA/Net Margins, Current Ratio, Debt-to-Equity, and ROA with automatic FX conversion.',
    actionTip:
      'Load preset peers or add custom competitor figures using the Peer Manager panel.',
  },
  {
    id: 'tour-accounting',
    nav: 'accounting',
    title: '5. Trial Balance & Automated GL Mapping',
    summary:
      'Download Trial Balance or Journal Entry Dump Excel/CSV templates, upload your raw accounting ledger, auto-map GL accounts, and publish balanced Financial Statements automatically.',
    actionTip:
      'Click "Publish Mapped Statements to Corp Sight" once your Trial Balance debits equal credits.',
  },
  {
    id: 'tour-statements',
    nav: 'statements',
    title: '6. Financial Statements & Line-Item Editor',
    summary:
      'Inspect or edit Income Statement, Balance Sheet, and Cash Flow Statement line items directly across periods with live Asset = Liabilities + Equity validation.',
    actionTip:
      'Add new reporting periods or import multi-period spreadsheets directly inside this workspace.',
  },
  {
    id: 'tour-stockmarket',
    nav: 'stockmarket',
    title: '7. Stock Market Overview & Valuation Multiples',
    summary:
      'Evaluate Market Cap, Enterprise Value, P/E, EV/EBITDA, P/B, Dividend Yield, and Valuation Health across global exchanges plus Dhaka (DSE) and Chittagong (CSE).',
    actionTip:
      'Adjust share price, share count, or exchange listing metadata to simulate real-time multiple sensitivity.',
  },
  {
    id: 'tour-standards',
    nav: 'ias-ifrs',
    title: '8. IAS / IFRS & ISA Standards + PDF / Excel Export',
    summary:
      'Reference all IAS 1–41, IFRS 1–19 (with worked journal examples), and ISA 200–810 under Standards & Assurance. When ready, click "Export PDF / Excel" in the top-right header to download charts and full reports.',
    actionTip:
      'Sign In or Sign Up anytime from the header or sidebar to back up your customized datasets to your private cloud account.',
  },
];

interface ModuleGuideCard {
  nav: NavSection;
  group: 'Executive Intelligence' | 'Statements & Valuation' | 'Standards & Assurance';
  title: string;
  purpose: string;
  whenToUse: string;
  icon: React.ReactNode;
}

const MODULE_CARDS: ModuleGuideCard[] = [
  {
    nav: 'overview',
    group: 'Executive Intelligence',
    title: 'Dashboard Overview',
    purpose: '4-pillar KPI cards, customizable trend charts, and calculation formula inspector.',
    whenToUse: 'Start here for an executive snapshot of performance and period-over-period growth.',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    nav: 'intelligence',
    group: 'Executive Intelligence',
    title: 'Health Score & Red Flags',
    purpose: 'Weighted 0–100 financial health score plus 12 automated risk & cash divergence checks.',
    whenToUse: 'Use for credit assessment, audit risk screening, and spotting working-capital strain.',
    icon: <ShieldAlert className="w-4 h-4" />,
  },
  {
    nav: 'historical',
    group: 'Executive Intelligence',
    title: 'Historical Trends (3–5Y)',
    purpose: 'Multi-period revenue, profitability, and cash flow trajectory comparisons.',
    whenToUse: 'Track multi-year consistency, margin compression, and seasonal patterns.',
    icon: <History className="w-4 h-4" />,
  },
  {
    nav: 'peers',
    group: 'Executive Intelligence',
    title: 'Peer Benchmarking',
    purpose: 'Cross-company profitability, liquidity, leverage, and efficiency benchmarking.',
    whenToUse: 'Compare against industry peers using FX-adjusted scale normalization.',
    icon: <Users className="w-4 h-4" />,
  },
  {
    nav: 'statements',
    group: 'Statements & Valuation',
    title: 'Financial Statements',
    purpose: 'Editable Income Statement, Balance Sheet, and Cash Flow Statement across all periods.',
    whenToUse: 'Inspect line items, verify balance checks, or paste/upload statement tables.',
    icon: <FileSpreadsheet className="w-4 h-4" />,
  },
  {
    nav: 'accounting',
    group: 'Statements & Valuation',
    title: 'Trial Balance & GL Mapping',
    purpose: 'Automated GL mapping from Trial Balance or Journal Entry Dump templates.',
    whenToUse: 'Upload raw accounting dumps to generate Corp Sight financial statements automatically.',
    icon: <GitMerge className="w-4 h-4" />,
  },
  {
    nav: 'ratios',
    group: 'Statements & Valuation',
    title: 'Ratio Intelligence',
    purpose: 'Deep ratio matrix across Liquidity, Profitability, Leverage, and Efficiency.',
    whenToUse: 'Examine Receivable Days, Inventory Days, Interest Coverage, ROE, and ROA.',
    icon: <TrendingUp className="w-4 h-4" />,
  },
  {
    nav: 'cashflow',
    group: 'Statements & Valuation',
    title: 'Cash Flow & Liquidity',
    purpose: 'Operating Cash Flow, CapEx, Free Cash Flow bridge, and cash conversion quality.',
    whenToUse: 'Verify whether reported net profit is backed by real cash generation.',
    icon: <Wallet className="w-4 h-4" />,
  },
  {
    nav: 'stockmarket',
    group: 'Statements & Valuation',
    title: 'Stock Market Overview',
    purpose: 'Equity multiples (P/E, EV/EBITDA, P/B), market cap, and DSE/CSE/global exchange data.',
    whenToUse: 'Perform equity valuation and public-market pricing checks.',
    icon: <Globe2 className="w-4 h-4" />,
  },
  {
    nav: 'ias-ifrs',
    group: 'Standards & Assurance',
    title: 'IAS & IFRS Standards',
    purpose: 'All IAS 1–41, Conceptual Framework, IFRS 1–19, and IFRS S1/S2 with worked examples.',
    whenToUse: 'Check accounting treatment, journal entries, and statement impact.',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    nav: 'isa',
    group: 'Standards & Assurance',
    title: 'ISA Auditing Standards',
    purpose: 'Complete IAASB ISA 200–810 and ISQM 1–2 requirements, procedures, and cases.',
    whenToUse: 'Plan audit procedures, materiality, going concern reviews, and opinion types.',
    icon: <ClipboardCheck className="w-4 h-4" />,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Load or Import Data',
    desc: 'Select a sample dataset in the left sidebar or click "Import Excel / CSV". Raw Trial Balances or Journal Entries belong in Trial Balance & GL Mapping.',
  },
  {
    step: '02',
    title: 'Set Currency & Period',
    desc: 'Pick any of 150+ Display Currencies in the sidebar and toggle the active reporting period from the top-right dropdown.',
  },
  {
    step: '03',
    title: 'Check Health & Red Flags',
    desc: 'Review Dashboard KPIs (click (i) to inspect formulas) then open Health Score & Red Flags to diagnose earnings quality and solvency risks.',
  },
  {
    step: '04',
    title: 'Benchmark, Value & Export',
    desc: 'Compare peers, test equity multiples in Stock Market Overview, consult IAS/IFRS & ISA guides, and export charts + tables to PDF or Excel.',
  },
];

interface NavigationGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (nav: NavSection) => void;
  onStartTour: () => void;
}

export const NavigationGuideModal: React.FC<NavigationGuideModalProps> = ({
  open,
  onClose,
  onNavigate,
  onStartTour,
}) => {
  const [groupFilter, setGroupFilter] = useState<'ALL' | ModuleGuideCard['group']>('ALL');

  if (!open) return null;

  const visibleModules =
    groupFilter === 'ALL'
      ? MODULE_CARDS
      : MODULE_CARDS.filter((m) => m.group === groupFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nav-guide-title"
    >
      <div className="w-full max-w-4xl rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 shrink-0"
        />

        {/* Header */}
        <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 bg-gradient-to-r from-white via-sky-50/70 to-indigo-50/70 dark:from-slate-900 dark:to-slate-950 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 id="nav-guide-title" className="text-base font-bold text-slate-900 dark:text-white">
                Corp Sight Navigation Guide &amp; Quick-Start Playbook
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Everything a new analyst needs to navigate, import data, analyze risk, and export reports accurately
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartTour();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start Interactive Tour (8 Steps)</span>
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

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* 4-Step Recommended Workflow */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              <Sparkles className="w-4 h-4" />
              <span>4-Step Recommended Workflow</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {WORKFLOW_STEPS.map((w) => (
                <div
                  key={w.step}
                  className="rounded-xl border border-sky-200/80 dark:border-slate-800 bg-gradient-to-b from-sky-50/60 to-white dark:from-slate-950 dark:to-slate-900 p-4 space-y-1.5"
                >
                  <div className="font-mono text-xs font-bold text-blue-600 dark:text-sky-400">
                    STEP {w.step}
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">{w.title}</div>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {w.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Complete Module Map */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                Complete Platform Map ({MODULE_CARDS.length} Modules)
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
                      {grp === 'ALL' ? 'All Sections' : grp}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {visibleModules.map((mod) => (
                <div
                  key={mod.nav}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 p-4 flex flex-col justify-between gap-3 hover:border-sky-300 dark:hover:border-sky-800 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                        <span className="p-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 text-blue-600 dark:text-sky-400">
                          {mod.icon}
                        </span>
                        <span>{mod.title}</span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {mod.group}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mod.purpose}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-300">When to use: </strong>
                      {mod.whenToUse}
                    </p>
                  </div>

                  <div className="flex justify-end">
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
              ))}
            </div>
          </section>

          {/* Key Controls Quick Reference */}
          <section className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Formula Inspector</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Click the <strong>(i)</strong> icon on any Dashboard KPI card to inspect exact formula inputs &amp; calculations.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Download className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">PDF &amp; Excel Exports</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Exports include rendered trend charts, statements, ratios, health score checks, and red flags.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Account &amp; Cloud Sync</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Sign in or sign up to save customized company datasets &amp; peer benchmarks privately across devices.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

interface GuidedTourWidgetProps {
  activeStepIndex: number | null;
  onChangeStep: (nextIdx: number) => void;
  onCloseTour: () => void;
}

export const GuidedTourWidget: React.FC<GuidedTourWidgetProps> = ({
  activeStepIndex,
  onChangeStep,
  onCloseTour,
}) => {
  if (activeStepIndex === null) return null;
  const step = GUIDED_TOUR_STEPS[activeStepIndex];
  if (!step) return null;

  const isFirst = activeStepIndex === 0;
  const isLast = activeStepIndex === GUIDED_TOUR_STEPS.length - 1;

  return (
    <aside
      aria-label="Interactive Corp Sight Guided Tour"
      className="fixed bottom-5 right-5 z-40 w-[min(420px,calc(100vw-2rem))] rounded-2xl border border-sky-300 dark:border-sky-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl overflow-hidden"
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
          <button
            type="button"
            onClick={onCloseTour}
            aria-label="Exit guided tour"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-sky-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 transition-all duration-300"
            style={{
              width: `${((activeStepIndex + 1) / GUIDED_TOUR_STEPS.length) * 100}%`,
            }}
          />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</h3>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{step.summary}</p>
          <div className="rounded-lg bg-sky-50/80 dark:bg-slate-950 border border-sky-200/70 dark:border-slate-800 px-3 py-2 text-[11px] text-sky-900 dark:text-sky-200">
            <strong>Tip: </strong>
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
