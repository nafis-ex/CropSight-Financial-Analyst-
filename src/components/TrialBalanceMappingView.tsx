import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileSpreadsheet,
  GitMerge,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AccountClass,
  CompanyProfile,
  FinancialPeriod,
  JournalEntryRow,
  NavSection,
  StatementTargetKey,
  TrialBalanceAccount,
} from '../types/financial';
import {
  STATEMENT_TARGET_OPTIONS,
  SAMPLE_JOURNAL_ENTRIES,
  auditJournalEntries,
  autoMapAccount,
  downloadJournalDumpTemplate,
  downloadTrialBalanceTemplate,
  journalEntriesToTrialBalance,
  parseJournalDumpDelimited,
  parseJournalDumpFile,
  parseTrialBalanceDelimited,
  parseTrialBalanceFile,
  prepareStatementsFromTrialBalance,
} from '../utils/accountingEngine';
import { computeStatements, formatMoney } from '../utils/financialEngine';

interface TrialBalanceMappingViewProps {
  profile: CompanyProfile;
  onApplyPreparedPeriods: (periods: FinancialPeriod[]) => void;
  onNavigate: (section: NavSection) => void;
}

type AccountingTab = 'journal' | 'trial-balance' | 'prepared';

const STORAGE_KEY_ACCOUNTING = 'corpsight_accounting_v1';

const TARGET_GROUPS = Array.from(new Set(STATEMENT_TARGET_OPTIONS.map((o) => o.group)));

