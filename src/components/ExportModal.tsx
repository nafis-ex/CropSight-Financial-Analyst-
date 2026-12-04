import React, { useState } from 'react';
import {
  Check,
  FileJson,
  FileSpreadsheet,
  FileText,
  Loader2,
  Table,
  X,
} from 'lucide-react';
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
  exportStatementsCSV,
  exportToExcelWorkbook,
  exportToFormattedPDF,
  exportWorkspaceJSON,
} from '../utils/exportReport';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  selectedPeriodIndex: number;
  ratios: RatioMetric[];
  widgets: WidgetConfig[];
  healthReport?: HealthScoreReport;
  redFlags?: RedFlagIndicator[];
  reliability?: DataReliabilityReport;
  peers?: PeerCompanyEntry[];
  activeViewIsDashboard: boolean;
  onSwitchToDashboard: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  profile,
  periods,
  selectedPeriodIndex,
  ratios,
  widgets,
  healthReport,
  redFlags,
  reliability,
  peers,
  activeViewIsDashboard,
  onSwitchToDashboard,
}) => {
  const [busyFormat, setBusyFormat] = useState<string | null>(null);
  const [doneFormat, setDoneFormat] = useState<string | null>(null);

  if (!open) return null;

  const activePeriod = periods[selectedPeriodIndex] ?? periods[0];
  const intel = { healthReport, redFlags, reliability, peers };

  const handleExportPDF = async () => {
    setBusyFormat('pdf');
    try {
      await exportToFormattedPDF(profile, periods, selectedPeriodIndex, ratios, intel);
      setDoneFormat('pdf');
      setTimeout(() => setDoneFormat(null), 2500);
    } finally {
      setBusyFormat(null);
    }
  };

  const handleExportExcel = () => {
    setBusyFormat('xlsx');
    try {
      exportToExcelWorkbook(profile, periods, selectedPeriodIndex, intel);
      setDoneFormat('xlsx');
      setTimeout(() => setDoneFormat(null), 2500);
    } finally {
      setBusyFormat(null);
    }
  };

  const handleExportCSV = () => {
    exportStatementsCSV(profile, periods);
    setDoneFormat('csv');
    setTimeout(() => setDoneFormat(null), 2500);
  };

  const handleExportJSON = () => {
    exportWorkspaceJSON(profile, periods, widgets);
    setDoneFormat('json');
    setTimeout(() => setDoneFormat(null), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2
              id="export-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Export Financial Report & Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {profile.name} · Period: {activePeriod?.label}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {!activeViewIsDashboard && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3">
              <span>
                Switch to Dashboard Overview before exporting PDF to embed all active chart graphics.
              </span>
              <button
                type="button"
                onClick={() => {
                  onSwitchToDashboard();
                }}
                className="px-2.5 py-1 rounded-md bg-amber-600 text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Go to Overview
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={busyFormat !== null}
            onClick={handleExportPDF}
            className="w-full flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/70 dark:bg-slate-950/60 transition-colors text-left cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Formatted Executive PDF Report (.pdf)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Includes active chart snapshots, KPIs, ratios, Health Score, Red Flags{peers && peers.length > 0 ? ', Peer Comparison' : ''}, and Provenance disclosures.
                </div>
              </div>
            </div>
            <div className="shrink-0">
              {busyFormat === 'pdf' ? (
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              ) : doneFormat === 'pdf' ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  Download
                </span>
              )}
            </div>
          </button>

          <button
            type="button"
            disabled={busyFormat !== null}
            onClick={handleExportExcel}
            className="w-full flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-950/60 transition-colors text-left cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Multi-Sheet Excel Workbook (.xlsx)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Structured worksheets: Summary, IS, BS, CF, Ratios, Chart Trends, Health Score, Red Flags{peers && peers.length > 0 ? ', Peers' : ''}.
                </div>
              </div>
            </div>
            <div className="shrink-0">
              {doneFormat === 'xlsx' ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Download
                </span>
              )}
            </div>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Table className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    Statements CSV
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Raw tabular export
                  </div>
                </div>
              </div>
              {doneFormat === 'csv' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <FileJson className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    Workspace JSON
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Backup & re-import
                  </div>
                </div>
              </div>
              {doneFormat === 'json' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
