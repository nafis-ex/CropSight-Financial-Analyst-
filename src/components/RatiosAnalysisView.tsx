import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Search,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { HealthStatus, RatioCategory, RatioMetric } from '../types/financial';
import { RatioSparkline } from './RatioSparkline';

interface RatiosAnalysisViewProps {
  ratios: RatioMetric[];
  selectedPeriodLabel: string;
}

const CATEGORY_TABS: { id: 'all' | RatioCategory; label: string }[] = [
  { id: 'all', label: 'All Ratios' },
  { id: 'liquidity', label: 'Liquidity' },
  { id: 'profitability', label: 'Profitability' },
  { id: 'leverage', label: 'Leverage & Solvency' },
  { id: 'efficiency', label: 'Efficiency & Cash Flow' },
];

const CATEGORY_GLOSS_THEME: Record<
  RatioCategory,
  {
    surface: string;
    topRim: string;
    glow: string;
    kicker: string;
    divider: string;
    sparkHex: string;
  }
> = {
  liquidity: {
    surface:
      'bg-gradient-to-br from-sky-50/95 via-white/90 to-blue-100/75 dark:from-sky-950/65 dark:via-slate-900/90 dark:to-blue-950/55 border-sky-200/90 dark:border-sky-700/50 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.32)] hover:shadow-[0_14px_32px_-12px_rgba(14,165,233,0.45)]',
    topRim: 'from-sky-400 via-blue-500 to-cyan-400',
    glow: 'bg-sky-400/20 dark:bg-sky-400/15',
    kicker: 'text-sky-700 dark:text-sky-300',
    divider: 'border-sky-200/60 dark:border-sky-800/40',
    sparkHex: '#0284c7',
  },
  profitability: {
    surface:
      'bg-gradient-to-br from-emerald-50/95 via-white/90 to-teal-100/75 dark:from-emerald-950/65 dark:via-slate-900/90 dark:to-teal-950/55 border-emerald-200/90 dark:border-emerald-700/50 shadow-[0_8px_24px_-12px_rgba(16,185,129,0.32)] hover:shadow-[0_14px_32px_-12px_rgba(16,185,129,0.45)]',
    topRim: 'from-emerald-400 via-teal-500 to-cyan-500',
    glow: 'bg-emerald-400/20 dark:bg-emerald-400/15',
    kicker: 'text-emerald-700 dark:text-emerald-300',
    divider: 'border-emerald-200/60 dark:border-emerald-800/40',
    sparkHex: '#059669',
  },
  leverage: {
    surface:
      'bg-gradient-to-br from-amber-50/95 via-white/90 to-orange-100/75 dark:from-amber-950/55 dark:via-slate-900/90 dark:to-orange-950/50 border-amber-200/90 dark:border-amber-700/50 shadow-[0_8px_24px_-12px_rgba(245,158,11,0.30)] hover:shadow-[0_14px_32px_-12px_rgba(245,158,11,0.42)]',
    topRim: 'from-amber-400 via-orange-500 to-rose-400',
    glow: 'bg-amber-400/20 dark:bg-amber-400/15',
    kicker: 'text-amber-700 dark:text-amber-300',
    divider: 'border-amber-200/60 dark:border-amber-800/40',
    sparkHex: '#d97706',
  },
  efficiency: {
    surface:
      'bg-gradient-to-br from-indigo-50/95 via-white/90 to-violet-100/75 dark:from-indigo-950/65 dark:via-slate-900/90 dark:to-violet-950/55 border-indigo-200/90 dark:border-indigo-700/50 shadow-[0_8px_24px_-12px_rgba(99,102,241,0.32)] hover:shadow-[0_14px_32px_-12px_rgba(99,102,241,0.45)]',
    topRim: 'from-blue-500 via-indigo-500 to-violet-500',
    glow: 'bg-indigo-400/20 dark:bg-indigo-400/15',
    kicker: 'text-indigo-700 dark:text-indigo-300',
    divider: 'border-indigo-200/60 dark:border-indigo-800/40',
    sparkHex: '#4f46e5',
  },
};

export const StatusBadge: React.FC<{ status: HealthStatus }> = ({ status }) => {
  if (status === 'healthy') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Healthy</span>
      </span>
    );
  }
  if (status === 'watch') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>Watch</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
      <span>Critical</span>
    </span>
  );
};

