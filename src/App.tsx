import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Coins,
  Compass,
  Download,
  FileSpreadsheet,
  GitMerge,
  Globe2,
  History,
  Info,
  LayoutGrid,
  LogIn,
  Menu,
  Minus,
  Moon,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  Upload,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import {
  ChartVariant,
  CompanyProfile,
  FinancialPeriod,
  NavSection,
  PeerCompanyEntry,
  WidgetConfig,
  WidgetId,
} from './types/financial';
import { COMPANY_PRESETS, DEFAULT_WIDGETS } from './data/presets';
import {
  computeRatios,
  computeStatements,
  formatMoney,
} from './utils/financialEngine';
import {
  computeGrowthSummary,
  computeHealthScoreReport,
  detectFinancialRedFlags,
  validateFinancialDataset,
} from './utils/financialIntelligence';
import { parseStatementFile } from './utils/statementParser';
import { WidgetCard } from './components/WidgetCard';
import {
  BalanceSheetChart,
  CashFlowChart,
  ExpenseCompositionChart,
  MarginTrajectoryChart,
  RevenueExpenseChart,
} from './components/charts/FinancialCharts';
import { StatementsEditor } from './components/StatementsEditor';
import { RatiosAnalysisView, StatusBadge } from './components/RatiosAnalysisView';
import { RatioSparkline } from './components/RatioSparkline';
import { ExportModal } from './components/ExportModal';
import { CustomizeWidgetsDrawer } from './components/CustomizeWidgetsDrawer';
import { CurrencySelectOptions } from './components/CurrencySelectOptions';
import { StockMarketOverview } from './components/StockMarketOverview';
import { TrialBalanceMappingView } from './components/TrialBalanceMappingView';
import { FinancialIntelligenceView } from './components/FinancialIntelligenceView';
import { HistoricalAnalysisView } from './components/HistoricalAnalysisView';
import { PeerBenchmarkingView } from './components/PeerBenchmarkingView';
import { AccountingStandardsView } from './components/AccountingStandardsView';
import { AuditingStandardsView } from './components/AuditingStandardsView';
import { AuthModal } from './components/AuthModal';
import {
  GUIDED_TOUR_STEPS,
  GuidedTourWidget,
  NavigationGuideModal,
} from './components/NavigationGuideModal';
import { LandingPage } from './components/LandingPage';
import { CloudWorkspaceSummary } from './utils/cloudWorkspace';

const STORAGE_KEY_DATA = 'ledgersight_workspace_v1';
const STORAGE_KEY_WIDGETS = 'ledgersight_widgets_v1';
const STORAGE_KEY_THEME = 'ledgersight_theme_v1';
const STORAGE_KEY_PEERS = 'corpsight_peers_v1';
const STORAGE_KEY_SIDEBAR = 'corpsight_sidebar_collapsed_v1';

