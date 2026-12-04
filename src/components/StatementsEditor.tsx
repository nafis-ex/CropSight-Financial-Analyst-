import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileSpreadsheet,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AuditClassification,
  BalanceSheetInput,
  CashFlowInput,
  CompanyProfile,
  CurrencyCode,
  DataProvenance,
  DataSourceType,
  FinancialPeriod,
  IncomeStatementInput,
  ScaleUnit,
} from '../types/financial';
import { computeStatements, formatMoney } from '../utils/financialEngine';
import {
  downloadExcelTemplate,
  parseDelimitedStatements,
  parseStatementFile,
} from '../utils/statementParser';
import { COMPANY_PRESETS } from '../data/presets';
import { CurrencySelectOptions } from './CurrencySelectOptions';

interface StatementsEditorProps {
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  onUpdateProfile: (next: CompanyProfile) => void;
  onUpdatePeriods: (next: FinancialPeriod[]) => void;
  onLoadPreset: (presetId: string) => void;
}

type StatementTab = 'income' | 'balance' | 'cashflow';

interface RowDef<T> {
  key: keyof T;
  label: string;
  hint?: string;
}

const INCOME_ROWS: RowDef<IncomeStatementInput>[] = [
  { key: 'revenue', label: 'Revenue (Net Sales)' },
  { key: 'cogs', label: 'Cost of Goods Sold (COGS)' },
  { key: 'rdExpense', label: 'R&D / Product Expense' },
  { key: 'smExpense', label: 'Sales & Marketing' },
  { key: 'gaExpense', label: 'General & Administrative' },
  { key: 'depreciationAmortization', label: 'Depreciation & Amortization' },
  { key: 'interestExpense', label: 'Interest Expense' },
  { key: 'taxExpense', label: 'Income Tax Expense' },
];

const ASSET_ROWS: RowDef<BalanceSheetInput>[] = [
  { key: 'cashAndEquivalents', label: 'Cash & Cash Equivalents' },
  { key: 'accountsReceivable', label: 'Accounts Receivable' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'otherCurrentAssets', label: 'Other Current Assets' },
  { key: 'ppeNet', label: 'Property, Plant & Equipment (Net)' },
  { key: 'intangibleAssets', label: 'Intangibles & Other Non-Current' },
];

const LIABILITY_EQUITY_ROWS: RowDef<BalanceSheetInput>[] = [
  { key: 'accountsPayable', label: 'Accounts Payable' },
  { key: 'shortTermDebt', label: 'Short-Term Debt' },
  { key: 'otherCurrentLiabilities', label: 'Other Current Liabilities' },
  { key: 'longTermDebt', label: 'Long-Term Debt' },
  { key: 'otherNonCurrentLiabilities', label: 'Other Non-Current Liabilities' },
  { key: 'commonStock', label: 'Common Stock & Paid-in Capital' },
  { key: 'retainedEarnings', label: 'Retained Earnings' },
];

const CASHFLOW_ROWS: RowDef<CashFlowInput>[] = [
  { key: 'workingCapitalChange', label: 'Changes in Working Capital', hint: 'Negative = cash used' },
  { key: 'otherOperatingCashFlow', label: 'Other Operating Adjustments' },
  { key: 'capex', label: 'Capital Expenditures (CapEx)', hint: 'Entered as outflow magnitude' },
  { key: 'acquisitionsAndInvestments', label: 'Acquisitions & Investments', hint: 'Outflow magnitude' },
  { key: 'assetSales', label: 'Proceeds from Asset Sales' },
  { key: 'debtIssuedRepaid', label: 'Debt Issued / (Repaid)', hint: 'Negative = repayment' },
  { key: 'equityIssuedBuybacks', label: 'Equity Issued / (Buybacks)', hint: 'Negative = buyback' },
  { key: 'dividendsPaid', label: 'Dividends Paid', hint: 'Outflow magnitude' },
  { key: 'beginningCash', label: 'Beginning Cash Balance' },
];

