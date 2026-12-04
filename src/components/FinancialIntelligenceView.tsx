import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Info,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  CompanyProfile,
  DataReliabilityReport,
  HealthScoreReport,
  RedFlagIndicator,
  RedFlagSeverity,
} from '../types/financial';

interface FinancialIntelligenceViewProps {
  profile: CompanyProfile;
  selectedPeriodLabel: string;
  healthReport: HealthScoreReport;
  redFlags: RedFlagIndicator[];
  reliability: DataReliabilityReport;
  onNavigateStatements: () => void;
}

const SEVERITY_STYLES: Record<
  RedFlagSeverity,
  { border: string; text: string; bg: string; label: string }
> = {
  critical: {
    border: 'border-rose-300 dark:border-rose-800/80',
    bg: 'bg-rose-50/70 dark:bg-rose-950/35',
    text: 'text-rose-700 dark:text-rose-300',
    label: 'Critical',
  },
  high: {
    border: 'border-orange-300 dark:border-orange-800/80',
    bg: 'bg-orange-50/70 dark:bg-orange-950/35',
    text: 'text-orange-700 dark:text-orange-300',
    label: 'High',
  },
  moderate: {
    border: 'border-amber-300 dark:border-amber-800/80',
    bg: 'bg-amber-50/70 dark:bg-amber-950/35',
    text: 'text-amber-700 dark:text-amber-300',
    label: 'Moderate',
  },
  low: {
    border: 'border-sky-300 dark:border-sky-800/80',
    bg: 'bg-sky-50/60 dark:bg-sky-950/30',
    text: 'text-sky-700 dark:text-sky-300',
    label: 'Low',
  },
};