export const TrialBalanceMappingView: React.FC<TrialBalanceMappingViewProps> = ({
  profile,
  onApplyPreparedPeriods,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AccountingTab>('trial-balance');

  // Persisted Journal Entries, Trial Balance Accounts, and Period Labels
  const [journalEntries, setJournalEntries] = useState<JournalEntryRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCOUNTING);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.journalEntries)) return parsed.journalEntries;
      }
    } catch {
      // Fallback
    }
    return SAMPLE_JOURNAL_ENTRIES;
  });

  const [cumulativeBS, setCumulativeBS] = useState<boolean>(true);

  const initialTB = useMemo(
    () =>
      journalEntriesToTrialBalance(SAMPLE_JOURNAL_ENTRIES, {
        cumulativeBalanceSheet: true,
      }),
    []
  );

  const [periodLabels, setPeriodLabels] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCOUNTING);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.periodLabels) && parsed.periodLabels.length > 0) {
          return parsed.periodLabels;
        }
      }
    } catch {
      // Fallback
    }
    return initialTB.periodLabels;
  });

  const [tbAccounts, setTbAccounts] = useState<TrialBalanceAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCOUNTING);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.tbAccounts) && parsed.tbAccounts.length > 0) {
          return parsed.tbAccounts;
        }
      }
    } catch {
      // Fallback
    }
    return initialTB.accounts;
  });

  const [closeNetIncomeMode, setCloseNetIncomeMode] = useState<'auto' | 'always' | 'never'>('auto');
  const [deriveIndirectCF, setDeriveIndirectCF] = useState<boolean>(true);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_ACCOUNTING,
        JSON.stringify({ journalEntries, tbAccounts, periodLabels })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [journalEntries, tbAccounts, periodLabels]);

  // UI controls
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [jePasteOpen, setJePasteOpen] = useState(false);
  const [jePasteText, setJePasteText] = useState('');
  const [tbPasteOpen, setTbPasteOpen] = useState(false);
  const [tbPasteText, setTbPasteText] = useState('');
  const [jeSearch, setJeSearch] = useState('');
  const [tbSearch, setTbSearch] = useState('');
  const [tbClassFilter, setTbClassFilter] = useState<'all' | 'unmapped' | AccountClass>('all');
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  // Add account inline form
  const [newAccCode, setNewAccCode] = useState('');
  const [newAccName, setNewAccName] = useState('');
  const [newAccAmount, setNewAccAmount] = useState('');

  const jeFileRef = useRef<HTMLInputElement>(null);
  const tbFileRef = useRef<HTMLInputElement>(null);

  // Audits & Computed Preparation
  const jeAudit = useMemo(() => auditJournalEntries(journalEntries), [journalEntries]);

  const tbStats = useMemo(() => {
    const activePeriod = periodLabels[periodLabels.length - 1] ?? 'Period 1';
    let debits = 0;
    let credits = 0;
    let mapped = 0;
    let unmapped = 0;
    for (const acc of tbAccounts) {
      const v = acc.netByPeriod[activePeriod] ?? 0;
      if (v >= 0) debits += v;
      else credits += Math.abs(v);
      if (acc.mappedTarget) mapped++;
      else unmapped++;
    }
    return {
      activePeriod,
      debits: Number(debits.toFixed(2)),
      credits: Number(credits.toFixed(2)),
      variance: Number((debits - credits).toFixed(2)),
      mapped,
      unmapped,
      total: tbAccounts.length,
    };
  }, [tbAccounts, periodLabels]);

  const prepared = useMemo(
    () =>
      prepareStatementsFromTrialBalance(tbAccounts, periodLabels, {
        closeNetIncomeMode,
        deriveIndirectCashFlow: deriveIndirectCF,
      }),
    [tbAccounts, periodLabels, closeNetIncomeMode, deriveIndirectCF]
  );

  const preparedComputed = useMemo(
    () => prepared.periods.map(computeStatements),
    [prepared.periods]
  );

  const allPreparedBalanced = preparedComputed.every((c) => c.isBalanced);

  // Saved manual mappings lookup when reprocessing JE dump
  const buildExistingMappingsMap = () => {
    const map: Record<string, StatementTargetKey | ''> = {};
    tbAccounts.forEach((a) => {
      if (a.mappingSource === 'manual' || a.mappingSource === 'explicit') {
        if (a.accountCode) map[a.accountCode] = a.mappedTarget;
        map[a.accountName] = a.mappedTarget;
      }
    });
    return map;
  };

  // Handlers — Journal Entry Dump
  const processJournalIntoTrialBalance = (
    entries: JournalEntryRow[],
    switchTab = true,
    cumul = cumulativeBS
  ) => {
    const result = journalEntriesToTrialBalance(entries, {
      cumulativeBalanceSheet: cumul,
      existingMappings: buildExistingMappingsMap(),
    });
    setTbAccounts(result.accounts);
    setPeriodLabels(result.periodLabels);
    const autoMappedCount = result.accounts.filter((a) => a.mappedTarget !== '').length;
    setFeedback({
      type: 'success',
      message: `Processed ${entries.length} journal lines into ${result.accounts.length} GL Trial Balance accounts across ${result.periodLabels.length} period(s) (${autoMappedCount}/${result.accounts.length} auto-mapped).`,
    });
    if (switchTab) setActiveTab('trial-balance');
  };

  const handleJeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await parseJournalDumpFile(file);
      if (res.entries.length > 0) {
        setJournalEntries(res.entries);
        processJournalIntoTrialBalance(res.entries, true, cumulativeBS);
      } else {
        setFeedback({
          type: 'error',
          message: res.warnings[0] || 'No valid journal lines found in uploaded file.',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to read journal dump file.',
      });
    } finally {
      if (jeFileRef.current) jeFileRef.current.value = '';
    }
  };

  const handleJePasteSubmit = () => {
    const res = parseJournalDumpDelimited(jePasteText);
    if (res.entries.length > 0) {
      setJournalEntries(res.entries);
      setJePasteOpen(false);
      setJePasteText('');
      processJournalIntoTrialBalance(res.entries, true, cumulativeBS);
    } else {
      setFeedback({
        type: 'error',
        message: res.warnings[0] || 'Could not parse journal entry dump.',
      });
    }
  };

  // Handlers — Trial Balance & Mapping
  const handleTbFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await parseTrialBalanceFile(file);
      if (res.accounts.length > 0) {
        setTbAccounts(res.accounts);
        setPeriodLabels(res.periodLabels);
        const mappedCount = res.accounts.filter((a) => a.mappedTarget !== '').length;
        setFeedback({
          type: 'success',
          message: `Imported ${res.accounts.length} Trial Balance accounts across ${res.periodLabels.length} period(s). Auto-mapped ${mappedCount}/${res.accounts.length} accounts.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.warnings[0] || 'No Trial Balance accounts found in file.',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to parse Trial Balance file.',
      });
    } finally {
      if (tbFileRef.current) tbFileRef.current.value = '';
    }
  };

  const handleTbPasteSubmit = () => {
    const res = parseTrialBalanceDelimited(tbPasteText);
    if (res.accounts.length > 0) {
      setTbAccounts(res.accounts);
      setPeriodLabels(res.periodLabels);
      setTbPasteOpen(false);
      setTbPasteText('');
      const mappedCount = res.accounts.filter((a) => a.mappedTarget !== '').length;
      setFeedback({
        type: 'success',
        message: `Parsed ${res.accounts.length} accounts across ${res.periodLabels.length} period(s) (${mappedCount} auto-mapped).`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.warnings[0] || 'Could not parse Trial Balance rows.',
      });
    }
  };

  const handleReRunAutoMapping = () => {
    let mappedCount = 0;
    const next = tbAccounts.map((acc) => {
      const auto = autoMapAccount(acc.accountCode, acc.accountName, acc.accountClass);
      if (auto.mappedTarget) mappedCount++;
      return {
        ...acc,
        mappedTarget: auto.mappedTarget,
        mappingSource: auto.mappingSource,
        accountClass: auto.accountClass,
        normalBalance: auto.normalBalance,
      };
    });
    setTbAccounts(next);
    setFeedback({
      type: 'success',
      message: `Re-ran automated GL mapping rules: ${mappedCount}/${next.length} accounts mapped.`,
    });
  };

  const handleChangeMapping = (accId: string, nextTarget: StatementTargetKey | '') => {
    setTbAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== accId) return acc;
        const opt = STATEMENT_TARGET_OPTIONS.find((o) => o.key === nextTarget);
        return {
          ...acc,
          mappedTarget: nextTarget,
          mappingSource: nextTarget ? 'manual' : 'unmapped',
          accountClass: opt && nextTarget !== 'ignore' ? opt.accountClass : acc.accountClass,
          normalBalance: opt && nextTarget !== 'ignore' ? opt.normalBalance : acc.normalBalance,
        };
      })
    );
  };

  const handleBalanceCellChange = (accId: string, pLabel: string, rawVal: string) => {
    const parsed = rawVal === '' || rawVal === '-' ? 0 : Number(rawVal);
    if (!Number.isFinite(parsed)) return;
    setTbAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accId
          ? {
              ...acc,
              netByPeriod: {
                ...acc.netByPeriod,
                [pLabel]: parsed,
              },
            }
          : acc
      )
    );
  };

  const handleAddAccountRow = () => {
    if (!newAccName.trim() && !newAccCode.trim()) return;
    const auto = autoMapAccount(newAccCode.trim(), newAccName.trim());
    const amt = Number(newAccAmount) || 0;
    const netByPeriod: Record<string, number> = {};
    periodLabels.forEach((p, idx) => {
      netByPeriod[p] = idx === periodLabels.length - 1 ? amt : 0;
    });
    const created: TrialBalanceAccount = {
      id: `tb-custom-${Date.now()}`,
      accountCode: newAccCode.trim() || '9000',
      accountName: newAccName.trim() || 'New GL Account',
      accountClass: auto.accountClass,
      normalBalance: auto.normalBalance,
      netByPeriod,
      mappedTarget: auto.mappedTarget,
      mappingSource: auto.mappingSource,
    };
    setTbAccounts((prev) => [...prev, created]);
    setNewAccCode('');
    setNewAccName('');
    setNewAccAmount('');
  };

  const handleDeleteAccount = (accId: string) => {
    setTbAccounts((prev) => prev.filter((a) => a.id !== accId));
  };

  const handleCommitPreparedStatements = () => {
    if (prepared.periods.length === 0) return;
    onApplyPreparedPeriods(prepared.periods);
    setAppliedBanner(
      `Prepared ${prepared.periods.length} financial statement periods from your mapped Trial Balance and applied them across Dashboard Overview, Ratios, Cash Flow & PDF/Excel reports.`
    );
  };

  const filteredJournal = useMemo(() => {
    const q = jeSearch.trim().toLowerCase();
    if (!q) return journalEntries;
    return journalEntries.filter(
      (r) =>
        r.entryId.toLowerCase().includes(q) ||
        r.accountCode.toLowerCase().includes(q) ||
        r.accountName.toLowerCase().includes(q) ||
        r.periodLabel.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [journalEntries, jeSearch]);

  const filteredAccounts = useMemo(() => {
    const q = tbSearch.trim().toLowerCase();
    return tbAccounts.filter((acc) => {
      if (tbClassFilter === 'unmapped' && acc.mappedTarget !== '') return false;
      if (
        tbClassFilter !== 'all' &&
        tbClassFilter !== 'unmapped' &&
        acc.accountClass !== tbClassFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        acc.accountCode.toLowerCase().includes(q) ||
        acc.accountName.toLowerCase().includes(q) ||
        acc.mappedTarget.toLowerCase().includes(q)
      );
    });
  }, [tbAccounts, tbSearch, tbClassFilter]);

  return (
    <div className="space-y-6">
      {/* Executive Header & Pipeline Summary */}
      <div className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.14)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500"
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Trial Balance, Account Mapping & Journal Entry Automation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-3xl">
              Upload a raw Journal Entry Dump or Trial Balance template. Corp Sight validates double-entry equilibrium, auto-maps GL accounts, and prepares balanced Financial Statements automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCommitPreparedStatements}
            disabled={prepared.periods.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Prepare & Apply Financial Statements</span>
          </button>
        </div>

        {/* 4 Pipeline Telemetry Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Journal Entry Dump
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {jeAudit.totalLines} lines
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  Math.abs(jeAudit.variance) <= 0.01 && jeAudit.unbalancedVouchers.length === 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {jeAudit.unbalancedVouchers.length === 0
                  ? `${jeAudit.totalVouchers} vouchers balanced`
                  : `${jeAudit.unbalancedVouchers.length} voucher(s) off`}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Trial Balance ({tbStats.activePeriod})
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                DR {tbStats.debits.toLocaleString('en-US', { maximumFractionDigits: 1 })}
              </span>
              <span
                className={`text-[11px] font-mono font-semibold ${
                  Math.abs(tbStats.variance) <= 0.05
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                Δ {tbStats.variance.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Chart of Accounts Mapping
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {tbStats.mapped} / {tbStats.total}
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  tbStats.unmapped === 0
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {tbStats.unmapped === 0 ? '100% Mapped' : `${tbStats.unmapped} Unmapped`}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Prepared Balance Sheet Check
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {prepared.periods.length} Periods
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  allPreparedBalanced
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {allPreparedBalanced ? 'Assets = L + E' : 'Review delta'}
              </span>
            </div>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          {(
            [
              {
                id: 'journal',
                label: '1. Journal Entry Dump',
                icon: <BookOpen className="w-3.5 h-3.5" />,
              },
              {
                id: 'trial-balance',
                label: '2. Trial Balance & Account Mapping',
                icon: <GitMerge className="w-3.5 h-3.5" />,
              },
              {
                id: 'prepared',
                label: '3. Prepared Financial Statements',
                icon: <Layers className="w-3.5 h-3.5" />,
              },
            ] as { id: AccountingTab; label: string; icon: React.ReactNode }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 border-blue-600 text-white shadow-sm shadow-blue-500/25 ring-1 ring-inset ring-white/20'
                    : 'bg-sky-50/70 dark:bg-slate-950 border-sky-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white hover:border-sky-300 hover:text-blue-700 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`flex items-start justify-between gap-3 px-4 py-3 rounded-lg border text-xs ${
              feedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {appliedBanner && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{appliedBanner}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="px-2.5 py-1 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer"
              >
                View Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('statements')}
                className="px-2.5 py-1 rounded-md border border-blue-300 dark:border-blue-800 font-medium hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
              >
                Open Statements
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: JOURNAL ENTRY DUMP */}
      {activeTab === 'journal' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                General Ledger Journal Entry Dump Processor
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload raw ERP / Tally / QuickBooks / SAP journal exports (Entry ID, Date, Period, Account Code, Account Name, Debit, Credit) to build a mapped Trial Balance automatically.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={jeFileRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,.txt"
                onChange={handleJeFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => jeFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload JE Dump (.xlsx / .csv)</span>
              </button>
              <button
                type="button"
                onClick={() => setJePasteOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Paste JE Dump</span>
              </button>
              <button
                type="button"
                onClick={downloadJournalDumpTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JE Dump Template</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setJournalEntries(SAMPLE_JOURNAL_ENTRIES);
                  processJournalIntoTrialBalance(SAMPLE_JOURNAL_ENTRIES, false, cumulativeBS);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Load Sample Dump</span>
              </button>
            </div>
          </div>

          {jePasteOpen && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Paste CSV or Tab-Separated Journal Entry Dump (headers: Entry ID, Date, Period, Account Code, Account Name, Debit, Credit)
              </div>
              <textarea
                value={jePasteText}
                onChange={(e) => setJePasteText(e.target.value)}
                rows={6}
                placeholder={`Entry ID, Posting Date, Period, Account Code, Account Name, Debit, Credit, Description\nJE-001, 2025-01-15, Q1 2025, 1010, Cash & Bank, 500, 0, Cash sales\nJE-001, 2025-01-15, Q1 2025, 4000, Sales Revenue, 0, 500, Cash sales`}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setJePasteOpen(false)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleJePasteSubmit}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  Parse & Roll Into Trial Balance
                </button>
              </div>
            </div>
          )}

          {/* Aggregation Options & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cumulativeBS}
                  onChange={(e) => setCumulativeBS(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Roll Balance Sheet accounts cumulatively across periods (Opening + Movements)</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={jeSearch}
                  onChange={(e) => setJeSearch(e.target.value)}
                  placeholder="Filter voucher, account, memo..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="button"
                onClick={() => processJournalIntoTrialBalance(journalEntries, true, cumulativeBS)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Process to Trial Balance</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {jeAudit.unbalancedVouchers.length > 0 && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-200">
              Unbalanced vouchers detected:{' '}
              {jeAudit.unbalancedVouchers
                .slice(0, 5)
                .map((v) => `${v.entryId} (Δ ${v.diff})`)
                .join(', ')}
              {jeAudit.unbalancedVouchers.length > 5 ? '…' : ''}
            </div>
          )}

          {/* Journal Entries Table */}
          <div className="overflow-x-auto max-h-[440px] border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-xs border-collapse min-w-[780px]">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3 text-left font-medium">Entry ID</th>
                  <th className="py-2.5 px-3 text-left font-medium">Date</th>
                  <th className="py-2.5 px-3 text-left font-medium">Period</th>
                  <th className="py-2.5 px-3 text-left font-medium">Code</th>
                  <th className="py-2.5 px-3 text-left font-medium">GL Account Name</th>
                  <th className="py-2.5 px-3 text-right font-medium">Debit</th>
                  <th className="py-2.5 px-3 text-right font-medium">Credit</th>
                  <th className="py-2.5 px-3 text-left font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredJournal.slice(0, 250).map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {row.entryId}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.date || '—'}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {row.periodLabel}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {row.accountCode || '—'}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {row.accountName}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {row.debit > 0 ? row.debit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {row.credit > 0 ? row.credit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
                    </td>
                    <td className="py-2 px-3 text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                      {row.description || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 font-semibold font-mono tabular-nums">
                <tr>
                  <td colSpan={5} className="py-2.5 px-3 font-sans text-right text-slate-700 dark:text-slate-200">
                    Dump Totals ({jeAudit.totalLines} rows):
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-900 dark:text-slate-100">
                    {jeAudit.totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-900 dark:text-slate-100">
                    {jeAudit.totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 font-sans text-xs text-slate-500">
                    Variance: {jeAudit.variance.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: TRIAL BALANCE & ACCOUNT MAPPING */}
      {activeTab === 'trial-balance' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Trial Balance Accounts & Statement Line Mapping
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Signed convention: Debit balances are positive (+), Credit balances are negative (-). Auto-mapping combines GL account codes and account-name rules; override any line below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={tbFileRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,.txt"
                onChange={handleTbFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => tbFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload TB (.xlsx / .csv)</span>
              </button>
              <button
                type="button"
                onClick={() => setTbPasteOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Paste TB</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTrialBalanceTemplate(tbAccounts, periodLabels)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export TB & Mapping Template</span>
              </button>
              <button
                type="button"
                onClick={handleReRunAutoMapping}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-run Auto-Map</span>
              </button>
            </div>
          </div>

          {tbPasteOpen && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Paste Trial Balance CSV / Tab-separated (supports either Debit & Credit columns OR Period columns like Q1 2025, Q2 2025)
              </div>
              <textarea
                value={tbPasteText}
                onChange={(e) => setTbPasteText(e.target.value)}
                rows={6}
                placeholder={`Account Code, Account Name, Account Class, Debit, Credit\n1010, Cash at Bank, Asset, 45.0, 0\n2000, Trade Payables, Liability, 0, 18.0\n4000, Sales Revenue, Revenue, 0, 120.0\n5000, Cost of Goods Sold, Expense, 65.0, 0`}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTbPasteOpen(false)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleTbPasteSubmit}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  Import & Auto-Map
                </button>
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${tbAccounts.length})` },
                  { id: 'unmapped', label: `Unmapped (${tbStats.unmapped})` },
                  { id: 'asset', label: 'Assets' },
                  { id: 'liability', label: 'Liabilities' },
                  { id: 'equity', label: 'Equity' },
                  { id: 'revenue', label: 'Revenue' },
                  { id: 'expense', label: 'Expenses' },
                ] as { id: 'all' | 'unmapped' | AccountClass; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTbClassFilter(f.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    tbClassFilter === f.id
                      ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tbSearch}
                  onChange={(e) => setTbSearch(e.target.value)}
                  placeholder="Search GL code or account..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('prepared')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Preview Prepared Statements</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Mapping Table */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-xs border-collapse min-w-[880px]">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3 text-left font-medium w-24">GL Code</th>
                  <th className="py-2.5 px-3 text-left font-medium">Account Name</th>
                  <th className="py-2.5 px-3 text-left font-medium w-24">Class</th>
                  <th className="py-2.5 px-3 text-left font-medium w-64">Mapped Financial Statement Line</th>
                  <th className="py-2.5 px-3 text-left font-medium w-28">Match Rule</th>
                  {periodLabels.map((p) => (
                    <th key={p} className="py-2.5 px-3 text-right font-medium w-28 whitespace-nowrap">
                      {p}
                    </th>
                  ))}
                  <th className="py-2.5 px-2 text-center font-medium w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredAccounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300">
                      {acc.accountCode || '—'}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {acc.accountName}
                    </td>
                    <td className="py-2 px-3 capitalize font-medium">
                      <span
                        className={
                          acc.accountClass === 'asset'
                            ? 'text-blue-700 dark:text-blue-300'
                            : acc.accountClass === 'liability'
                            ? 'text-amber-700 dark:text-amber-300'
                            : acc.accountClass === 'equity'
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : acc.accountClass === 'revenue'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {acc.accountClass}
                      </span>
                    </td>
                    <td className="py-1.5 px-3">
                      <select
                        aria-label={`Statement mapping for ${acc.accountName}`}
                        value={acc.mappedTarget}
                        onChange={(e) =>
                          handleChangeMapping(acc.id, e.target.value as StatementTargetKey | '')
                        }
                        className={`w-full px-2 py-1 text-xs rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                          acc.mappedTarget === ''
                            ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <option value="">— Select Statement Line —</option>
                        {TARGET_GROUPS.map((grp) => (
                          <optgroup key={grp} label={grp}>
                            {STATEMENT_TARGET_OPTIONS.filter((o) => o.group === grp).map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-3 text-[11px] font-medium whitespace-nowrap">
                      <span
                        className={
                          acc.mappingSource === 'unmapped'
                            ? 'text-amber-600 dark:text-amber-400'
                            : acc.mappingSource === 'manual'
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }
                      >
                        {acc.mappingSource === 'keyword'
                          ? 'Auto · Keyword'
                          : acc.mappingSource === 'code_range'
                          ? 'Auto · GL Code'
                          : acc.mappingSource === 'explicit'
                          ? 'Template Map'
                          : acc.mappingSource === 'manual'
                          ? 'Manual Override'
                          : 'Unmapped'}
                      </span>
                    </td>
                    {periodLabels.map((p) => (
                      <td key={p} className="py-1.5 px-3 text-right">
                        <input
                          type="number"
                          step="any"
                          value={acc.netByPeriod[p] ?? 0}
                          onChange={(e) => handleBalanceCellChange(acc.id, p, e.target.value)}
                          className="w-24 text-right font-mono tabular-nums text-xs px-2 py-1 rounded border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-600 bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                        />
                      </td>
                    ))}
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteAccount(acc.id)}
                        title="Remove account"
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}

                {/* Quick-add GL account row */}
                <tr className="bg-slate-50/70 dark:bg-slate-950/60">
                  <td className="py-2 px-3">
                    <input
                      type="text"
                      value={newAccCode}
                      onChange={(e) => setNewAccCode(e.target.value)}
                      placeholder="e.g. 6750"
                      className="w-20 px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="py-2 px-3" colSpan={2}>
                    <input
                      type="text"
                      value={newAccName}
                      onChange={(e) => setNewAccName(e.target.value)}
                      placeholder="Add new GL account (auto-maps on add)..."
                      className="w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="py-2 px-3 text-[11px] text-slate-400" colSpan={2}>
                    Enter positive for Debit, negative for Credit
                  </td>
                  <td className="py-2 px-3 text-right" colSpan={Math.max(1, periodLabels.length)}>
                    <input
                      type="number"
                      step="any"
                      value={newAccAmount}
                      onChange={(e) => setNewAccAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-24 px-2 py-1 text-right text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="py-2 px-2 text-center">
                    <button
                      type="button"
                      onClick={handleAddAccountRow}
                      title="Add GL account"
                      className="p-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 font-semibold font-mono tabular-nums">
                <tr>
                  <td colSpan={5} className="py-2.5 px-3 text-right font-sans text-slate-700 dark:text-slate-200">
                    Net Trial Balance Variance (Debits - Credits; 0.00 = Balanced):
                  </td>
                  {periodLabels.map((p) => {
                    const sum = tbAccounts.reduce((acc, row) => acc + (row.netByPeriod[p] ?? 0), 0);
                    return (
                      <td
                        key={p}
                        className={`py-2.5 px-3 text-right ${
                          Math.abs(sum) <= 0.05
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {sum.toFixed(2)}
                      </td>
                    );
                  })}
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PREPARED FINANCIAL STATEMENTS */}
      {activeTab === 'prepared' && (
        <div className="space-y-5">
          {/* Accounting Preparation Rules & Verification Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Automated Statement Preparation Controls
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure Net Income closing and Indirect Cash Flow derivation from your mapped Trial Balance, then commit to the main workspace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="close-ni-select"
                    className="text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Retained Earnings Closing:
                  </label>
                  <select
                    id="close-ni-select"
                    value={closeNetIncomeMode}
                    onChange={(e) =>
                      setCloseNetIncomeMode(e.target.value as 'auto' | 'always' | 'never')
                    }
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                  >
                    <option value="auto">Auto-detect (Close Net Income if pre-closing TB)</option>
                    <option value="always">Always close Net Income into Retained Earnings</option>
                    <option value="never">Post-closing TB (Use Retained Earnings as-is)</option>
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deriveIndirectCF}
                    onChange={(e) => setDeriveIndirectCF(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Derive Indirect Cash Flow Statement</span>
                </label>

                <button
                  type="button"
                  onClick={handleCommitPreparedStatements}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Apply to Live Dashboard</span>
                </button>
              </div>
            </div>

            {/* Per-Period Audit Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 pt-2">
              {prepared.periodAudit.map((audit, idx) => {
                const c = preparedComputed[idx];
                return (
                  <div
                    key={audit.periodLabel}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-100">
                      <span>{audit.periodLabel}</span>
                      <span
                        className={
                          c?.isBalanced
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }
                      >
                        {c?.isBalanced ? 'Balanced' : `Delta ${audit.bsDeltaAfterClose.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>TB Var: {audit.tbVariance.toFixed(2)}</span>
                      <span>NI Closed: {audit.netIncomeClosed.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Prepared Income Statement, Balance Sheet & Cash Flow Previews */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {/* Income Statement Preview */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Prepared Income Statement ({profile.currency})
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 text-left font-medium">Line Item</th>
                      {prepared.periods.map((p) => (
                        <th key={p.id} className="py-2 px-2 text-right font-medium">
                          {p.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
                    {[
                      { label: 'Revenue', pick: (i: number) => preparedComputed[i].revenue, bold: true },
                      { label: 'Cost of Goods Sold', pick: (i: number) => preparedComputed[i].cogs },
                      { label: 'Gross Profit', pick: (i: number) => preparedComputed[i].grossProfit, bold: true },
                      { label: 'R&D Expense', pick: (i: number) => prepared.periods[i].incomeStatement.rdExpense },
                      { label: 'Sales & Marketing', pick: (i: number) => prepared.periods[i].incomeStatement.smExpense },
                      { label: 'General & Administrative', pick: (i: number) => prepared.periods[i].incomeStatement.gaExpense },
                      { label: 'Depreciation & Amortization', pick: (i: number) => prepared.periods[i].incomeStatement.depreciationAmortization },
                      { label: 'Operating Income (EBIT)', pick: (i: number) => preparedComputed[i].ebit, bold: true },
                      { label: 'EBITDA', pick: (i: number) => preparedComputed[i].ebitda },
                      { label: 'Interest & Taxes', pick: (i: number) => prepared.periods[i].incomeStatement.interestExpense + prepared.periods[i].incomeStatement.taxExpense },
                      { label: 'Net Income', pick: (i: number) => preparedComputed[i].netIncome, bold: true },
                    ].map((row) => (
                      <tr key={row.label} className={row.bold ? 'bg-slate-50/70 dark:bg-slate-800/40 font-semibold' : ''}>
                        <td className="py-2 pr-3 font-sans text-slate-800 dark:text-slate-200">{row.label}</td>
                        {prepared.periods.map((p, idx) => (
                          <td key={p.id} className="py-2 px-2 text-right text-slate-900 dark:text-slate-100">
                            {formatMoney(row.pick(idx), profile.currency, profile.scale)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Balance Sheet & Cash Flow Preview */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Prepared Balance Sheet & Cash Flow ({profile.currency})
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 text-left font-medium">Position</th>
                      {prepared.periods.map((p) => (
                        <th key={p.id} className="py-2 px-2 text-right font-medium">
                          {p.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
                    {[
                      { label: 'Cash & Equivalents', pick: (i: number) => prepared.periods[i].balanceSheet.cashAndEquivalents },
                      { label: 'Total Current Assets', pick: (i: number) => preparedComputed[i].totalCurrentAssets },
                      { label: 'Total Non-Current Assets', pick: (i: number) => preparedComputed[i].totalNonCurrentAssets },
                      { label: 'Total Assets', pick: (i: number) => preparedComputed[i].totalAssets, bold: true },
                      { label: 'Total Current Liabilities', pick: (i: number) => preparedComputed[i].totalCurrentLiabilities },
                      { label: 'Total Liabilities', pick: (i: number) => preparedComputed[i].totalLiabilities },
                      { label: 'Shareholders Equity (Post-Close)', pick: (i: number) => preparedComputed[i].totalEquity },
                      { label: 'Total Liabilities & Equity', pick: (i: number) => preparedComputed[i].totalLiabilitiesAndEquity, bold: true },
                      { label: 'Operating Cash Flow (OCF)', pick: (i: number) => preparedComputed[i].operatingCashFlow },
                      { label: 'Free Cash Flow (FCF)', pick: (i: number) => preparedComputed[i].freeCashFlow, bold: true },
                    ].map((row) => (
                      <tr key={row.label} className={row.bold ? 'bg-slate-50/70 dark:bg-slate-800/40 font-semibold' : ''}>
                        <td className="py-2 pr-3 font-sans text-slate-800 dark:text-slate-200">{row.label}</td>
                        {prepared.periods.map((p, idx) => (
                          <td key={p.id} className="py-2 px-2 text-right text-slate-900 dark:text-slate-100">
                            {formatMoney(row.pick(idx), profile.currency, profile.scale)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
