import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  GitMerge,
  Globe2,
  History,
  LayoutGrid,
  Lock,
  LogIn,
  Moon,
  ShieldAlert,
  Sun,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { FinancialVideoBackdrop } from './FinancialVideoBackdrop';

interface LandingPageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

type ShowcaseTabId = 'kpis' | 'health' | 'automation' | 'standards';
type ModuleCategoryFilter =
  | 'all'
  | 'Executive Intelligence'
  | 'Statements & Valuation'
  | 'Standards & Assurance';

interface ModuleFeature {
  title: string;
  category: Exclude<ModuleCategoryFilter, 'all'>;
  summary: string;
  highlights: string[];
  icon: React.ReactNode;
}

const MODULE_FEATURES: ModuleFeature[] = [
  {
    title: 'Executive KPI Dashboard & Formula Inspector',
    category: 'Executive Intelligence',
    summary:
      'Track Revenue Growth, Gross/EBITDA/Net Margins, Free Cash Flow (OCF − CapEx), and Solvency with click-to-inspect exact formulas.',
    highlights: ['YoY & QoQ growth deltas', '6 customizable trend chart widgets'],
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    title: 'Health Score (0–100) & 12 Red Flags',
    category: 'Executive Intelligence',
    summary:
      'Transparent 5-dimension scoring across Profitability, Liquidity, Solvency, Efficiency, and Cash Quality plus automated fraud/risk signals.',
    highlights: ['Disclosed dimension weights', 'Audit procedures per flag'],
    icon: <ShieldAlert className="w-4 h-4" />,
  },
  {
    title: 'Historical Trends (3–5 Years)',
    category: 'Executive Intelligence',
    summary:
      'Compare multi-year quarterly or annual revenue expansion, operating leverage, and cash conversion trajectories side-by-side.',
    highlights: ['Annual & quarterly cadence', 'Margin shift diagnostics'],
    icon: <History className="w-4 h-4" />,
  },
  {
    title: 'Peer Benchmarking (FX-Normalized)',
    category: 'Executive Intelligence',
    summary:
      'Benchmark companies against regional and global competitors with automatic currency and scale alignment.',
    highlights: ['Profitability & leverage matrix', 'Custom competitor profiles'],
    icon: <Users className="w-4 h-4" />,
  },
  {
    title: 'Trial Balance & Journal Dump Automation',
    category: 'Statements & Valuation',
    summary:
      'Download Trial Balance or Journal Entry Dump templates, upload raw books, auto-map GL accounts, and publish balanced statements.',
    highlights: ['Dr/Cr balance verification', 'One-click statement generation'],
    icon: <GitMerge className="w-4 h-4" />,
  },
  {
    title: 'Interactive Financial Statements',
    category: 'Statements & Valuation',
    summary:
      'Full Income Statement, Balance Sheet, and Cash Flow Statement editor with live Assets = Liabilities + Equity tie-out checks.',
    highlights: ['Excel & CSV multi-period import', 'PDF & Excel chart export'],
    icon: <FileSpreadsheet className="w-4 h-4" />,
  },
  {
    title: 'Ratio Intelligence & Cash Flow Bridge',
    category: 'Statements & Valuation',
    summary:
      'Deep analysis across Receivable Days, Inventory Days, Interest Coverage, ROE/ROA, and OCF-to-Net-Income cash conversion.',
    highlights: ['Working capital diagnostics', 'CapEx & FCF consistency'],
    icon: <TrendingUp className="w-4 h-4" />,
  },
  {
    title: 'Stock Market & 150+ Currencies',
    category: 'Statements & Valuation',
    summary:
      'Compute Market Cap, Enterprise Value, P/E, EV/EBITDA, and P/B across global exchanges including Dhaka (DSE) and Chittagong (CSE).',
    highlights: ['DSE / CSE & global listings', 'Instant 150+ FX switching'],
    icon: <Globe2 className="w-4 h-4" />,
  },
  {
    title: 'All IAS (1–41) & IFRS (1–19) Standards',
    category: 'Standards & Assurance',
    summary:
      'Searchable accounting reference with recognition & measurement rules, disclosures, statement impacts, and worked Dr/Cr examples.',
    highlights: ['Includes IFRS 18, 19 & S1/S2', 'Worked numerical scenarios'],
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    title: 'All ISA (200–810) & ISQM Auditing Standards',
    category: 'Standards & Assurance',
    summary:
      'Complete IAASB auditing playbook detailing objectives, core procedures, materiality, going concern, KAMs, and audit opinions.',
    highlights: ['All 39 ISA & ISQM entries', 'Field audit case studies'],
    icon: <ClipboardCheck className="w-4 h-4" />,
  },
  {
    title: 'Interactive New-User Guide & Cloud Sync',
    category: 'Executive Intelligence',
    summary:
      'Built-in 8-step live walkthrough tour, PDF/Excel exports with embedded charts, and private per-user cloud workspace storage.',
    highlights: ['Guided in-app spotlight tour', 'Saved private datasets'],
    icon: <Compass className="w-4 h-4" />,
  },
];