export const FinancialIntelligenceView: React.FC<FinancialIntelligenceViewProps> = ({
  profile,
  selectedPeriodLabel,
  healthReport,
  redFlags,
  reliability,
  onNavigateStatements,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | RedFlagSeverity>('all');
  const [expandedDimId, setExpandedDimId] = useState<string | null>('profitability');

  const filteredFlags = useMemo(() => {
    if (severityFilter === 'all') return redFlags;
    return redFlags.filter((f) => f.severity === severityFilter);
  }, [redFlags, severityFilter]);

  const severityCounts = useMemo(
    () => ({
      critical: redFlags.filter((f) => f.severity === 'critical').length,
      high: redFlags.filter((f) => f.severity === 'high').length,
      moderate: redFlags.filter((f) => f.severity === 'moderate').length,
      low: redFlags.filter((f) => f.severity === 'low').length,
    }),
    [redFlags]
  );

  const scoreTone =
    healthReport.overallScore === null
      ? 'text-slate-500 dark:text-slate-400'
      : healthReport.overallScore >= 80
      ? 'text-emerald-600 dark:text-emerald-400'
      : healthReport.overallScore >= 65
      ? 'text-blue-600 dark:text-blue-400'
      : healthReport.overallScore >= 45
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-6">
      {/* 1. FINANCIAL HEALTH SCORE HEADER & COMPOSITE GAUGE */}
      <section className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.16)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600"
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                Financial Health Assessment
              </span>
              <span>·</span>
              <span>{profile.name}</span>
              <span>·</span>
              <span>{selectedPeriodLabel}</span>
              <span>·</span>
              <span>{healthReport.industryProfileName}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Composite Financial Health Score
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {healthReport.benchmarkSourceNote} Each dimension is scored transparently from disclosed ratios; missing figures are excluded and flagged as Insufficient Data rather than penalized as zero.
            </p>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 italic">
              {healthReport.disclaimer}
            </div>
          </div>

          {/* Score Box */}
          <div className="flex items-center gap-6 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 shrink-0">
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Overall Score
              </div>
              <div className={`text-4xl font-bold font-mono tabular-nums mt-0.5 ${scoreTone}`}>
                {healthReport.overallScore !== null ? healthReport.overallScore : 'N/A'}
                {healthReport.overallScore !== null && (
                  <span className="text-base font-normal text-slate-400 dark:text-slate-500">
                    {' '}
                    / 100
                  </span>
                )}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                {healthReport.ratingLabel}
              </div>
            </div>

            <div className="pl-5 border-l border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Dimensions:</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {healthReport.availableDimensions} / {healthReport.totalDimensions}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Coverage:</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {healthReport.completenessPct}%
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Data Source:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {reliability.isSampleData ? 'Sample Preset' : 'Verified / Input'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Historical Score Trajectory */}
        {healthReport.historicalScores.length > 1 && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Historical Health Score Movement Across Recorded Periods</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {healthReport.historicalScores.map((hs) => (
                <div
                  key={hs.periodLabel}
                  className={`p-2.5 rounded-lg border text-xs ${
                    hs.periodLabel === selectedPeriodLabel
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50'
                  }`}
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {hs.periodLabel}
                  </div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                    {hs.score !== null ? `${hs.score}/100` : 'Insufficient'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5 Weighted Dimension Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {healthReport.dimensions.map((dim) => {
            const isExpanded = expandedDimId === dim.id;
            const barColor =
              dim.score === null
                ? 'bg-slate-300 dark:bg-slate-700'
                : dim.score >= 78
                ? 'bg-emerald-500'
                : dim.score >= 58
                ? 'bg-blue-500'
                : dim.score >= 42
                ? 'bg-amber-500'
                : 'bg-rose-500';
            return (
              <button
                key={dim.id}
                type="button"
                onClick={() => setExpandedDimId(isExpanded ? null : dim.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  isExpanded
                    ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30 ring-1 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Weight {dim.weight}%</span>
                  <span className="font-mono">
                    {dim.availableMetrics}/{dim.totalMetrics} metrics
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {dim.name}
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5">
                  {dim.score !== null ? dim.score : 'N/A'}
                  {dim.score !== null && (
                    <span className="text-xs font-normal text-slate-400"> / 100</span>
                  )}
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${dim.score ?? 0}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Dimension Breakdown */}
        {expandedDimId && (() => {
          const dim = healthReport.dimensions.find((d) => d.id === expandedDimId);
          if (!dim) return null;
          return (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {dim.name} — Weighting ({dim.weight}%) & Component Methodology
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {dim.methodology}
                  </p>
                </div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {dim.observation}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 text-left font-medium">Contributing Ratio</th>
                      <th className="py-2 px-3 text-left font-medium">Formula</th>
                      <th className="py-2 px-3 text-right font-medium">Measured Value</th>
                      <th className="py-2 px-3 text-right font-medium">Sector Benchmark</th>
                      <th className="py-2 px-3 text-right font-medium">Component Score</th>
                      <th className="py-2 pl-3 text-right font-medium">Assessment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                    {dim.components.map((c) => (
                      <tr key={c.metricId}>
                        <td className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100">
                          {c.label}
                        </td>
                        <td className="py-2 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {c.formula}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {c.formattedValue}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {c.benchmarkRange}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {c.score !== null ? `${c.score} / 100` : 'Excluded'}
                        </td>
                        <td className="py-2 pl-3 text-right capitalize font-semibold">
                          <span
                            className={
                              c.status === 'strong'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : c.status === 'adequate'
                                ? 'text-blue-600 dark:text-blue-400'
                                : c.status === 'weak'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-400'
                            }
                          >
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* Strengths, Weaknesses & Actionable Observations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Identified Financial Strengths</span>
            </div>
            {healthReport.strengths.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {healthReport.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No ratios currently exceed strong sector thresholds.
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              <span>Identified Weaknesses & Pressures</span>
            </div>
            {healthReport.weaknesses.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {healthReport.weaknesses.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No measured ratios currently fall below sector adequacy floors.
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <Activity className="w-4 h-4" />
              <span>Actionable Analytical Observations</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
              {healthReport.actionableObservations.map((obs, i) => (
                <li key={i}>{obs}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. AUTOMATED FINANCIAL RED FLAG DETECTION */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Automated Financial Red Flag & Audit Risk Detection
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
              Screens 12 quantitative risk vectors across revenue/cash divergence, margin compression, DSO/DIO working capital build-up, liquidity, leverage, and unusual line-item variances. Warning indicators guide review and do not automatically indicate fraud or misstatement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${redFlags.length})` },
                { id: 'critical', label: `Critical (${severityCounts.critical})` },
                { id: 'high', label: `High (${severityCounts.high})` },
                { id: 'moderate', label: `Moderate (${severityCounts.moderate})` },
                { id: 'low', label: `Low (${severityCounts.low})` },
              ] as { id: 'all' | RedFlagSeverity; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSeverityFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  severityFilter === tab.id
                    ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredFlags.length === 0 ? (
          <div className="p-6 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center gap-3 text-xs text-emerald-800 dark:text-emerald-200">
            <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              {redFlags.length === 0
                ? `No quantitative red flags triggered for ${selectedPeriodLabel} under Corp Sight's 12 risk thresholds.`
                : 'No red flags match the selected severity filter.'}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredFlags.map((flag) => {
              const st = SEVERITY_STYLES[flag.severity];
              return (
                <article
                  key={flag.id}
                  className={`p-4 rounded-xl border space-y-3 ${st.border} ${st.bg}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {flag.title}
                    </h4>
                    <span className={`text-xs font-bold uppercase tracking-wide shrink-0 ${st.text}`}>
                      {st.label} Risk
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 text-xs space-y-1">
                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {flag.relevantFigures}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {flag.historicalComparison}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <p>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Explanation:{' '}
                      </span>
                      {flag.explanation}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Potential Implications:{' '}
                      </span>
                      {flag.implications}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold">Rule Basis:</span> {flag.thresholdMethodology}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Suggested Audit & Investigation Procedures</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {flag.auditProcedures.map((proc, i) => (
                        <li key={i}>{proc}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. DATA TRANSPARENCY, PROVENANCE & VALIDATION AUDIT */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Financial Data Provenance & Reliability Validation
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
              Integrity Checks: {reliability.checksPassed}/{reliability.totalChecks} Passed
            </span>
            <button
              type="button"
              onClick={onNavigateStatements}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Upload / Edit Statements & Provenance
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Source Classification</div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 capitalize">
              {profile.provenance?.sourceType?.replace(/_/g, ' ') || 'Sample Preset'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Audit Status</div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 capitalize">
              {profile.provenance?.auditStatus?.replace(/_/g, ' ') || 'Unaudited'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Source Reference</div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
              {profile.provenance?.sourceDocument || 'Corp Sight Reference Preset'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Currency & Unit</div>
            <div className="font-semibold font-mono text-slate-900 dark:text-slate-100 mt-0.5">
              {profile.currency} ({profile.scale}) · {profile.provenance?.updatedAt?.slice(0, 10) || 'Today'}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {reliability.issues.map((issue) => (
            <div
              key={issue.id}
              className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs ${
                issue.severity === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
                  : issue.severity === 'warning'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200'
                  : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-200'
              }`}
            >
              {issue.severity === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : issue.severity === 'warning' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-semibold">{issue.title}</div>
                <div className="mt-0.5 opacity-90">{issue.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
