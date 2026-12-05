import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart2,
  Building2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CompanyProfile,
  CurrencyCode,
  FinancialPeriod,
  PeerCompanyEntry,
  ScaleUnit,
} from '../types/financial';
import { COMPANY_PRESETS } from '../data/presets';
import { computeStatements, formatMoney } from '../utils/financialEngine';
import {
  ComputedPeerMetrics,
  buildTargetPeerEntry,
  computePeerComparisonMetrics,
} from '../utils/financialIntelligence';
import { parseStatementFile } from '../utils/statementParser';
import { CurrencySelectOptions } from './CurrencySelectOptions';

interface PeerBenchmarkingViewProps {
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  selectedIndex: number;
  peers: PeerCompanyEntry[];
  onUpdatePeers: (next: PeerCompanyEntry[]) => void;
}

type PeerMetricKey =
  | 'revenueGrowthPct'
  | 'grossMarginPct'
  | 'ebitdaMarginPct'
  | 'operatingMarginPct'
  | 'netMarginPct'
  | 'currentRatio'
  | 'quickRatio'
  | 'debtToEquity'
  | 'roaPct'
  | 'roePct'
  | 'assetTurnover'
  | 'standardizedOcf'
  | 'standardizedFcf';

const METRIC_META: {
  key: PeerMetricKey;
  label: string;
  unit: '%' | 'x' | 'money';
  higherBetter: boolean;
}[] = [
  { key: 'revenueGrowthPct', label: 'Revenue Growth', unit: '%', higherBetter: true },
  { key: 'grossMarginPct', label: 'Gross Profit Margin', unit: '%', higherBetter: true },
  { key: 'ebitdaMarginPct', label: 'EBITDA Margin', unit: '%', higherBetter: true },
  { key: 'operatingMarginPct', label: 'Operating Margin', unit: '%', higherBetter: true },
  { key: 'netMarginPct', label: 'Net Profit Margin', unit: '%', higherBetter: true },
  { key: 'currentRatio', label: 'Current Ratio', unit: 'x', higherBetter: true },
  { key: 'quickRatio', label: 'Quick Ratio', unit: 'x', higherBetter: true },
  { key: 'debtToEquity', label: 'Debt-to-Equity', unit: 'x', higherBetter: false },
  { key: 'roaPct', label: 'Return on Assets (ROA)', unit: '%', higherBetter: true },
  { key: 'roePct', label: 'Return on Equity (ROE)', unit: '%', higherBetter: true },
  { key: 'assetTurnover', label: 'Asset Turnover', unit: 'x', higherBetter: true },
  { key: 'standardizedOcf', label: 'Operating Cash Flow', unit: 'money', higherBetter: true },
  { key: 'standardizedFcf', label: 'Free Cash Flow (FCF)', unit: 'money', higherBetter: true },
];