export const StatementsEditor: React.FC<StatementsEditorProps> = ({
  profile,
  periods,
  onUpdateProfile,
  onUpdatePeriods,
  onLoadPreset,
}) => {
  const [activeTab, setActiveTab] = useState<StatementTab>('income');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const computed = periods.map(computeStatements);

  const handleCellChange = (
    periodIdx: number,
    section: 'incomeStatement' | 'balanceSheet' | 'cashFlow',
    field: string,
    rawValue: string
  ) => {
    const parsed = rawValue === '' || rawValue === '-' ? 0 : Number(rawValue);
    if (!Number.isFinite(parsed)) return;

    const updated = periods.map((p, idx) => {
      if (idx !== periodIdx) return p;
      return {
        ...p,
        [section]: {
          ...p[section],
          [field]: parsed,
        },
      };
    });
    onUpdatePeriods(updated);
    const currentProv = profile.provenance;
    onUpdateProfile({
      ...profile,
      provenance: {
        sourceType:
          currentProv?.sourceType === 'user_uploaded' || currentProv?.sourceType === 'gl_prepared'
            ? currentProv.sourceType
            : 'manual_entry',
        auditStatus:
          currentProv?.auditStatus && currentProv.sourceType !== 'sample_preset'
            ? currentProv.auditStatus
            : 'unaudited',
        sourceDocument:
          currentProv?.sourceType === 'sample_preset'
            ? 'Modified directly in Statements Ledger'
            : currentProv?.sourceDocument || 'Direct Ledger Entry',
        updatedAt: new Date().toISOString(),
        periodType: currentProv?.periodType ?? 'quarterly',
        notes: currentProv?.notes,
      },
    });
  };

  const handleRenamePeriod = (periodIdx: number, label: string) => {
    const updated = periods.map((p, idx) =>
      idx === periodIdx ? { ...p, label } : p
    );
    onUpdatePeriods(updated);
  };

  const handleAddPeriod = () => {
    const last = periods[periods.length - 1];
    const lastComputed = computed[computed.length - 1];
    const nextNum = periods.length + 1;
    const cloned: FinancialPeriod = last
      ? {
          id: `period-${Date.now()}`,
          label: `Period ${nextNum}`,
          incomeStatement: { ...last.incomeStatement },
          balanceSheet: { ...last.balanceSheet },
          cashFlow: {
            ...last.cashFlow,
            beginningCash: lastComputed ? lastComputed.endingCash : last.balanceSheet.cashAndEquivalents,
          },
        }
      : {
          id: `period-${Date.now()}`,
          label: `Period ${nextNum}`,
          incomeStatement: {
            revenue: 0,
            cogs: 0,
            rdExpense: 0,
            smExpense: 0,
            gaExpense: 0,
            depreciationAmortization: 0,
            interestExpense: 0,
            taxExpense: 0,
          },
          balanceSheet: {
            cashAndEquivalents: 0,
            accountsReceivable: 0,
            inventory: 0,
            otherCurrentAssets: 0,
            ppeNet: 0,
            intangibleAssets: 0,
            accountsPayable: 0,
            shortTermDebt: 0,
            otherCurrentLiabilities: 0,
            longTermDebt: 0,
            otherNonCurrentLiabilities: 0,
            commonStock: 0,
            retainedEarnings: 0,
          },
          cashFlow: {
            workingCapitalChange: 0,
            otherOperatingCashFlow: 0,
            capex: 0,
            acquisitionsAndInvestments: 0,
            assetSales: 0,
            debtIssuedRepaid: 0,
            equityIssuedBuybacks: 0,
            dividendsPaid: 0,
            beginningCash: 0,
          },
        };
    onUpdatePeriods([...periods, cloned]);
  };

  const handleRemovePeriod = (periodIdx: number) => {
    if (periods.length <= 1) return;
    onUpdatePeriods(periods.filter((_, idx) => idx !== periodIdx));
  };

  const handleAutoBalanceSheet = (periodIdx: number) => {
    const c = computed[periodIdx];
    const p = periods[periodIdx];
    if (!c || !p) return;
    const adjustedRetained = Number(
      (p.balanceSheet.retainedEarnings + c.balanceCheckDelta).toFixed(2)
    );
    const updated = periods.map((item, idx) =>
      idx === periodIdx
        ? {
            ...item,
            balanceSheet: {
              ...item.balanceSheet,
              retainedEarnings: adjustedRetained,
            },
          }
        : item
    );
    onUpdatePeriods(updated);
  };

  const handleSyncCashToBS = (periodIdx: number) => {
    const c = computed[periodIdx];
    if (!c) return;
    const updated = periods.map((item, idx) =>
      idx === periodIdx
        ? {
            ...item,
            balanceSheet: {
              ...item.balanceSheet,
              cashAndEquivalents: Number(c.endingCash.toFixed(2)),
            },
          }
        : item
    );
    onUpdatePeriods(updated);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await parseStatementFile(file);
      if (result.periods.length > 0 && result.matchedFieldsCount > 0) {
        onUpdatePeriods(result.periods);
        const mergedProfile = result.profilePatch
          ? { ...profile, ...result.profilePatch }
          : { ...profile };
        onUpdateProfile({
          ...mergedProfile,
          provenance: {
            sourceType: 'user_uploaded',
            auditStatus: 'user_uploaded',
            sourceDocument: file.name,
            updatedAt: new Date().toISOString(),
            periodType: mergedProfile.provenance?.periodType ?? 'quarterly',
            notes: `Imported ${result.matchedFieldsCount} statement rows across ${result.periods.length} periods.`,
          },
        });
        setImportFeedback({
          type: 'success',
          message: `Processed "${file.name}": matched ${result.matchedFieldsCount} statement rows across ${result.periods.length} periods and updated all dashboard ratios.`,
        });
      } else {
        setImportFeedback({
          type: 'error',
          message: result.warnings[0] || 'No matching financial rows found in file.',
        });
      }
    } catch (err) {
      setImportFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to parse uploaded file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = () => {
    const result = parseDelimitedStatements(pasteText);
    if (result.periods.length > 0 && result.matchedFieldsCount > 0) {
      onUpdatePeriods(result.periods);
      onUpdateProfile({
        ...profile,
        provenance: {
          sourceType: 'user_uploaded',
          auditStatus: 'user_uploaded',
          sourceDocument: 'Pasted Spreadsheet Table (CSV/TSV)',
          updatedAt: new Date().toISOString(),
          periodType: profile.provenance?.periodType ?? 'quarterly',
          notes: `Imported ${result.matchedFieldsCount} statement rows across ${result.periods.length} periods via clipboard paste.`,
        },
      });
      setPasteOpen(false);
      setPasteText('');
      setImportFeedback({
        type: 'success',
        message: `Imported ${result.matchedFieldsCount} statement rows across ${result.periods.length} periods. Dashboard & ratios updated.`,
      });
    } else {
      setImportFeedback({
        type: 'error',
        message: result.warnings[0] || 'Could not detect period columns or standard financial row names.',
      });
    }
  };

  const updateProvenance = (patch: Partial<DataProvenance>) => {
    const base: DataProvenance = profile.provenance ?? {
      sourceType: 'manual_entry',
      auditStatus: 'unaudited',
      sourceDocument: 'Direct Statement Input',
      updatedAt: new Date().toISOString(),
      periodType: 'quarterly',
    };
    onUpdateProfile({
      ...profile,
      provenance: {
        ...base,
        ...patch,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Company Setup & Automated Statement Ingestion Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Financial Statement Input & Automated Analyzer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Edit cells directly or upload an Excel/CSV statement. Every change immediately recalculates dashboard charts and ratios.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Excel / CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setPasteOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste Table</span>
            </button>
            <button
              type="button"
              onClick={downloadExcelTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Excel Template</span>
            </button>
          </div>
        </div>

        {importFeedback && (
          <div
            className={`flex items-start justify-between gap-3 px-4 py-3 rounded-lg border text-xs ${
              importFeedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {importFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{importFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setImportFeedback(null)}
              className="text-xs underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {pasteOpen && (
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Paste CSV or tab-separated data from Excel / Google Sheets (Row 1 = Period headers)
              </span>
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={6}
              placeholder={`Line Item, Q1 2025, Q2 2025\nRevenue, 120.5, 134.0\nCost of Goods Sold, 58.0, 62.5\nCash & Equivalents, 42.0, 48.5\nLong-Term Debt, 30.0, 28.0`}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handlePasteSubmit}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
              >
                Parse & Populate Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Company Metadata & Preset Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <label className="block">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Company Name
            </span>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="block">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Industry / Sector
            </span>
            <input
              type="text"
              value={profile.industry}
              onChange={(e) => onUpdateProfile({ ...profile, industry: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="block">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Currency
            </span>
            <select
              value={profile.currency}
              onChange={(e) =>
                onUpdateProfile({ ...profile, currency: e.target.value as CurrencyCode })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <CurrencySelectOptions />
            </select>
          </label>
          <label className="block">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Reporting Scale
            </span>
            <select
              value={profile.scale}
              onChange={(e) =>
                onUpdateProfile({ ...profile, scale: e.target.value as ScaleUnit })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="actual">Actuals</option>
              <option value="thousands">Thousands (K)</option>
              <option value="millions">Millions (M)</option>
            </select>
          </label>
          <label className="block">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Load Dataset Preset
            </span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onLoadPreset(e.target.value);
                  e.target.value = '';
                }
              }}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="" disabled>
                Choose preset or blank...
              </option>
              {COMPANY_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Data Provenance & Audit Metadata Strip */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Data Provenance &amp; Audit Metadata</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Last updated:{' '}
              {profile.provenance?.updatedAt
                ? new Date(profile.provenance.updatedAt).toLocaleString()
                : 'Not recorded'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Data Source Classification
              </span>
              <select
                value={profile.provenance?.sourceType ?? 'manual_entry'}
                onChange={(e) =>
                  updateProvenance({ sourceType: e.target.value as DataSourceType })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="sample_preset">Sample Preset (Illustrative)</option>
                <option value="user_uploaded">User Uploaded (Excel/CSV/JSON)</option>
                <option value="gl_prepared">Prepared from Trial Balance / GL</option>
                <option value="manual_entry">Manual Ledger Entry</option>
                <option value="estimated">Management Estimate</option>
                <option value="forecast">Financial Forecast / Budget</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Audit / Verification Status
              </span>
              <select
                value={profile.provenance?.auditStatus ?? 'unaudited'}
                onChange={(e) =>
                  updateProvenance({ auditStatus: e.target.value as AuditClassification })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="audited">Audited</option>
                <option value="unaudited">Unaudited / Management Accounts</option>
                <option value="user_uploaded">User Uploaded (Unverified)</option>
                <option value="estimated">Estimated</option>
                <option value="forecast">Forecast / Pro Forma</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Reporting Cadence
              </span>
              <select
                value={profile.provenance?.periodType ?? 'quarterly'}
                onChange={(e) =>
                  updateProvenance({
                    periodType: e.target.value as 'quarterly' | 'annual',
                  })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="quarterly">Quarterly Periods</option>
                <option value="annual">Annual Periods</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Source Document / Filing Ref
              </span>
              <input
                type="text"
                value={profile.provenance?.sourceDocument ?? ''}
                onChange={(e) => updateProvenance({ sourceDocument: e.target.value })}
                placeholder="e.g., FY2025 Audited 10-K / DSE Filing"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Statement Tabs & Editable Multi-Period Ledger */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-sky-50/90 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700">
            {[
              { id: 'income' as const, label: 'Income Statement' },
              { id: 'balance' as const, label: 'Balance Sheet' },
              { id: 'cashflow' as const, label: 'Cash Flow Statement' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25 ring-1 ring-inset ring-white/20'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/60 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddPeriod}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Period</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2.5 px-5 text-left font-medium text-slate-500 dark:text-slate-400 w-72">
                  Line Item ({profile.currency} {profile.scale !== 'actual' ? profile.scale : ''})
                </th>
                {periods.map((p, idx) => (
                  <th key={p.id} className="py-2 px-3 text-right font-medium min-w-[120px]">
                    <div className="inline-flex items-center justify-end gap-1 w-full">
                      <input
                        type="text"
                        value={p.label}
                        onChange={(e) => handleRenamePeriod(idx, e.target.value)}
                        aria-label={`Rename period ${p.label}`}
                        className="w-24 text-right font-semibold text-xs bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-600 focus:outline-none text-slate-900 dark:text-slate-100 px-1 py-0.5"
                      />
                      {periods.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePeriod(idx)}
                          title={`Remove ${p.label}`}
                          className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {activeTab === 'income' && (
                <>
                  {INCOME_ROWS.slice(0, 2).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.incomeStatement[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'incomeStatement', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Gross Profit"
                    values={computed.map((c) => formatMoney(c.grossProfit, profile.currency, profile.scale))}
                  />
                  {INCOME_ROWS.slice(2, 6).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.incomeStatement[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'incomeStatement', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Total Operating Expenses"
                    values={computed.map((c) => formatMoney(c.totalOpEx, profile.currency, profile.scale))}
                  />
                  <ComputedRow
                    label="EBITDA"
                    values={computed.map((c) => formatMoney(c.ebitda, profile.currency, profile.scale))}
                  />
                  <ComputedRow
                    label="Operating Income (EBIT)"
                    values={computed.map((c) => formatMoney(c.ebit, profile.currency, profile.scale))}
                  />
                  {INCOME_ROWS.slice(6).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.incomeStatement[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'incomeStatement', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Net Income"
                    highlight
                    values={computed.map((c) => formatMoney(c.netIncome, profile.currency, profile.scale))}
                  />
                </>
              )}

              {activeTab === 'balance' && (
                <>
                  <SectionBanner label="Assets" colSpan={periods.length + 1} />
                  {ASSET_ROWS.slice(0, 4).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.balanceSheet[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'balanceSheet', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Total Current Assets"
                    values={computed.map((c) => formatMoney(c.totalCurrentAssets, profile.currency, profile.scale))}
                  />
                  {ASSET_ROWS.slice(4).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.balanceSheet[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'balanceSheet', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Total Assets"
                    highlight
                    values={computed.map((c) => formatMoney(c.totalAssets, profile.currency, profile.scale))}
                  />

                  <SectionBanner label="Liabilities & Shareholders Equity" colSpan={periods.length + 1} />
                  {LIABILITY_EQUITY_ROWS.slice(0, 3).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.balanceSheet[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'balanceSheet', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Total Current Liabilities"
                    values={computed.map((c) => formatMoney(c.totalCurrentLiabilities, profile.currency, profile.scale))}
                  />
                  {LIABILITY_EQUITY_ROWS.slice(3, 5).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.balanceSheet[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'balanceSheet', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Total Liabilities"
                    values={computed.map((c) => formatMoney(c.totalLiabilities, profile.currency, profile.scale))}
                  />
                  {LIABILITY_EQUITY_ROWS.slice(5).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      periods={periods}
                      getValue={(p) => p.balanceSheet[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'balanceSheet', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Total Shareholders Equity"
                    values={computed.map((c) => formatMoney(c.totalEquity, profile.currency, profile.scale))}
                  />
                  <ComputedRow
                    label="Total Liabilities & Equity"
                    highlight
                    values={computed.map((c) => formatMoney(c.totalLiabilitiesAndEquity, profile.currency, profile.scale))}
                  />
                  {/* Accounting Equation Verification Row */}
                  <tr className="bg-slate-50/90 dark:bg-slate-950/70">
                    <td className="py-2.5 px-5 font-medium text-slate-700 dark:text-slate-200">
                      Balance Sheet Check (A - L - E)
                    </td>
                    {computed.map((c, idx) => (
                      <td key={periods[idx].id} className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {c.isBalanced ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Balanced
                          </span>
                        ) : (
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="text-amber-700 dark:text-amber-400 font-medium">
                              Delta {c.balanceCheckDelta.toFixed(1)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAutoBalanceSheet(idx)}
                              className="text-[11px] text-blue-600 dark:text-blue-400 underline cursor-pointer"
                            >
                              Auto-balance Equity
                            </button>
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                </>
              )}

              {activeTab === 'cashflow' && (
                <>
                  <ComputedRow
                    label="Net Income (Linked from Income Statement)"
                    values={computed.map((c) => formatMoney(c.netIncome, profile.currency, profile.scale))}
                  />
                  <ComputedRow
                    label="Depreciation & Amortization (Linked)"
                    values={periods.map((p) =>
                      formatMoney(p.incomeStatement.depreciationAmortization, profile.currency, profile.scale)
                    )}
                  />
                  {CASHFLOW_ROWS.slice(0, 2).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      hint={row.hint}
                      periods={periods}
                      getValue={(p) => p.cashFlow[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'cashFlow', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Operating Cash Flow (OCF)"
                    highlight
                    values={computed.map((c) => formatMoney(c.operatingCashFlow, profile.currency, profile.scale))}
                  />
                  {CASHFLOW_ROWS.slice(2, 5).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      hint={row.hint}
                      periods={periods}
                      getValue={(p) => p.cashFlow[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'cashFlow', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Investing Cash Flow"
                    values={computed.map((c) => formatMoney(c.investingCashFlow, profile.currency, profile.scale))}
                  />
                  {CASHFLOW_ROWS.slice(5, 8).map((row) => (
                    <EditableRow
                      key={row.key}
                      label={row.label}
                      hint={row.hint}
                      periods={periods}
                      getValue={(p) => p.cashFlow[row.key]}
                      onChange={(idx, val) =>
                        handleCellChange(idx, 'cashFlow', row.key, val)
                      }
                    />
                  ))}
                  <ComputedRow
                    label="Financing Cash Flow"
                    values={computed.map((c) => formatMoney(c.financingCashFlow, profile.currency, profile.scale))}
                  />
                  <EditableRow
                    label={CASHFLOW_ROWS[8].label}
                    periods={periods}
                    getValue={(p) => p.cashFlow.beginningCash}
                    onChange={(idx, val) =>
                      handleCellChange(idx, 'cashFlow', 'beginningCash', val)
                    }
                  />
                  <ComputedRow
                    label="Free Cash Flow (OCF - CapEx)"
                    values={computed.map((c) => formatMoney(c.freeCashFlow, profile.currency, profile.scale))}
                  />
                  <tr className="bg-blue-50/50 dark:bg-blue-950/30 font-semibold">
                    <td className="py-2.5 px-5 text-slate-900 dark:text-slate-100">
                      Ending Cash Balance
                    </td>
                    {computed.map((c, idx) => {
                      const matchesBS =
                        Math.abs(c.endingCash - periods[idx].balanceSheet.cashAndEquivalents) < 0.1;
                      return (
                        <td key={periods[idx].id} className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          <div>{formatMoney(c.endingCash, profile.currency, profile.scale)}</div>
                          {!matchesBS && (
                            <button
                              type="button"
                              onClick={() => handleSyncCashToBS(idx)}
                              className="text-[11px] font-sans font-normal text-blue-600 dark:text-blue-400 underline cursor-pointer"
                            >
                              Sync to Balance Sheet
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Helpful Ingestion Note */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
        <FileSpreadsheet className="w-4 h-4 shrink-0" />
        <span>
          Supported automated ingestion formats: Excel (.xlsx / .xls), CSV, TSV paste from Google Sheets, or LedgerSight JSON exports.
        </span>
      </div>
    </div>
  );
};

const SectionBanner: React.FC<{ label: string; colSpan: number }> = ({ label, colSpan }) => (
  <tr className="bg-slate-100/70 dark:bg-slate-800/50">
    <td
      colSpan={colSpan}
      className="py-2 px-5 text-[11px] font-semibold tracking-wide text-slate-600 dark:text-slate-300"
    >
      {label}
    </td>
  </tr>
);

const EditableRow: React.FC<{
  label: string;
  hint?: string;
  periods: FinancialPeriod[];
  getValue: (p: FinancialPeriod) => number;
  onChange: (periodIdx: number, raw: string) => void;
}> = ({ label, hint, periods, getValue, onChange }) => (
  <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
    <td className="py-1.5 px-5 text-slate-700 dark:text-slate-200">
      <div>{label}</div>
      {hint && <div className="text-[10.5px] text-slate-400 dark:text-slate-500">{hint}</div>}
    </td>
    {periods.map((p, idx) => (
      <td key={p.id} className="py-1.5 px-3 text-right">
        <input
          type="number"
          step="any"
          value={getValue(p)}
          onChange={(e) => onChange(idx, e.target.value)}
          aria-label={`${label} for ${p.label}`}
          className="w-full max-w-[116px] text-right font-mono tabular-nums text-xs px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
        />
      </td>
    ))}
  </tr>
);

const ComputedRow: React.FC<{
  label: string;
  values: string[];
  highlight?: boolean;
}> = ({ label, values, highlight }) => (
  <tr
    className={
      highlight
        ? 'bg-blue-50/50 dark:bg-blue-950/25 font-semibold'
        : 'bg-slate-50/70 dark:bg-slate-900/60 font-medium'
    }
  >
    <td className="py-2.5 px-5 text-slate-900 dark:text-slate-100">{label}</td>
    {values.map((val, idx) => (
      <td
        key={idx}
        className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100"
      >
        {val}
      </td>
    ))}
  </tr>
);
