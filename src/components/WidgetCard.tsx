import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Columns2,
  EyeOff,
  Maximize2,
  Minimize2,
  Table2,
  TrendingUp,
} from 'lucide-react';
import { ChartVariant, WidgetConfig, WidgetId } from '../types/financial';

interface WidgetCardProps {
  widget: WidgetConfig;
  customizeMode: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onChangeVariant: (id: WidgetConfig['id'], variant: ChartVariant) => void;
  onToggleSpan: (id: WidgetConfig['id']) => void;
  onMove: (id: WidgetConfig['id'], direction: 'up' | 'down') => void;
  onHide: (id: WidgetConfig['id']) => void;
  children: React.ReactNode;
}

const VARIANT_META: Record<ChartVariant, { label: string; icon: React.ReactNode }> = {
  bar: { label: 'Bar', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  area: { label: 'Trend', icon: <TrendingUp className="w-3.5 h-3.5" /> },
  stacked: { label: 'Mix', icon: <Columns2 className="w-3.5 h-3.5" /> },
  table: { label: 'Table', icon: <Table2 className="w-3.5 h-3.5" /> },
};

const WIDGET_GLOSS_ACCENT: Record<
  WidgetId,
  { rim: string; glow: string; border: string }
> = {
  'revenue-expense-trend': {
    rim: 'from-blue-500 via-sky-400 to-indigo-500',
    glow: 'bg-blue-400/15 dark:bg-blue-500/10',
    border: 'border-blue-200/75 dark:border-slate-700/80',
  },
  'cash-flow-dynamics': {
    rim: 'from-emerald-500 via-teal-400 to-cyan-500',
    glow: 'bg-emerald-400/15 dark:bg-emerald-500/10',
    border: 'border-emerald-200/75 dark:border-slate-700/80',
  },
  'margin-profitability': {
    rim: 'from-amber-400 via-orange-500 to-rose-400',
    glow: 'bg-amber-400/15 dark:bg-amber-500/10',
    border: 'border-amber-200/75 dark:border-slate-700/80',
  },
  'expense-composition': {
    rim: 'from-sky-400 via-cyan-500 to-blue-500',
    glow: 'bg-sky-400/15 dark:bg-sky-500/10',
    border: 'border-sky-200/75 dark:border-slate-700/80',
  },
  'balance-sheet-structure': {
    rim: 'from-indigo-500 via-violet-500 to-blue-500',
    glow: 'bg-indigo-400/15 dark:bg-indigo-500/10',
    border: 'border-indigo-200/75 dark:border-slate-700/80',
  },
  'core-ratios-matrix': {
    rim: 'from-blue-500 via-emerald-400 to-violet-500',
    glow: 'bg-indigo-400/15 dark:bg-blue-500/10',
    border: 'border-slate-200/90 dark:border-slate-700/80',
  },
};

export const WidgetCard: React.FC<WidgetCardProps> = ({
  widget,
  customizeMode,
  canMoveUp,
  canMoveDown,
  onChangeVariant,
  onToggleSpan,
  onMove,
  onHide,
  children,
}) => {
  const isChartExportable = widget.variant !== 'table';
  const accent = WIDGET_GLOSS_ACCENT[widget.id];

  return (
    <section
      className={`${
        widget.span === 2 ? 'lg:col-span-2' : 'lg:col-span-1'
      } relative overflow-hidden backdrop-blur-md bg-gradient-to-b from-white via-white/95 to-slate-50/90 dark:from-slate-900 dark:via-slate-900/95 dark:to-slate-950/90 border ${accent.border} rounded-2xl p-5 flex flex-col justify-between ring-1 ring-inset ring-white/80 dark:ring-white/10 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.18)] transition-all`}
      data-export-chart={isChartExportable ? 'true' : undefined}
      data-export-title={widget.title}
    >
      {/* Top glossy gradient rim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${accent.rim} opacity-85`}
      />

      {/* Subtle ambient sheen */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl ${accent.glow}`}
      />

      <div className="relative flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {widget.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {widget.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {widget.supportedVariants.length > 1 && (
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70"
              role="group"
              aria-label={`Chart view for ${widget.title}`}
            >
              {widget.supportedVariants.map((variant) => {
                const active = widget.variant === variant;
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => onChangeVariant(widget.id, variant)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {VARIANT_META[variant].icon}
                    <span>{VARIANT_META[variant].label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {customizeMode && (
            <div className="inline-flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onToggleSpan(widget.id)}
                title={widget.span === 2 ? 'Resize to half width' : 'Expand to full width'}
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {widget.span === 2 ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                disabled={!canMoveUp}
                onClick={() => onMove(widget.id, 'up')}
                title="Move widget up"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!canMoveDown}
                onClick={() => onMove(widget.id, 'down')}
                title="Move widget down"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onHide(widget.id)}
                title="Hide widget"
                className="p-1.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="relative w-full">{children}</div>
    </section>
  );
};