export const PeerBenchmarkingView: React.FC<PeerBenchmarkingViewProps> = ({
  profile,
  periods,
  selectedIndex,
  peers,
  onUpdatePeers,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [chartMetric, setChartMetric] = useState<PeerMetricKey>('netMarginPct');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const peerFileRef = useRef<HTMLInputElement>(null);

  // Manual peer form state
  const [formName, setFormName] = useState('');
  const [formIndustry, setFormIndustry] = useState(profile.industry);
  const [formSource, setFormSource] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formPeriod, setFormPeriod] = useState(periods[selectedIndex]?.label ?? 'Q4 2025');
  const [formCurrency, setFormCurrency] = useState<CurrencyCode>(profile.currency);
  const [formScale, setFormScale] = useState<ScaleUnit>(profile.scale);
  const [formFx, setFormFx] = useState('1');
  const [formRev, setFormRev] = useState('');
  const [formPrevRev, setFormPrevRev] = useState('');
  const [formGp, setFormGp] = useState('');
  const [formEbitda, setFormEbitda] = useState('');
  const [formEbit, setFormEbit] = useState('');
  const [formNetInc, setFormNetInc] = useState('');
  const [formCa, setFormCa] = useState('');
  const [formInv, setFormInv] = useState('');
  const [formCl, setFormCl] = useState('');
  const [formAssets, setFormAssets] = useState('');
  const [formDebt, setFormDebt] = useState('');
  const [formEquity, setFormEquity] = useState('');
  const [formOcf, setFormOcf] = useState('');
  const [formCapex, setFormCapex] = useState('');

  const targetEntry = useMemo(
    () => buildTargetPeerEntry(profile, periods, selectedIndex),
    [profile, periods, selectedIndex]
  );

  const comparisonRows: ComputedPeerMetrics[] = useMemo(() => {
    const targetRow = computePeerComparisonMetrics(
      targetEntry,
      profile.currency,
      profile.scale,
      true
    );
    const peerRows = peers.map((p) =>
      computePeerComparisonMetrics(p, profile.currency, profile.scale, false)
    );
    return [targetRow, ...peerRows];
  }, [targetEntry, peers, profile.currency, profile.scale]);

  const handleAddPresetPeers = () => {
    const otherPresets = COMPANY_PRESETS.filter(
      (pr) =>
        pr.id !== 'blank-company' &&
        pr.profile.name !== profile.name &&
        !peers.some((existing) => existing.name === pr.profile.name)
    );

    const newEntries: PeerCompanyEntry[] = otherPresets.map((pr, prIdx) => {
      const idx = pr.periods.length - 1;
      const p = pr.periods[idx];
      const prev = idx > 0 ? pr.periods[idx - 1] : null;
      const c = computeStatements(p);
      const prevC = prev ? computeStatements(prev) : null;
      // Disclosed default FX hint only for BDT<->USD illustrative presets; user can edit FX anytime
      const fxGuess =
        pr.profile.currency === profile.currency
          ? 1
          : pr.profile.currency === 'BDT' && profile.currency === 'USD'
          ? 0.0083
          : pr.profile.currency === 'USD' && profile.currency === 'BDT'
          ? 120
          : 1;

      return {
        id: `preset-${pr.id}-${Date.now()}-${prIdx}`,
        name: pr.profile.name,
        industry: pr.profile.industry,
        sourceLabel: 'Corp Sight Illustrative Preset (Reference Only)',
        reportingDate: pr.profile.provenance?.updatedAt || '2026-01-15',
        periodLabel: p.label,
        currency: pr.profile.currency,
        scale: pr.profile.scale,
        fxRateToTarget: fxGuess,
        isReferencePreset: true,
        revenue: c.revenue,
        prevRevenue: prevC ? prevC.revenue : null,
        grossProfit: c.grossProfit,
        ebitda: c.ebitda,
        ebit: c.ebit,
        netIncome: c.netIncome,
        currentAssets: c.totalCurrentAssets,
        inventory: p.balanceSheet.inventory,
        currentLiabilities: c.totalCurrentLiabilities,
        totalAssets: c.totalAssets,
        totalDebt: c.totalDebt,
        totalEquity: c.totalEquity,
        operatingCashFlow: c.operatingCashFlow,
        capex: p.cashFlow.capex,
      };
    });

    if (newEntries.length > 0) {
      onUpdatePeers([...peers, ...newEntries]);
    }
  };

  const handlePeerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const res = await parseStatementFile(file);
      if (res.periods.length === 0 || res.matchedFieldsCount === 0) {
        setUploadError(
          res.warnings[0] ||
            'Could not parse peer statements. Ensure the file uses standard line items (Revenue, COGS, Assets, Debt, OCF).'
        );
        return;
      }
      const lastIdx = res.periods.length - 1;
      const p = res.periods[lastIdx];
      const prev = lastIdx > 0 ? res.periods[lastIdx - 1] : null;
      const c = computeStatements(p);
      const prevC = prev ? computeStatements(prev) : null;
      const peerName =
        res.profilePatch?.name || file.name.replace(/\.(xlsx|xls|csv|tsv|json)$/i, '');

      const entry: PeerCompanyEntry = {
        id: `upload-${Date.now()}`,
        name: peerName,
        industry: res.profilePatch?.industry || profile.industry,
        sourceLabel: `Uploaded File: ${file.name}`,
        reportingDate: new Date().toISOString().slice(0, 10),
        periodLabel: p.label,
        currency: res.profilePatch?.currency || profile.currency,
        scale: res.profilePatch?.scale || profile.scale,
        fxRateToTarget: 1,
        revenue: c.revenue,
        prevRevenue: prevC ? prevC.revenue : null,
        grossProfit: c.grossProfit,
        ebitda: c.ebitda,
        ebit: c.ebit,
        netIncome: c.netIncome,
        currentAssets: c.totalCurrentAssets,
        inventory: p.balanceSheet.inventory,
        currentLiabilities: c.totalCurrentLiabilities,
        totalAssets: c.totalAssets,
        totalDebt: c.totalDebt,
        totalEquity: c.totalEquity,
        operatingCashFlow: c.operatingCashFlow,
        capex: p.cashFlow.capex,
      };
      onUpdatePeers([...peers, entry]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Peer import failed.');
    } finally {
      if (peerFileRef.current) peerFileRef.current.value = '';
    }
  };

  const handleAddManualPeer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const n = (s: string) => Number(s) || 0;
    const entry: PeerCompanyEntry = {
      id: `manual-${Date.now()}`,
      name: formName.trim(),
      industry: formIndustry.trim() || profile.industry,
      sourceLabel: formSource.trim() || 'User-Supplied Peer Filing',
      reportingDate: formDate,
      periodLabel: formPeriod.trim() || 'Latest Period',
      currency: formCurrency,
      scale: formScale,
      fxRateToTarget: Number(formFx) || 1,
      revenue: n(formRev),
      prevRevenue: formPrevRev ? n(formPrevRev) : null,
      grossProfit: n(formGp),
      ebitda: n(formEbitda),
      ebit: n(formEbit),
      netIncome: n(formNetInc),
      currentAssets: n(formCa),
      inventory: n(formInv),
      currentLiabilities: n(formCl),
      totalAssets: n(formAssets),
      totalDebt: n(formDebt),
      totalEquity: n(formEquity),
      operatingCashFlow: n(formOcf),
      capex: Math.abs(n(formCapex)),
    };
    onUpdatePeers([...peers, entry]);
    setShowAddForm(false);
    setFormName('');
  };

  const handleUpdatePeerFx = (id: string, fx: number) => {
    onUpdatePeers(
      peers.map((p) => (p.id === id ? { ...p, fxRateToTarget: fx > 0 ? fx : 1 } : p))
    );
  };

  const formatMetric = (val: number | null, unit: '%' | 'x' | 'money') => {
    if (val === null || !Number.isFinite(val)) return 'N/A';
    if (unit === '%') return `${val.toFixed(1)}%`;
    if (unit === 'x') return `${val.toFixed(2)}x`;
    return formatMoney(val, profile.currency, profile.scale);
  };

  // Competitive Strengths & Weaknesses vs Peer Median
  const competitiveInsights = useMemo(() => {
    if (peers.length === 0) return { strengths: [], weaknesses: [] };
    const target = comparisonRows[0];
    const peerOnly = comparisonRows.slice(1);
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    for (const m of METRIC_META) {
      const targetVal = target[m.key];
      const peerVals = peerOnly
        .map((p) => p[m.key])
        .filter((v): v is number => v !== null && Number.isFinite(v))
        .sort((a, b) => a - b);

      if (targetVal === null || peerVals.length === 0) continue;
      const mid = Math.floor(peerVals.length / 2);
      const median =
        peerVals.length % 2 === 0
          ? (peerVals[mid - 1] + peerVals[mid]) / 2
          : peerVals[mid];

      const outperforms = m.higherBetter ? targetVal > median : targetVal < median;
      const fmtT = formatMetric(targetVal, m.unit);
      const fmtM = formatMetric(median, m.unit);
      if (outperforms) {
        strengths.push(`${m.label}: ${profile.name} (${fmtT}) leads peer median (${fmtM}).`);
      } else if (targetVal !== median) {
        weaknesses.push(`${m.label}: ${profile.name} (${fmtT}) trails peer median (${fmtM}).`);
      }
    }
    return {
      strengths: strengths.slice(0, 5),
      weaknesses: weaknesses.slice(0, 5),
    };
  }, [comparisonRows, peers.length, profile.name]);

  const activeChartMeta = METRIC_META.find((m) => m.key === chartMetric) ?? METRIC_META[0];
  const chartValues = comparisonRows.map((r, idx) => ({
    keyId: `${r.id}-${idx}`,
    name: r.name,
    isTarget: r.isTarget,
    val: r[chartMetric],
  }));
  const maxAbsChart = Math.max(
    1,
    ...chartValues.map((v) => Math.abs(v.val ?? 0))
  );

  return (
    <div className="space-y-6">
      {/* Header & Peer Ingestion Controls */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <Building2 className="w-4 h-4" />
              <span>Peer & Industry Benchmarking</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
              Comparative Benchmark Matrix (Standardized to {profile.currency}, {profile.scale})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-3xl">
              Compare {profile.name} against peer companies across 13 core financial indicators. Corp Sight never fabricates peer data—upload peer Excel/CSV statements, enter verified peer filings, or load illustrative reference datasets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={peerFileRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv,.json"
              onChange={handlePeerFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => peerFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Peer Excel / CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Peer Manually</span>
            </button>
            <button
              type="button"
              onClick={handleAddPresetPeers}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Load Reference Peers</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleAddManualPeer}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-4"
          >
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Add Peer Company Filing (Enter values in peer&apos;s native currency & scale)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <input required placeholder="Peer Company Name *" value={formName} onChange={(e) => setFormName(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input placeholder="Source (e.g. FY25 10-K)" value={formSource} onChange={(e) => setFormSource(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input placeholder="Period (e.g. Q4 2025)" value={formPeriod} onChange={(e) => setFormPeriod(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />

              <select value={formCurrency} onChange={(e) => setFormCurrency(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <CurrencySelectOptions />
              </select>
              <select value={formScale} onChange={(e) => setFormScale(e.target.value as ScaleUnit)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <option value="actual">Actual</option>
                <option value="thousands">Thousands</option>
                <option value="millions">Millions</option>
              </select>
              <input type="number" step="any" placeholder={`FX to ${profile.currency} (1)`} value={formFx} onChange={(e) => setFormFx(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input placeholder="Industry" value={formIndustry} onChange={(e) => setFormIndustry(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />

              <input type="number" step="any" required placeholder="Revenue *" value={formRev} onChange={(e) => setFormRev(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Prior Period Revenue" value={formPrevRev} onChange={(e) => setFormPrevRev(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Gross Profit" value={formGp} onChange={(e) => setFormGp(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="EBITDA" value={formEbitda} onChange={(e) => setFormEbitda(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Operating Income (EBIT)" value={formEbit} onChange={(e) => setFormEbit(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Net Income" value={formNetInc} onChange={(e) => setFormNetInc(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Current Assets" value={formCa} onChange={(e) => setFormCa(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Inventory" value={formInv} onChange={(e) => setFormInv(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Current Liabilities" value={formCl} onChange={(e) => setFormCl(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Total Assets" value={formAssets} onChange={(e) => setFormAssets(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Total Debt" value={formDebt} onChange={(e) => setFormDebt(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Total Equity" value={formEquity} onChange={(e) => setFormEquity(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="Operating Cash Flow" value={formOcf} onChange={(e) => setFormOcf(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" step="any" placeholder="CapEx (outflow)" value={formCapex} onChange={(e) => setFormCapex(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddForm(false)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Save Peer Company
              </button>
            </div>
          </form>
        )}
      </section>

      {peers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            No Peer Companies Loaded Yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            Peer benchmarking cannot be completed without competitor statement data. Corp Sight never generates fictional competitor numbers—upload a peer&apos;s Excel/CSV financial statement, enter a peer filing manually, or load illustrative reference peers above.
          </p>
        </div>
      ) : (
        <>
          {/* Source, Period & FX Standardization Registry */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Selected Companies — Sources, Reporting Periods & Currency Standardization
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 text-left font-medium">Company</th>
                    <th className="py-2 px-3 text-left font-medium">Data Source</th>
                    <th className="py-2 px-3 text-left font-medium">Period / Date</th>
                    <th className="py-2 px-3 text-left font-medium">Native Unit</th>
                    <th className="py-2 px-3 text-right font-medium">FX to {profile.currency}</th>
                    <th className="py-2 pl-2 text-right font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  <tr className="bg-blue-50/50 dark:bg-blue-950/20 font-medium">
                    <td className="py-2 pr-3 text-blue-700 dark:text-blue-300">{targetEntry.name} (Target)</td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{targetEntry.sourceLabel}</td>
                    <td className="py-2 px-3 font-mono">{targetEntry.periodLabel} · {targetEntry.reportingDate}</td>
                    <td className="py-2 px-3 font-mono">{targetEntry.currency} ({targetEntry.scale})</td>
                    <td className="py-2 px-3 text-right font-mono">1.0000</td>
                    <td />
                  </tr>
                  {peers.map((peer, pIdx) => (
                    <tr key={`${peer.id}-${pIdx}`}>
                      <td className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100">{peer.name}</td>
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{peer.sourceLabel}</td>
                      <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-400">{peer.periodLabel} · {peer.reportingDate}</td>
                      <td className="py-2 px-3 font-mono">{peer.currency} ({peer.scale})</td>
                      <td className="py-2 px-3 text-right">
                        {peer.currency === profile.currency ? (
                          <span className="font-mono text-slate-500">1.0000</span>
                        ) : (
                          <input
                            type="number"
                            step="any"
                            value={peer.fxRateToTarget}
                            onChange={(e) => handleUpdatePeerFx(peer.id, Number(e.target.value))}
                            className="w-20 text-right font-mono px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        )}
                      </td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => onUpdatePeers(peers.filter((x) => x.id !== peer.id))}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove peer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Interactive Comparative Bar Chart + Strengths/Weaknesses */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Visual Peer Comparison — {activeChartMeta.label}
                </h3>
                <select
                  value={chartMetric}
                  onChange={(e) => setChartMetric(e.target.value as PeerMetricKey)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                >
                  {METRIC_META.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 pt-1">
                {chartValues.map((row) => {
                  const pctW =
                    row.val === null ? 0 : Math.min(100, Math.max(4, (Math.abs(row.val) / maxAbsChart) * 100));
                  return (
                    <div key={row.keyId} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span
                          className={
                            row.isTarget
                              ? 'font-semibold text-blue-700 dark:text-blue-300'
                              : 'font-medium text-slate-700 dark:text-slate-300'
                          }
                        >
                          {row.name} {row.isTarget ? '(Target)' : ''}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {formatMetric(row.val, activeChartMeta.unit)}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-md ${
                            row.isTarget
                              ? 'bg-blue-600 dark:bg-blue-500'
                              : 'bg-slate-400 dark:bg-slate-500'
                          }`}
                          style={{ width: `${pctW}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Relative Competitive Position vs. Peer Median
              </h3>
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/60 space-y-1">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Competitive Strengths
                  </div>
                  {competitiveInsights.strengths.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {competitiveInsights.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500">No outperforming metrics identified yet.</p>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 space-y-1">
                  <div className="font-semibold text-amber-700 dark:text-amber-300">
                    Competitive Gaps / Watch Areas
                  </div>
                  {competitiveInsights.weaknesses.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {competitiveInsights.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500">Target leads or matches peers on measured indicators.</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Full 13-Metric Benchmark Comparison Table */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Full 13-Metric Peer Comparison Table
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4 text-left font-medium">Benchmark Metric</th>
                    {comparisonRows.map((c, cIdx) => (
                      <th
                        key={`${c.id}-${cIdx}`}
                        className={`py-2 px-3 text-right font-medium whitespace-nowrap ${
                          c.isTarget ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''
                        }`}
                      >
                        {c.name} {c.isTarget ? '(Target)' : ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
                  {METRIC_META.map((m) => (
                    <tr key={m.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-4 font-sans font-medium text-slate-800 dark:text-slate-200">
                        {m.label}
                      </td>
                      {comparisonRows.map((c, cIdx) => (
                        <td
                          key={`${c.id}-${cIdx}`}
                          className={`py-2.5 px-3 text-right ${
                            c.isTarget
                              ? 'font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/30 dark:bg-blue-950/20'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {formatMetric(c[m.key], m.unit)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