const SHOWCASE_TABS: { id: ShowcaseTabId; label: string }[] = [
  { id: 'kpis', label: 'Dashboard & Charts' },
  { id: 'health', label: 'Health & Red Flags' },
  { id: 'automation', label: 'TB / GL Automation' },
  { id: 'standards', label: 'IAS / IFRS & Valuation' },
];

const REVENUE_BARS = [
  { label: 'FY21', rev: 58, ebitda: 34 },
  { label: 'FY22', rev: 68, ebitda: 42 },
  { label: 'FY23', rev: 76, ebitda: 48 },
  { label: 'FY24', rev: 88, ebitda: 57 },
  { label: 'FY25', rev: 100, ebitda: 68 },
];

const HEALTH_DIMENSIONS = [
  { name: 'Profitability (25%)', score: 92 },
  { name: 'Liquidity (20%)', score: 89 },
  { name: 'Solvency (20%)', score: 96 },
  { name: 'Efficiency (15%)', score: 87 },
  { name: 'Cash Quality (20%)', score: 95 },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  darkMode,
  onToggleDarkMode,
  onOpenAuth,
}) => {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('kpis');
  const [categoryFilter, setCategoryFilter] = useState<ModuleCategoryFilter>('all');

  const filteredModules =
    categoryFilter === 'all'
      ? MODULE_FEATURES
      : MODULE_FEATURES.filter((m) => m.category === categoryFilter);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors overflow-x-clip">
        <FinancialVideoBackdrop darkMode={darkMode} />

        <div className="relative z-10">
        {/* Top Navigation Header */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-sky-200/80 dark:border-slate-800">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600"
          />
          <div className="w-full px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between gap-3 sm:gap-6">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/30 shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="block font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight truncate whitespace-nowrap">
                  Corp Sight
                </span>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <a
                href="#inside-showcase"
                className="hover:text-blue-700 dark:hover:text-sky-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Inside Platform
              </a>
              <a
                href="#workflow"
                className="hover:text-blue-700 dark:hover:text-sky-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                How It Works
              </a>
              <a
                href="#free-signup"
                className="hover:text-blue-700 dark:hover:text-sky-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Free Access
              </a>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label="Toggle color theme"
                className="p-2 rounded-lg border border-sky-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg border border-sky-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 hover:bg-sky-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Log In</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 ring-1 ring-inset ring-white/25 transition-all cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Sign Up Free</span>
                <span className="sm:hidden">Sign Up</span>
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section with Animated Video Backdrop & Interactive Preview Stage */}
        <section className="relative overflow-hidden border-b border-sky-200/70 dark:border-slate-800/80">
          <div className="relative w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-18 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="lg:col-span-5 space-y-5 sm:space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-800 dark:text-sky-300">
                <span>Corporate Financial Intelligence</span>
                <span aria-hidden="true">·</span>
                <span>100% Free with Account Sign-Up</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Every Financial Statement, Audit Risk &amp; Valuation Ratio in One Command Center
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-xl">
                Turn raw Trial Balances and Journal Entries into IFRS-aligned statements, track
                5-dimension Financial Health Scores, screen 12 red-flag alerts, benchmark peers,
                and consult all IAS, IFRS, and ISA standards—free for every registered user.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/25 transition-all cursor-pointer"
                >
                  <span>Sign Up Free to Enter App</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-sky-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Already Signed Up? Log In</span>
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                  <span>Required free sign-up unlocks all 11 modules</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>Google or Email authentication</span>
                <span aria-hidden="true">·</span>
                <span>PDF &amp; Excel exports included</span>
              </div>
            </motion.div>

            {/* Hero Right Animated Live Preview Stage */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
              className="lg:col-span-7"
            >
              <div className="rounded-2xl border border-sky-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/88 backdrop-blur-md shadow-2xl shadow-blue-950/10 dark:shadow-black/50 overflow-hidden">
                {/* Preview Window Bar */}
                <div className="px-4 py-3 border-b border-sky-100 dark:border-slate-800 bg-gradient-to-r from-sky-50/85 via-white/85 to-indigo-50/85 dark:from-slate-900/90 dark:to-slate-950/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Inside Corp Sight — Live Workspace Preview
                  </div>
                  <div
                    className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-sky-100/80 dark:bg-slate-800 border border-sky-200/70 dark:border-slate-700"
                    role="tablist"
                    aria-label="Preview workspace tabs"
                  >
                    {SHOWCASE_TABS.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab.id)}
                          className={`px-2.5 py-1.5 sm:py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer text-center ${
                            active
                              ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-xs'
                              : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Stage Content */}
                <div className="p-4 sm:p-6 min-h-[320px] sm:min-h-[370px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    {activeTab === 'kpis' && (
                      <motion.div
                        key="tab-kpis"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-5"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { label: 'Revenue YoY', val: '+18.4%', sub: '$482.5M' },
                            { label: 'EBITDA Margin', val: '29.8%', sub: '+190 bps' },
                            { label: 'Free Cash Flow', val: '$94.2M', sub: 'OCF − CapEx' },
                            { label: 'Current Ratio', val: '2.35x', sub: 'Net Debt 0.4x' },
                          ].map((k, idx) => (
                            <motion.div
                              key={k.label}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.06 }}
                              className="rounded-xl border border-sky-100 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-950 p-3 space-y-1"
                            >
                              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {k.label}
                              </div>
                              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                                {k.val}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                                {k.sub}
                              </div>
                            </motion.div>
                          ))}
                        </div>

                        {/* Animated Revenue vs EBITDA Growth Bars */}
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              5-Year Revenue &amp; EBITDA Trajectory
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              USD Millions · Formula Verified
                            </span>
                          </div>
                          <div className="h-40 flex items-end justify-between gap-3 pt-4 px-2">
                            {REVENUE_BARS.map((bar, idx) => (
                              <div
                                key={bar.label}
                                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                              >
                                <div className="w-full flex items-end justify-center gap-1.5 h-28">
                                  <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${bar.rev}%` }}
                                    transition={{
                                      duration: 0.65,
                                      delay: 0.1 + idx * 0.08,
                                      ease: 'easeOut',
                                    }}
                                    className="w-4 sm:w-5 rounded-t-md bg-gradient-to-t from-blue-600 to-sky-400"
                                  />
                                  <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${bar.ebitda}%` }}
                                    transition={{
                                      duration: 0.65,
                                      delay: 0.18 + idx * 0.08,
                                      ease: 'easeOut',
                                    }}
                                    className="w-4 sm:w-5 rounded-t-md bg-gradient-to-t from-indigo-600 to-violet-400"
                                  />
                                </div>
                                <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                                  {bar.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'health' && (
                      <motion.div
                        key="tab-health"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
                      >
                        <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 rounded-xl border border-sky-100 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-950">
                          <div className="relative w-36 h-36 flex items-center justify-center">
                            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                              <circle
                                cx="60"
                                cy="60"
                                r="50"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="10"
                                className="text-slate-200 dark:text-slate-800"
                              />
                              <motion.circle
                                cx="60"
                                cy="60"
                                r="50"
                                fill="none"
                                stroke="url(#corpSightGauge)"
                                strokeWidth="10"
                                strokeLinecap="round"
                                strokeDasharray={314}
                                initial={{ strokeDashoffset: 314 }}
                                animate={{ strokeDashoffset: 314 * (1 - 0.94) }}
                                transition={{ duration: 0.9, ease: 'easeOut' }}
                              />
                              <defs>
                                <linearGradient id="corpSightGauge" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#0284c7" />
                                  <stop offset="100%" stopColor="#4f46e5" />
                                </linearGradient>
                              </defs>
                            </svg>
                            <div className="absolute text-center">
                              <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                                94
                              </div>
                              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                OUT OF 100
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            Strong Financial Health
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                            0 Critical Flags · 12 Vectors Screened
                          </div>
                        </div>

                        <div className="sm:col-span-7 space-y-3">
                          {HEALTH_DIMENSIONS.map((dim, idx) => (
                            <div key={dim.name} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                  {dim.name}
                                </span>
                                <span className="font-mono font-bold tabular-nums text-blue-700 dark:text-sky-300">
                                  {dim.score}/100
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${dim.score}%` }}
                                  transition={{ duration: 0.65, delay: idx * 0.08 }}
                                  className="h-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'automation' && (
                      <motion.div
                        key="tab-automation"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            {
                              step: '01. Upload Books',
                              title: 'Journal Dump / Trial Balance',
                              detail: 'Excel or CSV raw accounts validated Dr = Cr automatically.',
                            },
                            {
                              step: '02. Auto GL Map',
                              title: 'IFRS Statement Mapping',
                              detail: 'Maps GL codes & account names into P&L, Balance Sheet & Cash Flow.',
                            },
                            {
                              step: '03. Instant Output',
                              title: 'Balanced Statements',
                              detail: 'Publishes multi-period statements directly to all analytics views.',
                            },
                          ].map((box, idx) => (
                            <motion.div
                              key={box.step}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="rounded-xl border border-sky-200/80 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-950 p-3.5 space-y-1.5"
                            >
                              <div className="text-[11px] font-mono font-bold text-blue-600 dark:text-sky-400">
                                {box.step}
                              </div>
                              <div className="text-xs font-bold text-slate-900 dark:text-white">
                                {box.title}
                              </div>
                              <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                {box.detail}
                              </div>
                            </motion.div>
                          ))}
                        </div>

                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/85 p-3.5 sm:p-4 font-mono text-[11px] space-y-2 tabular-nums">
                          <div className="hidden sm:grid sm:grid-cols-12 gap-2 font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                            <span className="col-span-4">GL ACCOUNT</span>
                            <span className="col-span-5">MAPPED TARGET</span>
                            <span className="col-span-3 text-right">NET BALANCE</span>
                          </div>
                          {[
                            { acct: '4000 · Product Sales', target: 'Income Statement → Revenue', amt: '$124,500,000' },
                            { acct: '5100 · Cost of Goods Sold', target: 'Income Statement → COGS', amt: '$46,200,000' },
                            { acct: '1100 · Cash & Equivalents', target: 'Balance Sheet → Cash', amt: '$31,850,000' },
                          ].map((row) => (
                            <div
                              key={row.acct}
                              className="grid grid-cols-1 sm:grid-cols-12 gap-0.5 sm:gap-2 items-center text-slate-800 dark:text-slate-200 pb-1.5 sm:pb-0 border-b sm:border-b-0 border-slate-200/70 dark:border-slate-800/70 last:border-b-0 last:pb-0"
                            >
                              <span className="sm:col-span-4 truncate">{row.acct}</span>
                              <span className="sm:col-span-5 text-blue-700 dark:text-sky-300 truncate">
                                {row.target}
                              </span>
                              <span className="sm:col-span-3 sm:text-right font-bold">
                                {row.amt}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'standards' && (
                      <motion.div
                        key="tab-standards"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="rounded-xl border border-sky-200/80 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-950 p-4 space-y-2">
                            <div className="font-bold text-xs text-blue-700 dark:text-sky-300">
                              All IAS (1–41) &amp; IFRS (1–19)
                            </div>
                            <div className="text-xs font-semibold text-slate-900 dark:text-white">
                              47 Detailed Summaries + Worked Journal Examples
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              Includes IFRS 15 5-Step Revenue, IFRS 16 ROU Lease accounting, IAS 36 CGU
                              Impairment, IFRS 9 ECL matrices, and IFRS 18/19.
                            </p>
                          </div>

                          <div className="rounded-xl border border-indigo-200/80 dark:border-slate-800 bg-indigo-50/50 dark:bg-slate-950 p-4 space-y-2">
                            <div className="font-bold text-xs text-indigo-700 dark:text-indigo-300">
                              All ISA (200–810) &amp; ISQM 1–2
                            </div>
                            <div className="text-xs font-semibold text-slate-900 dark:text-white">
                              39 IAASB Auditing Playbooks + Field Cases
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              Covers ISA 315 Risk Assessment, ISA 240 Fraud, ISA 320 Materiality, ISA 570 Going
                              Concern, ISA 701 KAMs, and ISA 705 Opinions.
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              Stock Valuation + Global &amp; DSE/CSE Exchanges
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              Live P/E, EV/EBITDA, Market Cap, Dividend Yield &amp; 150+ Currencies
                            </div>
                          </div>
                          <div className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                            P/E 14.8x · EV/EBITDA 9.2x · DSE / NYSE / LSE
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Preview Stage Footer */}
                  <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Wallet className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                      <span>Includes PDF &amp; Excel exports with live rendered charts</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup')}
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      <span>Unlock full workspace free</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Inside Corp Sight: Complete Module Showcase */}
        <section id="inside-showcase" className="w-full px-4 sm:px-6 lg:px-10 py-12 sm:py-14 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-5"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                Complete Platform Architecture
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Explore Every Module Waiting Inside Your Account
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Designed for individual investors, corporate finance teams, auditors, credit analysts, and
                accounting students—with every tool available free upon sign-up.
              </p>
            </div>

            <div
              className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-sky-100/85 dark:bg-slate-800/90 backdrop-blur-sm border border-sky-200/80 dark:border-slate-700 self-stretch sm:self-start"
              role="group"
              aria-label="Filter inside modules"
            >
              {(
                [
                  { id: 'all', label: 'All Modules (11)' },
                  { id: 'Executive Intelligence', label: 'Executive Intelligence' },
                  { id: 'Statements & Valuation', label: 'Statements & Valuation' },
                  { id: 'Standards & Assurance', label: 'Standards & Assurance' },
                ] as { id: ModuleCategoryFilter; label: string }[]
              ).map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center ${
                      active
                        ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredModules.map((mod, idx) => (
              <motion.div
                key={mod.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.28) }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-sky-200/75 dark:border-slate-800 bg-white/88 dark:bg-slate-900/85 backdrop-blur-md p-5 flex flex-col justify-between gap-4 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-slate-800 text-blue-600 dark:text-sky-400 flex items-center justify-center">
                      {mod.icon}
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {mod.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{mod.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {mod.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-blue-700 dark:text-sky-300">
                  {mod.highlights.map((h) => (
                    <span key={h} className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{h}</span>
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How It Works / 3-Step Animated Strip */}
        <section
          id="workflow"
          className="border-y border-sky-200/70 dark:border-slate-800 bg-white/65 dark:bg-slate-900/65 backdrop-blur-md py-12 sm:py-14"
        >
          <div className="w-full px-4 sm:px-6 lg:px-10 space-y-8">
            <div className="max-w-2xl space-y-1.5">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                Simple Free Onboarding
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Start Analyzing in Under 60 Seconds
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '01. Create Your Free Account',
                  body: 'Sign up with Google in one click or register with your email and password—no subscription fee or credit card needed.',
                },
                {
                  num: '02. Load Data or Upload Ledgers',
                  body: 'Explore multi-year preset companies, upload Financial Statements, or convert raw Trial Balance & Journal Entry dumps automatically.',
                },
                {
                  num: '03. Inspect, Sync & Export',
                  body: 'Follow the built-in 8-step Guided Tour, save workspaces to your private cloud account, and export full PDF & Excel reports with charts.',
                },
              ].map((step, idx) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2 shadow-xs"
                >
                  <div className="font-mono text-xs font-bold text-blue-600 dark:text-sky-400">
                    {step.num}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Final Free Sign-Up Call to Action */}
        <section id="free-signup" className="w-full px-4 sm:px-6 lg:px-10 py-12 sm:py-14">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-3xl border border-sky-300/70 dark:border-sky-900/70 bg-gradient-to-br from-sky-600 via-blue-700 to-indigo-800 text-white p-6 sm:p-10 lg:p-12 shadow-2xl shadow-blue-900/20"
          >
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="text-xs font-semibold text-sky-200">
                  Free Registration · Private Cloud Workspace Sync Included
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  Sign Up Free to Unlock Corp Sight
                </h2>
                <p className="text-sm text-sky-100 leading-relaxed">
                  Every user signs up once for free to access all financial statements, automated Trial
                  Balance mapping, health score diagnostics, equity multiples, IAS/IFRS &amp; ISA guides,
                  and full PDF/Excel exports.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-800 hover:bg-sky-50 text-sm font-bold shadow-lg transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Free Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/35 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log In</span>
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Quiet Copyright Footer */}
        <footer className="border-t border-sky-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center">
                <BarChart3 className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Corp Sight Financial Intelligence
              </span>
            </div>
            <div>
              Copyright © 2026{' '}
              <span className="font-semibold text-blue-700 dark:text-sky-300">
                Nafis Iqbal Akil
              </span>
              . All rights reserved.
            </div>
          </div>
        </footer>
        </div>
      </div>
    </MotionConfig>
  );
};