export const RatiosAnalysisView: React.FC<RatiosAnalysisViewProps> = ({
  ratios,
  selectedPeriodLabel,
}) => {
  const [category, setCategory] = useState<'all' | RatioCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return ratios.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.formula.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [ratios, category, query]);

  const counts = useMemo(() => {
    return {
      healthy: ratios.filter((r) => r.status === 'healthy').length,
      watch: ratios.filter((r) => r.status === 'watch').length,
      critical: ratios.filter((r) => r.status === 'critical').length,
    };
  }, [ratios]);

  return (
    <div className="space-y-6">
      {/* Glossy Health Distribution Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-slate-50 via-white to-blue-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40 border border-slate-200/90 dark:border-slate-700/70 rounded-xl p-4 shadow-xs">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/25" />
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Period</div>
          <div className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
            {selectedPeriodLabel}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {ratios.length} core ratios computed
          </div>
        </div>

        <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/80 dark:from-emerald-950/55 dark:via-slate-900 dark:to-teal-950/40 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-4 shadow-xs">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-emerald-300/30" />
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Healthy Ratios</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
            {counts.healthy}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Meeting institutional benchmarks
          </div>
        </div>

        <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-amber-50/90 via-white to-orange-50/80 dark:from-amber-950/50 dark:via-slate-900 dark:to-orange-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-xl p-4 shadow-xs">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-amber-300/30" />
          <div className="text-xs font-medium text-amber-700 dark:text-amber-300">Watchlist</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1">
            {counts.watch}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Near threshold boundary
          </div>
        </div>

        <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-rose-50/90 via-white to-pink-50/80 dark:from-rose-950/50 dark:via-slate-900 dark:to-pink-950/40 border border-rose-200/80 dark:border-rose-800/60 rounded-xl p-4 shadow-xs">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-rose-300/30" />
          <div className="text-xs font-medium text-rose-700 dark:text-rose-300">Critical Attention</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-1">
            {counts.critical}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Below target resilience
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-sky-50/90 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700/70">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                category === tab.id
                  ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25 ring-1 ring-inset ring-white/20'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/80 hover:text-blue-700 dark:hover:bg-slate-900/60 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter ratio or formula..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Glossy Colorful Ratio Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No financial ratios match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((ratio) => {
            const theme = CATEGORY_GLOSS_THEME[ratio.category];
            const deltaText =
              ratio.deltaFromPrev !== null
                ? `${ratio.deltaFromPrev >= 0 ? '+' : ''}${ratio.deltaFromPrev.toFixed(ratio.unit === '%' ? 1 : 2)}${ratio.unit}`
                : 'Baseline period';

            const sparkColor =
              ratio.status === 'critical'
                ? '#e11d48'
                : ratio.status === 'watch'
                ? '#d97706'
                : theme.sparkHex;

            return (
              <div
                key={ratio.id}
                className={`group relative overflow-hidden backdrop-blur-md border rounded-2xl p-5 flex flex-col justify-between gap-4 ring-1 ring-inset ring-white/80 dark:ring-white/10 transition-all duration-200 hover:-translate-y-0.5 ${theme.surface}`}
              >
                {/* Top colorful specular rim */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.topRim} opacity-90`}
                />

                {/* Glossy glass reflection overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-white/15 to-transparent dark:from-white/[0.08] dark:via-white/[0.02] dark:to-transparent"
                />

                {/* Soft ambient color glow */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl transition-transform duration-300 group-hover:scale-110 ${theme.glow}`}
                />

                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <div className={`text-[11px] font-semibold tracking-tight ${theme.kicker}`}>
                      {ratio.category.charAt(0).toUpperCase() + ratio.category.slice(1)}{' '}
                      <span className="text-slate-400 dark:text-slate-500 font-normal">·</span>{' '}
                      <span className="text-slate-600 dark:text-slate-300 font-medium">
                        {ratio.benchmarkLabel}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white mt-0.5">
                      {ratio.name}
                    </h3>
                  </div>
                  <StatusBadge status={ratio.status} />
                </div>

                <div className="relative flex items-end justify-between gap-3">
                  <div>
                    <div className="text-3xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white">
                      {ratio.formattedValue}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 mt-1.5 font-mono tabular-nums">
                      {ratio.deltaFromPrev !== null && (
                        ratio.deltaFromPrev >= 0 ? (
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                        )
                      )}
                      <span>{deltaText} vs prior</span>
                    </div>
                  </div>
                  <RatioSparkline
                    values={ratio.history.map((h) => h.value)}
                    color={sparkColor}
                  />
                </div>

                <div className={`relative pt-3 border-t ${theme.divider} space-y-1`}>
                  <div className="text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200">
                    {ratio.formula}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300/90 leading-relaxed">
                    {ratio.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