export default function App() {
  // Theme state (Light / Dark)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [darkMode]);

  // Workspace data (Company Profile + Financial Statements)
  const [profile, setProfile] = useState<CompanyProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DATA);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) return parsed.profile;
      }
    } catch {
      // Fallback to default
    }
    return COMPANY_PRESETS[0].profile;
  });

  const [periods, setPeriods] = useState<FinancialPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DATA);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.periods) && parsed.periods.length > 0) {
          return parsed.periods;
        }
      }
    } catch {
      // Fallback to default
    }
    return COMPANY_PRESETS[0].periods;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify({ profile, periods }));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, periods]);

  // Customizable widgets state
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_WIDGETS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return DEFAULT_WIDGETS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_WIDGETS, JSON.stringify(widgets));
    } catch {
      // Ignore
    }
  }, [widgets]);

  const [peers, setPeers] = useState<PeerCompanyEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PEERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PEERS, JSON.stringify(peers));
    } catch {
      // Ignore
    }
  }, [peers]);

  const [inspectedKpi, setInspectedKpi] = useState<KpiInspectionSpec | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [selectedPeriodIndex, setSelectedPeriodIndex] = useState<number>(() =>
    Math.max(0, periods.length - 1)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_SIDEBAR) === 'true';
    } catch {
      return false;
    }
  });
  const [hoveredTooltip, setHoveredTooltip] = useState<{
    label: string;
    detail?: string;
    top: number;
    left: number;
  } | null>(null);
  const [openNavGroups, setOpenNavGroups] = useState<Record<string, boolean>>({
    'Executive Intelligence': true,
    'Statements & Valuation': false,
    'Standards & Assurance': false,
  });
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState<number | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('signup');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [liveStreamActive, setLiveStreamActive] = useState(false);
  const [quickUploadMessage, setQuickUploadMessage] = useState<string | null>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);
  const datasetSelectRef = useRef<HTMLSelectElement>(null);
  const currencySelectRef = useRef<HTMLSelectElement>(null);
  const prevAuthUidRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SIDEBAR, sidebarCollapsed ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
    setHoveredTooltip(null);
  }, [sidebarCollapsed]);

  useEffect(() => {
    const groupForNav: Record<NavSection, string> = {
      overview: 'Executive Intelligence',
      intelligence: 'Executive Intelligence',
      historical: 'Executive Intelligence',
      peers: 'Executive Intelligence',
      statements: 'Statements & Valuation',
      accounting: 'Statements & Valuation',
      ratios: 'Statements & Valuation',
      cashflow: 'Statements & Valuation',
      stockmarket: 'Statements & Valuation',
      'ias-ifrs': 'Standards & Assurance',
      isa: 'Standards & Assurance',
    };
    const grp = groupForNav[activeNav];
    if (grp) {
      setOpenNavGroups((prev) => (prev[grp] ? prev : { ...prev, [grp]: true }));
    }
  }, [activeNav]);

  const isSidebarCollapsed = sidebarCollapsed && !mobileMenuOpen;

  const showSidebarTooltip = (
    e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>,
    label: string,
    detail?: string
  ) => {
    if (!isSidebarCollapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredTooltip({
      label,
      detail,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const hideSidebarTooltip = () => {
    setHoveredTooltip(null);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const nextUid = firebaseUser?.uid ?? null;
      if (prevAuthUidRef.current === null && nextUid !== null) {
        setAuthModalOpen(false);
      }
      prevAuthUidRef.current = nextUid;
      setCurrentUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleStartTour = () => {
    setTourStepIndex(0);
    setActiveNav(GUIDED_TOUR_STEPS[0].nav);
  };

  const handleChangeTourStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(nextIdx, GUIDED_TOUR_STEPS.length - 1));
    setTourStepIndex(clamped);
    setActiveNav(GUIDED_TOUR_STEPS[clamped].nav);
  };

  const handleLoadCloudWorkspace = (ws: CloudWorkspaceSummary) => {
    setLiveStreamActive(false);
    setProfile(ws.profile);
    if (ws.periods.length > 0) {
      setPeriods(ws.periods);
      setSelectedPeriodIndex(ws.periods.length - 1);
    }
    setPeers(ws.peers || []);
    setQuickUploadMessage(`Loaded "${ws.companyName}" from your cloud account.`);
    setTimeout(() => setQuickUploadMessage(null), 5000);
  };

  // Clamp selectedPeriodIndex if periods array shrinks
  const safeSelectedIdx = Math.max(0, Math.min(selectedPeriodIndex, periods.length - 1));

  // Optional real-time financial feed simulation (live current-period ledger updates)
  useEffect(() => {
    if (!liveStreamActive) return;
    const timer = window.setInterval(() => {
      setPeriods((prev) => {
        if (prev.length === 0) return prev;
        const lastIdx = prev.length - 1;
        return prev.map((p, idx) => {
          if (idx !== lastIdx) return p;
          const revDelta = Number(((Math.random() - 0.35) * 0.8).toFixed(2));
          const cogsDelta = Number((revDelta * 0.42).toFixed(2));
          const cashDelta = Number((revDelta - cogsDelta).toFixed(2));
          const nextRev = Math.max(0, Number((p.incomeStatement.revenue + revDelta).toFixed(2)));
          const nextCogs = Math.max(0, Number((p.incomeStatement.cogs + cogsDelta).toFixed(2)));
          return {
            ...p,
            incomeStatement: {
              ...p.incomeStatement,
              revenue: nextRev,
              cogs: nextCogs,
            },
            balanceSheet: {
              ...p.balanceSheet,
              cashAndEquivalents: Math.max(
                0,
                Number((p.balanceSheet.cashAndEquivalents + cashDelta).toFixed(2))
              ),
              retainedEarnings: Number(
                (p.balanceSheet.retainedEarnings + cashDelta).toFixed(2)
              ),
            },
          };
        });
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [liveStreamActive]);

  const computedList = useMemo(() => periods.map(computeStatements), [periods]);
  const activeComputed = computedList[safeSelectedIdx] ?? computedList[0];
  const prevComputed = safeSelectedIdx > 0 ? computedList[safeSelectedIdx - 1] : null;
  const activePeriod = periods[safeSelectedIdx] ?? periods[0];
  const ratios = useMemo(
    () => computeRatios(periods, safeSelectedIdx),
    [periods, safeSelectedIdx]
  );
  const healthReport = useMemo(
    () => computeHealthScoreReport(profile, periods, safeSelectedIdx),
    [profile, periods, safeSelectedIdx]
  );
  const redFlags = useMemo(
    () => detectFinancialRedFlags(profile, periods, safeSelectedIdx),
    [profile, periods, safeSelectedIdx]
  );
  const reliability = useMemo(
    () => validateFinancialDataset(profile, periods),
    [profile, periods]
  );
  const growthSummary = useMemo(
    () => computeGrowthSummary(periods, computedList, safeSelectedIdx),
    [periods, computedList, safeSelectedIdx]
  );

  // Widget management handlers
  const handleChangeVariant = (id: WidgetId, variant: ChartVariant) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, variant } : w)));
  };

  const handleToggleSpan = (id: WidgetId) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, span: w.span === 2 ? 1 : 2 } : w))
    );
  };

  const handleToggleVisibility = (id: WidgetId) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w))
    );
  };

  const handleMoveWidget = (id: WidgetId, dir: 'up' | 'down') => {
    setWidgets((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((w) => w.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= sorted.length) return prev;
      const temp = sorted[idx];
      sorted[idx] = sorted[targetIdx];
      sorted[targetIdx] = temp;
      return sorted.map((w, i) => ({ ...w, order: i }));
    });
  };

  const handleLoadPreset = (presetId: string) => {
    const found = COMPANY_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setLiveStreamActive(false);
    setProfile({ ...found.profile });
    setPeriods(found.periods.map((p) => structuredClone(p)));
    setSelectedPeriodIndex(found.periods.length - 1);
  };

  const handleQuickStatementUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await parseStatementFile(file);
      if (result.periods.length > 0 && result.matchedFieldsCount > 0) {
        setLiveStreamActive(false);
        setPeriods(result.periods);
        setProfile((p) => ({
          ...p,
          ...(result.profilePatch ?? {}),
          provenance: {
            sourceType: 'user_uploaded',
            auditStatus: 'user_uploaded',
            sourceDocument: file.name,
            updatedAt: new Date().toISOString(),
            periodType: p.provenance?.periodType ?? 'quarterly',
            notes: `Imported ${result.matchedFieldsCount} statement rows across ${result.periods.length} periods.`,
          },
        }));
        setSelectedPeriodIndex(result.periods.length - 1);
        setQuickUploadMessage(
          `Loaded ${result.periods.length} periods (${result.matchedFieldsCount} statement rows) from ${file.name}.`
        );
        setTimeout(() => setQuickUploadMessage(null), 5000);
      }
    } catch {
      setQuickUploadMessage('Could not parse file. Open Financial Statements for template & details.');
      setTimeout(() => setQuickUploadMessage(null), 5000);
    } finally {
      if (quickUploadRef.current) quickUploadRef.current.value = '';
    }
  };

  const sortedVisibleWidgets = useMemo(
    () => [...widgets].filter((w) => w.visible).sort((a, b) => a.order - b.order),
    [widgets]
  );

  // KPI calculations
  const prevPeriodLabel =
    safeSelectedIdx > 0 ? periods[safeSelectedIdx - 1]?.label : undefined;
  const netMarginPct =
    activeComputed.revenue > 0
      ? (activeComputed.netIncome / activeComputed.revenue) * 100
      : 0;
  const grossMarginPct =
    activeComputed.revenue > 0
      ? (activeComputed.grossProfit / activeComputed.revenue) * 100
      : 0;
  const opMarginPct =
    activeComputed.revenue > 0
      ? (activeComputed.ebit / activeComputed.revenue) * 100
      : 0;
  const ebitdaMarginPct =
    activeComputed.revenue > 0
      ? (activeComputed.ebitda / activeComputed.revenue) * 100
      : 0;
  const cashConversionPct =
    activeComputed.netIncome > 0
      ? (activeComputed.operatingCashFlow / activeComputed.netIncome) * 100
      : null;
  const currentRatioMetric = ratios.find((r) => r.id === 'currentRatio');
  const quickRatioMetric = ratios.find((r) => r.id === 'quickRatio');
  const cashRatioMetric = ratios.find((r) => r.id === 'cashRatio');
  const prevCurrentRatioVal =
    safeSelectedIdx > 0
      ? currentRatioMetric?.history[safeSelectedIdx - 1]?.value ?? null
      : null;
  const debtToEquityMetric = ratios.find((r) => r.id === 'debtToEquity');
  const debtToAssetsMetric = ratios.find((r) => r.id === 'debtToAssets');
  const interestCoverageMetric = ratios.find((r) => r.id === 'interestCoverage');
  const roaMetric = ratios.find((r) => r.id === 'roa');

  const navGroups: {
    groupLabel: string;
    items: { id: NavSection; label: string; icon: React.ReactNode; badge?: string }[];
  }[] = [
    {
      groupLabel: 'Executive Intelligence',
      items: [
        { id: 'overview', label: 'Dashboard Overview', icon: <LayoutGrid className="w-4 h-4" /> },
        {
          id: 'intelligence',
          label: 'Health Score & Red Flags',
          icon: <ShieldAlert className="w-4 h-4" />,
          badge:
            healthReport.overallScore !== null
              ? `${healthReport.overallScore}`
              : redFlags.length > 0
              ? `${redFlags.length}!`
              : undefined,
        },
        { id: 'historical', label: 'Historical Trends (3-5Y)', icon: <History className="w-4 h-4" /> },
        {
          id: 'peers',
          label: 'Peer Benchmarking',
          icon: <Users className="w-4 h-4" />,
          badge: peers.length > 0 ? `${peers.length}` : undefined,
        },
      ],
    },
    {
      groupLabel: 'Statements & Valuation',
      items: [
        { id: 'statements', label: 'Financial Statements', icon: <FileSpreadsheet className="w-4 h-4" /> },
        { id: 'accounting', label: 'Trial Balance & GL Mapping', icon: <GitMerge className="w-4 h-4" /> },
        { id: 'ratios', label: 'Ratio Intelligence', icon: <TrendingUp className="w-4 h-4" /> },
        { id: 'cashflow', label: 'Cash Flow & Liquidity', icon: <Wallet className="w-4 h-4" /> },
        { id: 'stockmarket', label: 'Stock Market Overview', icon: <Globe2 className="w-4 h-4" /> },
      ],
    },
    {
      groupLabel: 'Standards & Assurance',
      items: [
        { id: 'ias-ifrs', label: 'IAS & IFRS Standards', icon: <BookOpen className="w-4 h-4" /> },
        { id: 'isa', label: 'ISA Auditing Standards', icon: <ClipboardCheck className="w-4 h-4" /> },
      ],
    },
  ];

  const flatNavItems = navGroups.flatMap((g) => g.items);
  const sectionTitle =
    flatNavItems.find((n) => n.id === activeNav)?.label ?? 'Dashboard Overview';

  const renderWidgetContent = (widget: WidgetConfig) => {
    switch (widget.id) {
      case 'revenue-expense-trend':
        return (
          <RevenueExpenseChart
            periods={periods}
            computed={computedList}
            selectedIndex={safeSelectedIdx}
            onSelectPeriod={setSelectedPeriodIndex}
            profile={profile}
            variant={widget.variant}
          />
        );
      case 'cash-flow-dynamics':
        return (
          <CashFlowChart
            periods={periods}
            computed={computedList}
            selectedIndex={safeSelectedIdx}
            onSelectPeriod={setSelectedPeriodIndex}
            profile={profile}
            variant={widget.variant}
          />
        );
      case 'margin-profitability':
        return (
          <MarginTrajectoryChart
            periods={periods}
            computed={computedList}
            selectedIndex={safeSelectedIdx}
            onSelectPeriod={setSelectedPeriodIndex}
            profile={profile}
            variant={widget.variant}
          />
        );
      case 'expense-composition':
        return (
          <ExpenseCompositionChart
            period={activePeriod}
            computed={activeComputed}
            profile={profile}
            variant={widget.variant}
          />
        );
      case 'balance-sheet-structure':
        return (
          <BalanceSheetChart
            periods={periods}
            computed={computedList}
            selectedIndex={safeSelectedIdx}
            onSelectPeriod={setSelectedPeriodIndex}
            profile={profile}
            variant={widget.variant}
          />
        );
      case 'core-ratios-matrix': {
        const featuredIds = [
          'currentRatio',
          'quickRatio',
          'grossMargin',
          'ebitdaMargin',
          'netMargin',
          'roa',
          'roe',
          'debtToEquity',
          'interestCoverage',
          'fcfMargin',
        ];
        const featured = featuredIds
          .map((id) => ratios.find((r) => r.id === id))
          .filter((r): r is NonNullable<typeof r> => Boolean(r));

        return (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[620px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 text-left font-medium">Financial Ratio</th>
                  <th className="py-2 px-3 text-left font-medium">Category</th>
                  <th className="py-2 px-3 text-right font-medium">{activePeriod.label}</th>
                  <th className="py-2 px-3 text-right font-medium">Benchmark</th>
                  <th className="py-2 px-3 text-center font-medium">Trend</th>
                  <th className="py-2 pl-3 text-right font-medium">Health Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {featured.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {r.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {r.formula}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 capitalize font-semibold">
                      <span
                        className={
                          r.category === 'liquidity'
                            ? 'text-sky-700 dark:text-sky-300'
                            : r.category === 'profitability'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : r.category === 'leverage'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-indigo-700 dark:text-indigo-300'
                        }
                      >
                        {r.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {r.formattedValue}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {r.benchmarkLabel.replace('Target ', '')}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex justify-center">
                        <RatioSparkline
                          values={r.history.map((h) => h.value)}
                          width={72}
                          height={22}
                          color={
                            r.status === 'healthy'
                              ? '#16a34a'
                              : r.status === 'watch'
                              ? '#d97706'
                              : '#dc2626'
                          }
                        />
                      </div>
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      default:
        return null;
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div className="text-sm font-bold tracking-tight">Corp Sight</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Preparing corporate financial workspace...
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <LandingPage
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenAuth={(mode) => {
            setAuthModalMode(mode);
            setAuthModalOpen(true);
          }}
        />
        <AuthModal
          open={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          user={currentUser}
          profile={profile}
          periods={periods}
          peers={peers}
          onLoadCloudWorkspace={handleLoadCloudWorkspace}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation — Collapsible & Frozen on Desktop Scroll */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-gradient-to-b from-white via-slate-50/85 to-sky-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border-r border-sky-200/70 dark:border-slate-800 flex flex-col overflow-visible transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 shadow-[4px_0_24px_-16px_rgba(37,99,235,0.18)] dark:shadow-none ${
          isSidebarCollapsed ? 'w-64 lg:w-[64px]' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Desktop Hide / Unhide Arrow Toggle */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Hide sidebar labels'}
          title={isSidebarCollapsed ? 'Unhide sidebar' : 'Hide sidebar'}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-full border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700 shadow-md transition-colors absolute top-6 -right-3.5 z-50 cursor-pointer"
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Scrollable Inner Sidebar Container */}
        <div
          onScroll={hideSidebarTooltip}
          className="flex-1 min-h-0 flex flex-col justify-between overflow-y-auto overflow-x-hidden"
        >
          <div className={`${isSidebarCollapsed ? 'p-2.5' : 'p-4'} space-y-4`}>
            <div
              className={`flex items-center pb-3.5 border-b border-sky-100 dark:border-slate-800/80 ${
                isSidebarCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div
                onMouseEnter={(e) =>
                  showSidebarTooltip(e, 'Corp Sight', 'Financial Intelligence')
                }
                onMouseLeave={hideSidebarTooltip}
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/30">
                  <BarChart3 className="w-4 h-4" />
                </div>
                {!isSidebarCollapsed && (
                  <div className="min-w-0">
                    <span className="block font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight whitespace-nowrap">
                      Corp Sight
                    </span>
                    <span className="block text-[10px] font-medium text-sky-700 dark:text-sky-400 tracking-wide">
                      Financial Intelligence
                    </span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="space-y-2.5" aria-label="Workspace views">
              {navGroups.map((group, groupIdx) => {
                const isGroupOpen = openNavGroups[group.groupLabel] ?? true;
                const showItems = isSidebarCollapsed || isGroupOpen;
                return (
                  <div key={group.groupLabel} className="space-y-1">
                    {isSidebarCollapsed ? (
                      groupIdx > 0 && (
                        <div
                          aria-hidden="true"
                          className="h-px bg-sky-200/70 dark:bg-slate-800 mx-2 my-1.5"
                        />
                      )
                    ) : (
                      <button
                        type="button"
                        aria-expanded={isGroupOpen}
                        onClick={() =>
                          setOpenNavGroups((prev) => ({
                            ...prev,
                            [group.groupLabel]: !isGroupOpen,
                          }))
                        }
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-sky-800/80 dark:text-slate-300 hover:bg-sky-50/90 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                      >
                        <span className="truncate">{group.groupLabel}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-sky-600 dark:text-slate-400 shrink-0 transition-transform duration-150 ${
                            isGroupOpen ? 'rotate-0' : '-rotate-90'
                          }`}
                        />
                      </button>
                    )}
                    {showItems &&
                      group.items.map((item) => {
                        const active = activeNav === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-label={item.label}
                            onMouseEnter={(e) =>
                              showSidebarTooltip(
                                e,
                                item.label,
                                item.badge
                                  ? `${group.groupLabel} · ${item.badge}`
                                  : group.groupLabel
                              )
                            }
                            onMouseLeave={hideSidebarTooltip}
                            onFocus={(e) =>
                              showSidebarTooltip(
                                e,
                                item.label,
                                item.badge
                                  ? `${group.groupLabel} · ${item.badge}`
                                  : group.groupLabel
                              )
                            }
                            onBlur={hideSidebarTooltip}
                            onClick={() => {
                              setActiveNav(item.id);
                              setMobileMenuOpen(false);
                            }}
                            className={`flex items-center rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                              isSidebarCollapsed
                                ? 'w-10 h-9 mx-auto justify-center px-0'
                                : 'w-full justify-between gap-2 px-3 py-2'
                            } ${
                              active
                                ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 ring-1 ring-inset ring-white/25'
                                : 'text-slate-700 dark:text-slate-300 border border-transparent hover:bg-sky-50/90 hover:border-sky-200/80 hover:text-blue-800 dark:hover:bg-slate-800/70 dark:hover:border-slate-700/50 dark:hover:text-slate-100'
                            }`}
                          >
                            <span
                              className={`flex items-center ${
                                isSidebarCollapsed ? 'justify-center' : 'gap-2.5 min-w-0'
                              }`}
                            >
                              <span
                                className={
                                  active ? 'text-white' : 'text-sky-600 dark:text-sky-400'
                                }
                              >
                                {item.icon}
                              </span>
                              {!isSidebarCollapsed && (
                                <span className="truncate">{item.label}</span>
                              )}
                            </span>
                            {!isSidebarCollapsed && item.badge && (
                              <span
                                className={`font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                                  active
                                    ? 'bg-white/20 text-white'
                                    : 'bg-sky-100/90 dark:bg-slate-800 text-sky-800 dark:text-slate-300'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                );
              })}
            </nav>

            {/* Company Dataset Switcher & Quick Upload */}
            <input
              ref={quickUploadRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv,.json"
              onChange={handleQuickStatementUpload}
              className="hidden"
            />
            {isSidebarCollapsed ? (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                <button
                  type="button"
                  aria-label="Active Company Dataset"
                  onMouseEnter={(e) =>
                    showSidebarTooltip(e, 'Active Company Dataset', profile.name)
                  }
                  onMouseLeave={hideSidebarTooltip}
                  onFocus={(e) =>
                    showSidebarTooltip(e, 'Active Company Dataset', profile.name)
                  }
                  onBlur={hideSidebarTooltip}
                  onClick={() => {
                    setSidebarCollapsed(false);
                    setTimeout(() => datasetSelectRef.current?.focus(), 180);
                  }}
                  className="w-10 h-9 mx-auto flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-800 text-sky-600 dark:text-sky-400 transition-colors cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Display Currency"
                  onMouseEnter={(e) =>
                    showSidebarTooltip(e, 'Display Currency', profile.currency)
                  }
                  onMouseLeave={hideSidebarTooltip}
                  onFocus={(e) =>
                    showSidebarTooltip(e, 'Display Currency', profile.currency)
                  }
                  onBlur={hideSidebarTooltip}
                  onClick={() => {
                    setSidebarCollapsed(false);
                    setTimeout(() => currencySelectRef.current?.focus(), 180);
                  }}
                  className="w-10 h-9 mx-auto flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-800 text-sky-600 dark:text-sky-400 transition-colors cursor-pointer"
                >
                  <Coins className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Import Excel / CSV"
                  onMouseEnter={(e) => showSidebarTooltip(e, 'Import Excel / CSV')}
                  onMouseLeave={hideSidebarTooltip}
                  onFocus={(e) => showSidebarTooltip(e, 'Import Excel / CSV')}
                  onBlur={hideSidebarTooltip}
                  onClick={() => quickUploadRef.current?.click()}
                  className="w-10 h-9 mx-auto flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Active Company Dataset
                </div>
                <select
                  ref={datasetSelectRef}
                  aria-label="Select company preset"
                  value={
                    COMPANY_PRESETS.find((p) => p.profile.name === profile.name)?.id ?? 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'custom') {
                      handleLoadPreset(e.target.value);
                    }
                  }}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {COMPANY_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                  {!COMPANY_PRESETS.some((p) => p.profile.name === profile.name) && (
                    <option value="custom">{profile.name} (Custom)</option>
                  )}
                </select>

                <div className="space-y-1.5">
                  <label
                    htmlFor="sidebar-currency-select"
                    className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                  >
                    Display Currency
                  </label>
                  <select
                    ref={currencySelectRef}
                    id="sidebar-currency-select"
                    aria-label="Display currency"
                    value={profile.currency}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, currency: e.target.value }))
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <CurrencySelectOptions />
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => quickUploadRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import Excel / CSV</span>
                </button>
              </div>
            )}
          </div>

          {/* Sidebar Footer: Dark Mode Toggle */}
          <div
            className={`${
              isSidebarCollapsed ? 'p-2.5 space-y-2' : 'p-4 space-y-3'
            } border-t border-sky-200/70 dark:border-slate-800 bg-gradient-to-r from-sky-50/70 to-indigo-50/60 dark:from-slate-900 dark:to-slate-950`}
          >
            {isSidebarCollapsed ? (
              <button
                type="button"
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                onMouseEnter={(e) =>
                  showSidebarTooltip(
                    e,
                    darkMode ? 'Light Mode' : 'Dark Mode',
                    'Switch appearance theme'
                  )
                }
                onMouseLeave={hideSidebarTooltip}
                onFocus={(e) =>
                  showSidebarTooltip(
                    e,
                    darkMode ? 'Light Mode' : 'Dark Mode',
                    'Switch appearance theme'
                  )
                }
                onBlur={hideSidebarTooltip}
                onClick={() => setDarkMode((d) => !d)}
                className="w-10 h-9 mx-auto flex items-center justify-center rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 shadow-xs transition-colors cursor-pointer"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Appearance
                  </span>
                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {darkMode ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        <span>Light Mode</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Dark Mode</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="pt-2 border-t border-sky-200/60 dark:border-slate-800/80 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  © 2026 Nafis Iqbal Akil
                </div>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Unclipped Hover Tooltip for Collapsed Icon-Only Sidebar */}
      {isSidebarCollapsed && hoveredTooltip && (
        <div
          role="tooltip"
          style={{ top: hoveredTooltip.top, left: hoveredTooltip.left }}
          className="fixed -translate-y-1/2 z-[70] pointer-events-none hidden lg:flex items-center"
        >
          <div className="relative px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xl border border-slate-700/60 dark:border-slate-300 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-slate-900 dark:bg-slate-100 border-l border-b border-slate-700/60 dark:border-slate-300"
            />
            <div className="relative text-xs font-semibold leading-tight">
              {hoveredTooltip.label}
            </div>
            {hoveredTooltip.detail && (
              <div className="relative text-[10px] text-sky-300 dark:text-blue-700 font-medium mt-0.5">
                {hoveredTooltip.detail}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Glossy Light-Mode Accent Header */}
        <header className="sticky top-0 z-30 bg-gradient-to-r from-white/95 via-sky-50/85 to-indigo-50/85 dark:from-slate-900/95 dark:via-slate-900/95 dark:to-slate-900/95 backdrop-blur-md border-b border-sky-200/80 dark:border-slate-800 shadow-[0_6px_24px_-14px_rgba(37,99,235,0.28)] dark:shadow-none">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600"
          />
          <div className="px-3 sm:px-4 lg:px-5 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 sm:gap-2.5 text-sm min-w-0">
                <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                  {profile.name}
                </span>
                <span className="hidden sm:inline text-sky-400 dark:text-slate-600" aria-hidden="true">
                  /
                </span>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-gradient-to-r from-sky-100/90 to-indigo-100/90 dark:from-sky-950/60 dark:to-indigo-950/60 border border-sky-200/80 dark:border-sky-800/60 text-xs font-semibold text-blue-800 dark:text-sky-200 truncate">
                  {sectionTitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                title="Open new-user Navigation Guide & Interactive Tour"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-blue-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Guide</span>
              </button>

              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                  title="Manage account and cloud workspace sync"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="max-w-[110px] truncate">
                    {currentUser.displayName || currentUser.email?.split('@')[0] || 'Account'}
                  </span>
                </button>
              ) : (
                <div className="inline-flex items-center rounded-lg border border-sky-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 overflow-hidden shadow-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalMode('login');
                      setAuthModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                    <span>Log In</span>
                  </button>
                  <span className="w-px h-4 bg-sky-200 dark:bg-slate-700" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalMode('signup');
                      setAuthModalOpen(true);
                    }}
                    className="px-3 py-2 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Sign Up
                  </button>
                </div>
              )}

              <select
                aria-label="Select active reporting period"
                value={safeSelectedIdx}
                onChange={(e) => setSelectedPeriodIndex(Number(e.target.value))}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600 whitespace-nowrap shrink-0"
              >
                {periods.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {p.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white shadow-sm shadow-blue-600/25 hover:shadow-md hover:shadow-blue-600/35 ring-1 ring-inset ring-white/25 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export PDF / Excel</span>
                <span className="sm:hidden">Export</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 sm:px-4 lg:px-5 py-4 sm:py-5 w-full space-y-5">
          {quickUploadMessage && (
            <div className="px-4 py-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-200 flex items-center justify-between">
              <span>{quickUploadMessage}</span>
              <button
                type="button"
                onClick={() => setQuickUploadMessage(null)}
                className="underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Data Provenance & Reliability Disclosure Strip */}
          <div className="bg-gradient-to-r from-white via-sky-50/50 to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-sky-200/80 dark:border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-xs">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  reliability.isSampleData
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {reliability.isSampleData
                    ? 'Sample Preset Data (Illustrative)'
                    : profile.provenance?.sourceType === 'user_uploaded'
                    ? 'User Uploaded Statement Data'
                    : profile.provenance?.sourceType === 'gl_prepared'
                    ? 'GL-Prepared Statements'
                    : 'Active Workspace Dataset'}
                </span>
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                |
              </span>
              <span className="text-slate-600 dark:text-slate-400 capitalize">
                Status: <strong className="text-slate-800 dark:text-slate-200">{profile.provenance?.auditStatus?.replace('_', ' ') ?? 'unaudited'}</strong>
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                |
              </span>
              <span className="text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                Completeness: {reliability.completenessScore}%
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
                |
              </span>
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-[260px] hidden sm:inline">
                Ref: {profile.provenance?.sourceDocument || 'Direct Entry'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveNav('intelligence')}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
              >
                Health Score:{' '}
                <span className="font-mono tabular-nums font-bold">
                  {healthReport.overallScore !== null ? `${healthReport.overallScore}/100` : 'N/A'}
                </span>{' '}
                · {redFlags.length} {redFlags.length === 1 ? 'Flag' : 'Flags'}
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('statements')}
                className="px-2.5 py-1 rounded-md text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 font-medium cursor-pointer"
              >
                Edit Source
              </button>
            </div>
          </div>

          {/* Workspace Action Toolbar (below top bar) */}
          {activeNav === 'overview' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{profile.industry}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Reporting in {profile.currency} ({profile.scale})
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeComputed.isBalanced
                    ? 'Balance Sheet Verified'
                    : `Balance Delta ${activeComputed.balanceCheckDelta.toFixed(1)}`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLiveStreamActive((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    liveStreamActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {liveStreamActive ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Live Feed Running</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Live Stream</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveNav('statements')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Edit Statements</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCustomizeOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Customize Widgets</span>
                </button>
              </div>
            </div>
          )}

          {/* OVERVIEW VIEW */}
          {activeNav === 'overview' && (
            <>
              {/* 4-Column Executive KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <KpiCard
                  label={`Revenue (${activePeriod.label})`}
                  value={formatMoney(activeComputed.revenue, profile.currency, profile.scale)}
                  currentValue={activeComputed.revenue}
                  previousValue={prevComputed?.revenue}
                  previousLabel={prevPeriodLabel}
                  subtext={
                    growthSummary.yoyRevGrowthPct !== null
                      ? `YoY ${growthSummary.yoyRevGrowthPct > 0 ? '+' : ''}${growthSummary.yoyRevGrowthPct.toFixed(1)}%`
                      : 'Top-line sales'
                  }
                  tooltip="Total revenue recognized in the active reporting period compared with the prior period."
                  onInspect={() =>
                    setInspectedKpi({
                      title: `Revenue Growth & Comparison (${activePeriod.label})`,
                      formula: 'Period-over-Period Growth = (Current Revenue - Prior Revenue) / |Prior Revenue|',
                      explanation:
                        'Measures top-line commercial demand across operating activities. YoY compares against 4 periods prior when quarterly cadence has >=5 periods.',
                      lines: [
                        { label: `Current Revenue (${activePeriod.label})`, value: formatMoney(activeComputed.revenue, profile.currency, profile.scale) },
                        { label: `Prior Period Revenue (${prevPeriodLabel ?? 'N/A'})`, value: prevComputed ? formatMoney(prevComputed.revenue, profile.currency, profile.scale) : 'Unavailable' },
                        { label: 'QoQ / Sequential Growth', value: growthSummary.qoqRevGrowthPct !== null ? `${growthSummary.qoqRevGrowthPct.toFixed(2)}%` : 'Insufficient history' },
                        { label: `YoY Growth (${growthSummary.yoyPeriodLabel ?? 'Need ≥5 periods'})`, value: growthSummary.yoyRevGrowthPct !== null ? `${growthSummary.yoyRevGrowthPct.toFixed(2)}%` : 'Insufficient history' },
                      ],
                    })
                  }
                  accent="blue"
                />
                <KpiCard
                  label="Net Income & Margin"
                  value={formatMoney(activeComputed.netIncome, profile.currency, profile.scale)}
                  currentValue={activeComputed.netIncome}
                  previousValue={prevComputed?.netIncome}
                  previousLabel={prevPeriodLabel}
                  subtext={`${netMarginPct.toFixed(1)}% net margin · EBITDA ${ebitdaMarginPct.toFixed(1)}%`}
                  tooltip="Bottom-line net earnings after COGS, operating expenses, D&A, interest, and income taxes."
                  onInspect={() =>
                    setInspectedKpi({
                      title: `Profitability Stack (${activePeriod.label})`,
                      formula: 'Net Income = Revenue - COGS - OpEx (incl. D&A) - Interest - Taxes',
                      explanation:
                        'Shows full earnings conversion from top-line revenue down through Gross Profit, EBITDA, Operating Income (EBIT), and Net Income.',
                      lines: [
                        { label: 'Gross Profit (Gross Margin)', value: `${formatMoney(activeComputed.grossProfit, profile.currency, profile.scale)} (${grossMarginPct.toFixed(1)}%)` },
                        { label: 'EBITDA (EBITDA Margin)', value: `${formatMoney(activeComputed.ebitda, profile.currency, profile.scale)} (${ebitdaMarginPct.toFixed(1)}%)` },
                        { label: 'Operating Income / EBIT (Margin)', value: `${formatMoney(activeComputed.ebit, profile.currency, profile.scale)} (${opMarginPct.toFixed(1)}%)` },
                        { label: 'Net Income (Net Margin)', value: `${formatMoney(activeComputed.netIncome, profile.currency, profile.scale)} (${netMarginPct.toFixed(1)}%)` },
                      ],
                    })
                  }
                  accent="emerald"
                />
                <KpiCard
                  label="Free Cash Flow (FCF)"
                  value={formatMoney(activeComputed.freeCashFlow, profile.currency, profile.scale)}
                  currentValue={activeComputed.freeCashFlow}
                  previousValue={prevComputed?.freeCashFlow}
                  previousLabel={prevPeriodLabel}
                  subtext={`OCF ${formatMoney(activeComputed.operatingCashFlow, profile.currency, profile.scale)} · CapEx ${formatMoney(activePeriod.cashFlow.capex, profile.currency, profile.scale)}`}
                  tooltip="Free Cash Flow = Operating Cash Flow minus Capital Expenditures (entered as positive outflow magnitude)."
                  onInspect={() =>
                    setInspectedKpi({
                      title: `Free Cash Flow & Conversion (${activePeriod.label})`,
                      formula: 'FCF = Operating Cash Flow (OCF) - Capital Expenditures (CapEx)',
                      explanation:
                        'Consistent sign convention: CapEx is stored as outflow magnitude and subtracted from OCF. Cash Conversion = OCF / Net Income.',
                      lines: [
                        { label: 'Operating Cash Flow (OCF)', value: formatMoney(activeComputed.operatingCashFlow, profile.currency, profile.scale) },
                        { label: 'Less: Capital Expenditures (CapEx)', value: formatMoney(-Math.abs(activePeriod.cashFlow.capex), profile.currency, profile.scale) },
                        { label: 'Free Cash Flow (FCF)', value: formatMoney(activeComputed.freeCashFlow, profile.currency, profile.scale) },
                        { label: 'OCF / Net Income Conversion', value: cashConversionPct !== null ? `${cashConversionPct.toFixed(1)}%` : 'N/A (NI <= 0)' },
                      ],
                    })
                  }
                  accent="indigo"
                />
                <KpiCard
                  label="Liquidity & Solvency"
                  value={`${currentRatioMetric?.formattedValue ?? 'N/A'} · ${debtToEquityMetric?.formattedValue ?? 'N/A'}`}
                  currentValue={currentRatioMetric?.value}
                  previousValue={prevCurrentRatioVal}
                  previousLabel={prevPeriodLabel}
                  subtext={`Quick ${quickRatioMetric?.formattedValue ?? 'N/A'} · Int Cov ${interestCoverageMetric?.formattedValue ?? 'N/A'}`}
                  tooltip="Current Ratio (Current Assets / Current Liabilities) paired with Debt-to-Equity (Total Debt / Total Equity)."
                  onInspect={() =>
                    setInspectedKpi({
                      title: `Liquidity & Solvency Breakdown (${activePeriod.label})`,
                      formula: 'Current Ratio = CA / CL; Quick Ratio = (CA - Inventory) / CL; D/E = Total Debt / Equity',
                      explanation:
                        'Evaluates short-term obligation coverage (Current, Quick, Cash ratios) alongside capital structure leverage and interest servicing capacity.',
                      lines: [
                        { label: 'Current Ratio (CA / CL)', value: currentRatioMetric?.formattedValue ?? 'N/A' },
                        { label: 'Quick Ratio ((CA - Inv) / CL)', value: quickRatioMetric?.formattedValue ?? 'N/A' },
                        { label: 'Cash Ratio (Cash / CL)', value: cashRatioMetric?.formattedValue ?? 'N/A' },
                        { label: 'Debt-to-Equity & Debt-to-Assets', value: `${debtToEquityMetric?.formattedValue ?? 'N/A'} · ${debtToAssetsMetric?.formattedValue ?? 'N/A'}` },
                        { label: 'Interest Coverage (EBIT / Int)', value: interestCoverageMetric?.formattedValue ?? 'N/A' },
                        { label: 'Return on Assets (ROA)', value: roaMetric?.formattedValue ?? 'N/A' },
                      ],
                    })
                  }
                  accent="amber"
                />
              </div>

              {/* 4-Pillar Financial Performance Breakdown (Revenue & Growth, Profitability, Cash Flow, Liquidity & Solvency) */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Executive Financial Pillars Breakdown — {activePeriod.label}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Click any metric row to inspect its underlying formula, statement inputs, and prior-period delta.
                    </p>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {profile.currency} ({profile.scale}) · {periods.length} periods loaded
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* A. Revenue & Growth */}
                  <PillarCard
                    title="A. Revenue & Growth"
                    accentClass="border-t-sky-500"
                    rows={[
                      {
                        label: `Current (${activePeriod.label})`,
                        value: formatMoney(activeComputed.revenue, profile.currency, profile.scale),
                        delta: growthSummary.qoqRevGrowthPct,
                        tooltip: 'Total period revenue and sequential growth vs prior period',
                        onInspect: () =>
                          setInspectedKpi({
                            title: 'Current vs Previous Period Revenue',
                            formula: 'Sequential Growth % = (Current Revenue - Prior Revenue) / |Prior Revenue| × 100',
                            explanation: 'Compares top-line revenue in the selected period against the immediately preceding reporting period.',
                            lines: [
                              { label: activePeriod.label, value: formatMoney(activeComputed.revenue, profile.currency, profile.scale) },
                              { label: prevPeriodLabel ?? 'Prior Period', value: prevComputed ? formatMoney(prevComputed.revenue, profile.currency, profile.scale) : 'Unavailable' },
                              { label: 'Sequential Change', value: growthSummary.qoqRevGrowthPct !== null ? `${growthSummary.qoqRevGrowthPct.toFixed(2)}%` : 'Baseline' },
                            ],
                          }),
                      },
                      {
                        label: `Previous (${prevPeriodLabel ?? 'N/A'})`,
                        value: prevComputed
                          ? formatMoney(prevComputed.revenue, profile.currency, profile.scale)
                          : 'N/A',
                        tooltip: 'Immediately preceding period revenue',
                      },
                      {
                        label: 'QoQ Growth',
                        value:
                          growthSummary.qoqRevGrowthPct !== null
                            ? `${growthSummary.qoqRevGrowthPct > 0 ? '+' : ''}${growthSummary.qoqRevGrowthPct.toFixed(1)}%`
                            : 'N/A',
                        tone:
                          growthSummary.qoqRevGrowthPct === null
                            ? 'neutral'
                            : growthSummary.qoqRevGrowthPct >= 0
                            ? 'positive'
                            : 'negative',
                        tooltip: 'Quarter-over-quarter / sequential period revenue growth',
                      },
                      {
                        label: 'YoY Growth',
                        value:
                          growthSummary.yoyRevGrowthPct !== null
                            ? `${growthSummary.yoyRevGrowthPct > 0 ? '+' : ''}${growthSummary.yoyRevGrowthPct.toFixed(1)}%`
                            : 'Need ≥5 Qtrs',
                        tone:
                          growthSummary.yoyRevGrowthPct === null
                            ? 'neutral'
                            : growthSummary.yoyRevGrowthPct >= 0
                            ? 'positive'
                            : 'negative',
                        tooltip: 'Year-over-year growth comparing against 4 quarters prior',
                      },
                    ]}
                  />

                  {/* B. Profitability */}
                  <PillarCard
                    title="B. Profitability & Margins"
                    accentClass="border-t-emerald-500"
                    rows={[
                      {
                        label: 'Gross Profit (Margin)',
                        value: `${formatMoney(activeComputed.grossProfit, profile.currency, profile.scale)} · ${grossMarginPct.toFixed(1)}%`,
                        tone: grossMarginPct >= 30 ? 'positive' : grossMarginPct > 0 ? 'neutral' : 'negative',
                        tooltip: '(Revenue - COGS) / Revenue',
                        onInspect: () =>
                          setInspectedKpi({
                            title: `Gross Profit Margin (${activePeriod.label})`,
                            formula: 'Gross Margin = (Revenue - COGS) / Revenue × 100',
                            explanation: 'Measures direct unit economics before R&D, Sales & Marketing, and overhead.',
                            lines: [
                              { label: 'Revenue', value: formatMoney(activeComputed.revenue, profile.currency, profile.scale) },
                              { label: 'Cost of Goods Sold', value: formatMoney(activeComputed.cogs, profile.currency, profile.scale) },
                              { label: 'Gross Profit', value: formatMoney(activeComputed.grossProfit, profile.currency, profile.scale) },
                              { label: 'Gross Margin', value: `${grossMarginPct.toFixed(2)}%` },
                            ],
                          }),
                      },
                      {
                        label: 'Operating / EBIT',
                        value: `${formatMoney(activeComputed.ebit, profile.currency, profile.scale)} · ${opMarginPct.toFixed(1)}%`,
                        tone: opMarginPct >= 10 ? 'positive' : opMarginPct >= 0 ? 'neutral' : 'negative',
                        tooltip: '(Gross Profit - Total OpEx incl. D&A) / Revenue',
                      },
                      {
                        label: 'EBITDA (Margin)',
                        value: `${formatMoney(activeComputed.ebitda, profile.currency, profile.scale)} · ${ebitdaMarginPct.toFixed(1)}%`,
                        tone: ebitdaMarginPct >= 15 ? 'positive' : ebitdaMarginPct >= 0 ? 'neutral' : 'negative',
                        tooltip: '(EBIT + Depreciation & Amortization) / Revenue',
                      },
                      {
                        label: 'Net Profit (Margin)',
                        value: `${formatMoney(activeComputed.netIncome, profile.currency, profile.scale)} · ${netMarginPct.toFixed(1)}%`,
                        tone: netMarginPct >= 5 ? 'positive' : netMarginPct >= 0 ? 'neutral' : 'negative',
                        tooltip: 'Net Income / Revenue',
                      },
                    ]}
                  />

                  {/* C. Cash Flow Quality */}
                  <PillarCard
                    title="C. Cash Flow Quality"
                    accentClass="border-t-indigo-500"
                    rows={[
                      {
                        label: 'Operating Cash Flow',
                        value: formatMoney(activeComputed.operatingCashFlow, profile.currency, profile.scale),
                        tone: activeComputed.operatingCashFlow >= 0 ? 'positive' : 'negative',
                        tooltip: 'Net Income + D&A + Working Capital Change + Other Operating CF',
                      },
                      {
                        label: 'Capital Expenditure',
                        value: formatMoney(-Math.abs(activePeriod.cashFlow.capex), profile.currency, profile.scale),
                        tooltip: 'Capital Expenditures outflow magnitude subtracted to compute FCF',
                      },
                      {
                        label: 'Free Cash Flow (FCF)',
                        value: formatMoney(activeComputed.freeCashFlow, profile.currency, profile.scale),
                        tone: activeComputed.freeCashFlow >= 0 ? 'positive' : 'negative',
                        tooltip: 'OCF minus CapEx (consistent sign convention)',
                        onInspect: () =>
                          setInspectedKpi({
                            title: `Free Cash Flow Computation (${activePeriod.label})`,
                            formula: 'FCF = Operating Cash Flow - Capital Expenditures',
                            explanation: 'Consistent cash outflow sign convention: CapEx magnitude is subtracted from OCF.',
                            lines: [
                              { label: 'Operating Cash Flow', value: formatMoney(activeComputed.operatingCashFlow, profile.currency, profile.scale) },
                              { label: 'Capital Expenditure (Outflow)', value: formatMoney(-Math.abs(activePeriod.cashFlow.capex), profile.currency, profile.scale) },
                              { label: 'Free Cash Flow', value: formatMoney(activeComputed.freeCashFlow, profile.currency, profile.scale) },
                            ],
                          }),
                      },
                      {
                        label: 'OCF / Net Income',
                        value: cashConversionPct !== null ? `${cashConversionPct.toFixed(1)}%` : 'N/A',
                        tone:
                          cashConversionPct === null
                            ? 'neutral'
                            : cashConversionPct >= 90
                            ? 'positive'
                            : cashConversionPct >= 65
                            ? 'neutral'
                            : 'negative',
                        tooltip: 'Earnings cash conversion quality (OCF divided by Net Income)',
                      },
                    ]}
                  />

                  {/* D. Liquidity & Solvency */}
                  <PillarCard
                    title="D. Liquidity & Solvency"
                    accentClass="border-t-amber-500"
                    rows={[
                      {
                        label: 'Current / Quick Ratio',
                        value: `${currentRatioMetric?.formattedValue ?? 'N/A'} / ${quickRatioMetric?.formattedValue ?? 'N/A'}`,
                        tone:
                          currentRatioMetric?.status === 'healthy'
                            ? 'positive'
                            : currentRatioMetric?.status === 'critical'
                            ? 'negative'
                            : 'neutral',
                        tooltip: 'Current Assets/CL and (Current Assets - Inventory)/CL',
                      },
                      {
                        label: 'Cash Ratio',
                        value: cashRatioMetric?.formattedValue ?? 'N/A',
                        tone:
                          cashRatioMetric?.status === 'healthy'
                            ? 'positive'
                            : cashRatioMetric?.status === 'critical'
                            ? 'negative'
                            : 'neutral',
                        tooltip: 'Cash & Equivalents / Current Liabilities',
                      },
                      {
                        label: 'Debt / Equity · D / A',
                        value: `${debtToEquityMetric?.formattedValue ?? 'N/A'} · ${debtToAssetsMetric?.formattedValue ?? 'N/A'}`,
                        tone:
                          debtToEquityMetric?.status === 'healthy'
                            ? 'positive'
                            : debtToEquityMetric?.status === 'critical'
                            ? 'negative'
                            : 'neutral',
                        tooltip: 'Total Debt / Equity and Total Debt / Total Assets',
                      },
                      {
                        label: 'Interest Coverage',
                        value: interestCoverageMetric?.formattedValue ?? 'N/A',
                        tone:
                          interestCoverageMetric?.status === 'healthy'
                            ? 'positive'
                            : interestCoverageMetric?.status === 'critical'
                            ? 'negative'
                            : 'neutral',
                        tooltip: 'EBIT / Interest Expense',
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Customizable 2-Column Widget Grid */}
              {sortedVisibleWidgets.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    All dashboard widgets are currently hidden.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCustomizeOpen(true)}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white cursor-pointer"
                  >
                    Restore Widgets
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {sortedVisibleWidgets.map((widget, idx) => (
                    <WidgetCard
                      key={widget.id}
                      widget={widget}
                      customizeMode={false}
                      canMoveUp={idx > 0}
                      canMoveDown={idx < sortedVisibleWidgets.length - 1}
                      onChangeVariant={handleChangeVariant}
                      onToggleSpan={handleToggleSpan}
                      onMove={handleMoveWidget}
                      onHide={handleToggleVisibility}
                    >
                      {renderWidgetContent(widget)}
                    </WidgetCard>
                  ))}
                </div>
              )}
            </>
          )}

          {/* FINANCIAL HEALTH SCORE & RED FLAG DETECTION VIEW */}
          {activeNav === 'intelligence' && (
            <FinancialIntelligenceView
              profile={profile}
              selectedPeriodLabel={activePeriod.label}
              healthReport={healthReport}
              redFlags={redFlags}
              reliability={reliability}
              onNavigateStatements={() => setActiveNav('statements')}
            />
          )}

          {/* HISTORICAL FINANCIAL ANALYSIS VIEW (3-5+ YEARS, ANNUAL/QUARTERLY) */}
          {activeNav === 'historical' && (
            <HistoricalAnalysisView
              profile={profile}
              periods={periods}
              selectedIndex={safeSelectedIdx}
              onSelectPeriod={setSelectedPeriodIndex}
              onNavigateStatements={() => setActiveNav('statements')}
            />
          )}

          {/* PEER & INDUSTRY BENCHMARKING VIEW */}
          {activeNav === 'peers' && (
            <PeerBenchmarkingView
              profile={profile}
              periods={periods}
              selectedIndex={safeSelectedIdx}
              peers={peers}
              onUpdatePeers={setPeers}
            />
          )}

          {/* STATEMENTS INPUT VIEW */}
          {activeNav === 'statements' && (
            <StatementsEditor
              profile={profile}
              periods={periods}
              onUpdateProfile={setProfile}
              onUpdatePeriods={(next) => {
                setPeriods(next);
                if (selectedPeriodIndex >= next.length) {
                  setSelectedPeriodIndex(Math.max(0, next.length - 1));
                }
              }}
              onLoadPreset={handleLoadPreset}
            />
          )}

          {/* TRIAL BALANCE, GL MAPPING & JOURNAL ENTRY AUTOMATION */}
          {activeNav === 'accounting' && (
            <TrialBalanceMappingView
              profile={profile}
              onApplyPreparedPeriods={(preparedPeriods) => {
                setLiveStreamActive(false);
                setPeriods(preparedPeriods);
                setProfile((prev) => ({
                  ...prev,
                  provenance: {
                    sourceType: 'gl_prepared',
                    auditStatus: 'unaudited',
                    sourceDocument: 'Trial Balance & Journal Entry Dump Automation',
                    updatedAt: new Date().toISOString(),
                    periodType: prev.provenance?.periodType ?? 'quarterly',
                  },
                }));
                setSelectedPeriodIndex(Math.max(0, preparedPeriods.length - 1));
              }}
              onNavigate={setActiveNav}
            />
          )}

          {/* RATIOS VIEW */}
          {activeNav === 'ratios' && (
            <RatiosAnalysisView
              ratios={ratios}
              selectedPeriodLabel={activePeriod.label}
            />
          )}

          {/* CASH FLOW & LIQUIDITY FOCUSED VIEW */}
          {activeNav === 'cashflow' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <KpiCard
                  label={`Operating Cash Flow (${activePeriod.label})`}
                  value={formatMoney(activeComputed.operatingCashFlow, profile.currency, profile.scale)}
                  currentValue={activeComputed.operatingCashFlow}
                  previousValue={prevComputed?.operatingCashFlow}
                  previousLabel={prevPeriodLabel}
                  subtext={`Conv. ${
                    activeComputed.netIncome > 0
                      ? `${((activeComputed.operatingCashFlow / activeComputed.netIncome) * 100).toFixed(0)}%`
                      : 'N/A'
                  }`}
                  accent="emerald"
                />
                <KpiCard
                  label="Free Cash Flow"
                  value={formatMoney(activeComputed.freeCashFlow, profile.currency, profile.scale)}
                  currentValue={activeComputed.freeCashFlow}
                  previousValue={prevComputed?.freeCashFlow}
                  previousLabel={prevPeriodLabel}
                  subtext={`CapEx ${formatMoney(activePeriod.cashFlow.capex, profile.currency, profile.scale)}`}
                  accent="blue"
                />
                <KpiCard
                  label="Net Working Capital"
                  value={formatMoney(activeComputed.netWorkingCapital, profile.currency, profile.scale)}
                  currentValue={activeComputed.netWorkingCapital}
                  previousValue={prevComputed?.netWorkingCapital}
                  previousLabel={prevPeriodLabel}
                  subtext="CA minus CL"
                  accent="indigo"
                />
                <KpiCard
                  label="Ending Cash Balance"
                  value={formatMoney(activeComputed.endingCash, profile.currency, profile.scale)}
                  currentValue={activeComputed.endingCash}
                  previousValue={prevComputed?.endingCash}
                  previousLabel={prevPeriodLabel}
                  subtext={`Open ${formatMoney(activePeriod.cashFlow.beginningCash, profile.currency, profile.scale)}`}
                  accent="amber"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
                  data-export-chart="true"
                  data-export-title="Cash Flow Dynamics"
                >
                  <div className="mb-4">
                    <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      Multi-Period Cash Flow & FCF Trend
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Operating, investing, and free cash flow across reporting periods
                    </p>
                  </div>
                  <CashFlowChart
                    periods={periods}
                    computed={computedList}
                    selectedIndex={safeSelectedIdx}
                    onSelectPeriod={setSelectedPeriodIndex}
                    profile={profile}
                    variant="bar"
                  />
                </div>

                <div
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
                  data-export-chart="true"
                  data-export-title="Balance Sheet Capital Structure"
                >
                  <div className="mb-4">
                    <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      Assets vs Liabilities & Equity
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Capitalization & solvency structure over time
                    </p>
                  </div>
                  <BalanceSheetChart
                    periods={periods}
                    computed={computedList}
                    selectedIndex={safeSelectedIdx}
                    onSelectPeriod={setSelectedPeriodIndex}
                    profile={profile}
                    variant="stacked"
                  />
                </div>
              </div>

              {/* Cash Flow Waterfall Ledger Table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      Consolidated Cash Flow Waterfall
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Full reconciliation from Net Income to Ending Cash Balance
                    </p>
                  </div>
                  <Activity className="w-4 h-4 text-slate-400" />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse min-w-[600px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-4 text-left font-medium">Cash Flow Component</th>
                        {periods.map((p, idx) => (
                          <th
                            key={p.id}
                            onClick={() => setSelectedPeriodIndex(idx)}
                            className={`py-2 px-3 text-right font-medium cursor-pointer ${
                              idx === safeSelectedIdx ? 'text-blue-600 dark:text-blue-400' : ''
                            }`}
                          >
                            {p.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
                      {[
                        { label: 'Beginning Cash', pick: (_: FinancialPeriod, i: number) => periods[i].cashFlow.beginningCash },
                        { label: '+ Net Income', pick: (p: FinancialPeriod, i: number) => computedList[i].netIncome },
                        { label: '+ Depreciation & Amortization', pick: (p: FinancialPeriod) => p.incomeStatement.depreciationAmortization },
                        { label: '+ Working Capital & Other OCF', pick: (p: FinancialPeriod) => p.cashFlow.workingCapitalChange + p.cashFlow.otherOperatingCashFlow },
                        { label: '= Operating Cash Flow (OCF)', pick: (_: FinancialPeriod, i: number) => computedList[i].operatingCashFlow, bold: true },
                        { label: 'Investing Cash Flow (CapEx & M&A)', pick: (_: FinancialPeriod, i: number) => computedList[i].investingCashFlow },
                        { label: 'Financing Cash Flow (Debt/Eq/Div)', pick: (_: FinancialPeriod, i: number) => computedList[i].financingCashFlow },
                        { label: '= Free Cash Flow (OCF - CapEx)', pick: (_: FinancialPeriod, i: number) => computedList[i].freeCashFlow, bold: true },
                        { label: '= Ending Cash Balance', pick: (_: FinancialPeriod, i: number) => computedList[i].endingCash, bold: true },
                      ].map((row) => (
                        <tr
                          key={row.label}
                          className={row.bold ? 'bg-slate-50 dark:bg-slate-800/40 font-semibold' : ''}
                        >
                          <td className="py-2.5 pr-4 font-sans text-slate-800 dark:text-slate-200">
                            {row.label}
                          </td>
                          {periods.map((p, i) => (
                            <td key={p.id} className="py-2.5 px-3 text-right text-slate-900 dark:text-slate-100">
                              {formatMoney(row.pick(p, i), profile.currency, profile.scale)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* DEDICATED STOCK MARKET OVERVIEW VIEW */}
          {activeNav === 'stockmarket' && (
            <StockMarketOverview
              profile={profile}
              periods={periods}
              computedList={computedList}
              selectedIndex={safeSelectedIdx}
              onSelectPeriod={setSelectedPeriodIndex}
              onUpdateListing={(stockListing) =>
                setProfile((prev) => ({ ...prev, stockListing }))
              }
              onSwitchCurrency={(currency) =>
                setProfile((prev) => ({ ...prev, currency }))
              }
            />
          )}

          {/* INTERNATIONAL ACCOUNTING STANDARDS (ALL IAS & IFRS) */}
          {activeNav === 'ias-ifrs' && (
            <AccountingStandardsView onNavigate={setActiveNav} />
          )}

          {/* INTERNATIONAL AUDITING STANDARDS (ALL ISA) */}
          {activeNav === 'isa' && (
            <AuditingStandardsView onNavigate={setActiveNav} />
          )}
        </main>
        <footer className="mt-4 bg-gradient-to-r from-sky-50/95 via-white/95 to-indigo-50/95 dark:from-slate-900/95 dark:via-slate-900 dark:to-slate-950 border-t border-sky-200/80 dark:border-slate-800 shadow-[0_-6px_20px_-14px_rgba(37,99,235,0.20)] dark:shadow-none">
          <div className="px-3 sm:px-4 lg:px-5 py-4 w-full flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
                <BarChart3 className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Corp Sight Financial Intelligence
              </span>
              <span className="text-sky-300 dark:text-slate-700" aria-hidden="true">
                |
              </span>
              <span className="font-mono text-[11px] text-sky-800 dark:text-sky-300">
                {profile.currency} · {profile.scale}
              </span>
            </div>
            <div className="font-medium text-slate-700 dark:text-slate-300">
              Copyright © 2026 <span className="text-blue-700 dark:text-sky-300 font-semibold">Nafis Iqbal Akil</span>. All rights reserved.
            </div>
          </div>
        </footer>
      </div>

      {/* Drawers & Modals */}
      <CustomizeWidgetsDrawer
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        widgets={widgets}
        onToggleVisibility={handleToggleVisibility}
        onToggleSpan={handleToggleSpan}
        onMove={handleMoveWidget}
        onResetDefaults={() => setWidgets(DEFAULT_WIDGETS)}
      />

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        profile={profile}
        periods={periods}
        selectedPeriodIndex={safeSelectedIdx}
        ratios={ratios}
        widgets={widgets}
        healthReport={healthReport}
        redFlags={redFlags}
        reliability={reliability}
        peers={peers}
        activeViewIsDashboard={
          activeNav === 'overview' ||
          activeNav === 'cashflow' ||
          activeNav === 'stockmarket' ||
          activeNav === 'historical'
        }
        onSwitchToDashboard={() => setActiveNav('overview')}
      />

      <NavigationGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onNavigate={(nav) => setActiveNav(nav)}
        onStartTour={handleStartTour}
        onStartTourAtStep={handleChangeTourStep}
        currentNav={activeNav}
      />

      <GuidedTourWidget
        activeStepIndex={tourStepIndex}
        onChangeStep={handleChangeTourStep}
        onCloseTour={() => setTourStepIndex(null)}
        onOpenGuide={() => setGuideOpen(true)}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        user={currentUser}
        profile={profile}
        periods={periods}
        peers={peers}
        onLoadCloudWorkspace={handleLoadCloudWorkspace}
      />

      {/* Calculation Inspector Modal */}
      {inspectedKpi && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kpi-inspector-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3
                  id="kpi-inspector-title"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {inspectedKpi.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedKpi(null)}
                aria-label="Close calculation inspector"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 font-mono text-slate-800 dark:text-slate-200">
                {inspectedKpi.formula}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {inspectedKpi.explanation}
              </p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {inspectedKpi.lines.map((line) => (
                  <div
                    key={line.label}
                    className="flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900"
                  >
                    <span className="text-slate-600 dark:text-slate-300">{line.label}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {line.value}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>
                  Unit: {profile.currency} ({profile.scale})
                </span>
                <span>
                  Source: {profile.provenance?.sourceDocument || 'Active Statements'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type KpiAccent = 'blue' | 'emerald' | 'indigo' | 'amber';

const KPI_GLOSS_STYLES: Record<
  KpiAccent,
  { surface: string; rim: string; glow: string; label: string }
> = {
  blue: {
    surface:
      'bg-gradient-to-br from-sky-50/95 via-white/90 to-blue-100/75 dark:from-sky-950/65 dark:via-slate-900/90 dark:to-blue-950/55 border-sky-200/90 dark:border-sky-700/50 shadow-[0_8px_22px_-12px_rgba(14,165,233,0.32)] hover:shadow-[0_14px_28px_-12px_rgba(14,165,233,0.45)]',
    rim: 'from-sky-400 via-blue-500 to-cyan-400',
    glow: 'bg-sky-400/25 dark:bg-sky-400/15',
    label: 'text-sky-700 dark:text-sky-300',
  },
  emerald: {
    surface:
      'bg-gradient-to-br from-emerald-50/95 via-white/90 to-teal-100/75 dark:from-emerald-950/65 dark:via-slate-900/90 dark:to-teal-950/55 border-emerald-200/90 dark:border-emerald-700/50 shadow-[0_8px_22px_-12px_rgba(16,185,129,0.32)] hover:shadow-[0_14px_28px_-12px_rgba(16,185,129,0.45)]',
    rim: 'from-emerald-400 via-teal-500 to-cyan-500',
    glow: 'bg-emerald-400/25 dark:bg-emerald-400/15',
    label: 'text-emerald-700 dark:text-emerald-300',
  },
  indigo: {
    surface:
      'bg-gradient-to-br from-indigo-50/95 via-white/90 to-violet-100/75 dark:from-indigo-950/65 dark:via-slate-900/90 dark:to-violet-950/55 border-indigo-200/90 dark:border-indigo-700/50 shadow-[0_8px_22px_-12px_rgba(99,102,241,0.32)] hover:shadow-[0_14px_28px_-12px_rgba(99,102,241,0.45)]',
    rim: 'from-blue-500 via-indigo-500 to-violet-500',
    glow: 'bg-indigo-400/25 dark:bg-indigo-400/15',
    label: 'text-indigo-700 dark:text-indigo-300',
  },
  amber: {
    surface:
      'bg-gradient-to-br from-amber-50/95 via-white/90 to-orange-100/75 dark:from-amber-950/55 dark:via-slate-900/90 dark:to-orange-950/50 border-amber-200/90 dark:border-amber-700/50 shadow-[0_8px_22px_-12px_rgba(245,158,11,0.30)] hover:shadow-[0_14px_28px_-12px_rgba(245,158,11,0.42)]',
    rim: 'from-amber-400 via-orange-500 to-rose-400',
    glow: 'bg-amber-400/25 dark:bg-amber-400/15',
    label: 'text-amber-700 dark:text-amber-300',
  },
};

interface KpiInspectionSpec {
  title: string;
  formula: string;
  explanation: string;
  lines: { label: string; value: string }[];
}

interface PillarRowSpec {
  label: string;
  value: string;
  delta?: number | null;
  tone?: 'positive' | 'negative' | 'neutral';
  tooltip: string;
  onInspect?: () => void;
}

const PillarCard: React.FC<{
  title: string;
  accentClass: string;
  rows: PillarRowSpec[];
}> = ({ title, accentClass, rows }) => (
  <div
    className={`rounded-xl border border-slate-200 dark:border-slate-800 border-t-[3px] ${accentClass} bg-slate-50/50 dark:bg-slate-950/40 p-3.5 space-y-2.5`}
  >
    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">{title}</div>
    <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
      {rows.map((r) => (
        <div
          key={r.label}
          title={r.tooltip}
          onClick={r.onInspect}
          className={`py-1.5 flex items-center justify-between gap-2 text-xs ${
            r.onInspect ? 'cursor-pointer hover:bg-slate-100/70 dark:hover:bg-slate-800/40 -mx-1 px-1 rounded' : ''
          }`}
        >
          <span className="text-slate-600 dark:text-slate-400 truncate flex items-center gap-1">
            <span className="truncate">{r.label}</span>
            {r.onInspect && <Info className="w-3 h-3 text-blue-500 shrink-0" />}
          </span>
          <span
            className={`font-mono tabular-nums font-semibold shrink-0 ${
              r.tone === 'positive'
                ? 'text-emerald-700 dark:text-emerald-400'
                : r.tone === 'negative'
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {r.value}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const KpiCard: React.FC<{
  label: string;
  value: string;
  currentValue?: number | null;
  previousValue?: number | null;
  previousLabel?: string;
  subtext?: string;
  tooltip?: string;
  onInspect?: () => void;
  accent?: KpiAccent;
}> = ({
  label,
  value,
  currentValue,
  previousValue,
  previousLabel,
  subtext,
  tooltip,
  onInspect,
  accent = 'blue',
}) => {
  let pctChange: number | null = null;
  if (
    currentValue !== null &&
    currentValue !== undefined &&
    previousValue !== null &&
    previousValue !== undefined &&
    previousValue !== 0 &&
    Number.isFinite(currentValue) &&
    Number.isFinite(previousValue)
  ) {
    pctChange = ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
  }

  const isPositive = pctChange !== null && pctChange > 0.05;
  const isNegative = pctChange !== null && pctChange < -0.05;
  const theme = KPI_GLOSS_STYLES[accent];

  return (
    <div
      title={tooltip}
      className={`group relative overflow-hidden backdrop-blur-md border rounded-2xl p-4 flex flex-col justify-between gap-2 ring-1 ring-inset ring-white/80 dark:ring-white/10 transition-all duration-200 hover:-translate-y-0.5 ${theme.surface}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.rim} opacity-90`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/65 via-white/10 to-transparent dark:from-white/[0.07] dark:via-white/[0.02] dark:to-transparent"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl transition-transform duration-300 group-hover:scale-110 ${theme.glow}`}
      />

      <div className="relative flex items-center justify-between gap-2">
        <div className={`text-xs font-semibold ${theme.label}`}>{label}</div>
        {onInspect && (
          <button
            type="button"
            onClick={onInspect}
            title="Inspect underlying formula & figures"
            aria-label={`Inspect ${label} calculation`}
            className="p-1 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-white/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="relative text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white tracking-tight">
        {value}
      </div>
      <div className="relative flex items-center gap-1.5 text-xs min-w-0">
        {pctChange !== null ? (
          <span
            className={`inline-flex items-center gap-0.5 font-mono tabular-nums font-semibold shrink-0 ${
              isPositive
                ? 'text-emerald-700 dark:text-emerald-300'
                : isNegative
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : isNegative ? (
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <Minus className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
            )}
            <span>
              {pctChange > 0 ? '+' : ''}
              {pctChange.toFixed(1)}%
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-400 shrink-0">
            <Minus className="w-3.5 h-3.5 shrink-0" />
            <span>Baseline</span>
          </span>
        )}
        <span className="text-slate-600 dark:text-slate-300 truncate">
          {pctChange !== null && previousLabel ? `vs ${previousLabel}` : ''}
          {pctChange !== null && previousLabel && subtext ? ' · ' : ''}
          {subtext}
        </span>
      </div>
    </div>
  );
};
