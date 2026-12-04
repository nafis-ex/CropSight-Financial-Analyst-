import React, { useState } from 'react';
import {
  ChartVariant,
  CompanyProfile,
  ComputedStatements,
  FinancialPeriod,
} from '../../types/financial';
import { computeStatements, formatMoney, formatMoneyShort } from '../../utils/financialEngine';

interface SharedChartProps {
  periods: FinancialPeriod[];
  computed: ComputedStatements[];
  selectedIndex: number;
  onSelectPeriod: (index: number) => void;
  profile: CompanyProfile;
  variant: ChartVariant;
}

function getNiceScale(minVal: number, maxVal: number, ticks = 5) {
  const safeMin = Math.min(0, minVal);
  const safeMax = Math.max(10, maxVal);
  const span = safeMax - safeMin || 1;
  const rawStep = span / (ticks - 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;
  let niceStep = magnitude;
  if (residual > 5) niceStep = 10 * magnitude;
  else if (residual > 2) niceStep = 5 * magnitude;
  else if (residual > 1) niceStep = 2 * magnitude;

  const yMin = Math.floor(safeMin / niceStep) * niceStep;
  const yMax = Math.ceil(safeMax / niceStep) * niceStep;
  const tickValues: number[] = [];
  for (let v = yMin; v <= yMax + niceStep * 0.01; v += niceStep) {
    tickValues.push(Number(v.toFixed(4)));
  }
  return { yMin, yMax, tickValues };
}

export const RevenueExpenseChart: React.FC<SharedChartProps> = ({
  periods,
  computed,
  selectedIndex,
  onSelectPeriod,
  profile,
  variant,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeIdx = hoverIdx ?? selectedIndex;

  if (variant === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3 text-left font-medium">Metric</th>
              {periods.map((p, idx) => (
                <th
                  key={p.id}
                  onClick={() => onSelectPeriod(idx)}
                  className={`py-2 px-2 text-right font-medium cursor-pointer whitespace-nowrap ${
                    idx === selectedIndex ? 'text-blue-600 dark:text-blue-400' : ''
                  }`}
                >
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
            <tr>
              <td className="py-2.5 pr-3 font-sans font-medium text-slate-700 dark:text-slate-200">Revenue</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2.5 px-2 text-right text-slate-900 dark:text-slate-100">
                  {formatMoney(c.revenue, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-sans text-slate-600 dark:text-slate-300">Total Costs & OpEx</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">
                  {formatMoney(c.cogs + c.totalOpEx, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-sans font-medium text-slate-700 dark:text-slate-200">EBITDA</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2.5 px-2 text-right text-emerald-700 dark:text-emerald-400">
                  {formatMoney(c.ebitda, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-sans font-medium text-slate-700 dark:text-slate-200">Net Income</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2.5 px-2 text-right font-semibold text-slate-900 dark:text-slate-100">
                  {formatMoney(c.netIncome, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  const W = 720;
  const H = 260;
  const pad = { top: 20, right: 16, bottom: 32, left: 62 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const seriesValues = computed.flatMap((c) => [c.revenue, c.cogs + c.totalOpEx, c.ebitda, c.netIncome]);
  const { yMin, yMax, tickValues } = getNiceScale(Math.min(...seriesValues), Math.max(...seriesValues));
  const ySpan = yMax - yMin || 1;
  const toY = (v: number) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;
  const zeroY = toY(0);

  const activeData = computed[activeIdx] ?? computed[0];
  const activePeriod = periods[activeIdx] ?? periods[0];

  const colW = plotW / Math.max(periods.length, 1);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 dark:bg-blue-500" />
            Revenue
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 dark:bg-slate-500" />
            Total Operating Costs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
            EBITDA
          </span>
        </div>

        {activeData && activePeriod && (
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200">
            <span className="font-sans font-semibold text-slate-900 dark:text-slate-100">
              {activePeriod.label}:
            </span>
            <span>Rev {formatMoney(activeData.revenue, profile.currency, profile.scale)}</span>
            <span className="text-slate-400">·</span>
            <span>Cost {formatMoney(activeData.cogs + activeData.totalOpEx, profile.currency, profile.scale)}</span>
            <span className="text-slate-400">·</span>
            <span className="text-emerald-700 dark:text-emerald-400">
              EBITDA {formatMoney(activeData.ebitda, profile.currency, profile.scale)}
            </span>
          </div>
        )}
      </div>

      <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        {tickValues.map((tv) => {
          const y = toY(tv);
          return (
            <g key={tv}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth={tv === 0 ? 1.2 : 1}
                strokeDasharray={tv === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                className="fill-slate-500 dark:fill-slate-400 font-mono"
              >
                {formatMoneyShort(tv, profile.currency, profile.scale)}
              </text>
            </g>
          );
        })}

        {variant === 'area' ? (
          <>
            {(() => {
              const pts = computed.map((c, i) => ({
                x: pad.left + colW * i + colW / 2,
                revY: toY(c.revenue),
                costY: toY(c.cogs + c.totalOpEx),
                ebitdaY: toY(c.ebitda),
              }));
              const revPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.revY}`).join(' ');
              const revArea = `${revPath} L ${pts[pts.length - 1].x} ${zeroY} L ${pts[0].x} ${zeroY} Z`;
              const costPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.costY}`).join(' ');
              const ebitdaPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.ebitdaY}`).join(' ');

              return (
                <>
                  <path d={revArea} fill="#2563eb" fillOpacity="0.12" />
                  <path d={revPath} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={costPath} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 3" strokeLinecap="round" />
                  <path d={ebitdaPath} fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
                  {pts.map((p, i) => (
                    <g key={periods[i].id}>
                      <circle cx={p.x} cy={p.revY} r={i === activeIdx ? 5 : 3.5} fill="#2563eb" />
                      <circle cx={p.x} cy={p.costY} r={i === activeIdx ? 4.5 : 3} fill="#64748b" />
                      <circle cx={p.x} cy={p.ebitdaY} r={i === activeIdx ? 4.5 : 3} fill="#16a34a" />
                    </g>
                  ))}
                </>
              );
            })()}
          </>
        ) : (
          computed.map((c, i) => {
            const centerX = pad.left + colW * i + colW / 2;
            const barW = Math.min(20, colW * 0.24);
            const gap = 3;
            const totalCost = c.cogs + c.totalOpEx;

            const revY = toY(Math.max(0, c.revenue));
            const revH = Math.abs(zeroY - toY(c.revenue));

            const costY = toY(Math.max(0, totalCost));
            const costH = Math.abs(zeroY - toY(totalCost));

            const ebY = c.ebitda >= 0 ? toY(c.ebitda) : zeroY;
            const ebH = Math.abs(zeroY - toY(c.ebitda));

            return (
              <g key={periods[i].id}>
                {i === activeIdx && (
                  <rect
                    x={pad.left + colW * i + 2}
                    y={pad.top}
                    width={colW - 4}
                    height={plotH}
                    rx="6"
                    className="fill-slate-100/70 dark:fill-slate-800/40"
                  />
                )}
                <rect
                  x={centerX - barW * 1.5 - gap}
                  y={revY}
                  width={barW}
                  height={Math.max(2, revH)}
                  rx="3"
                  fill="#2563eb"
                />
                <rect
                  x={centerX - barW * 0.5}
                  y={costY}
                  width={barW}
                  height={Math.max(2, costH)}
                  rx="3"
                  fill="#64748b"
                />
                <rect
                  x={centerX + barW * 0.5 + gap}
                  y={ebY}
                  width={barW}
                  height={Math.max(2, ebH)}
                  rx="3"
                  fill={c.ebitda >= 0 ? '#16a34a' : '#dc2626'}
                />
              </g>
            );
          })
        )}

        {/* Interactive column hit targets & X-axis labels */}
        {periods.map((p, i) => {
          const x = pad.left + colW * i;
          const isSelected = i === selectedIndex;
          return (
            <g
              key={p.id}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectPeriod(i)}
              className="cursor-pointer"
            >
              <rect x={x} y={pad.top} width={colW} height={plotH + 26} fill="transparent" />
              <text
                x={x + colW / 2}
                y={H - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSelected ? '700' : '500'}
                className={
                  isSelected
                    ? 'fill-blue-600 dark:fill-blue-400'
                    : 'fill-slate-500 dark:fill-slate-400'
                }
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const CashFlowChart: React.FC<SharedChartProps> = ({
  periods,
  computed,
  selectedIndex,
  onSelectPeriod,
  profile,
  variant,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeIdx = hoverIdx ?? selectedIndex;

  if (variant === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3 text-left font-medium">Cash Flow Line</th>
              {periods.map((p, idx) => (
                <th
                  key={p.id}
                  onClick={() => onSelectPeriod(idx)}
                  className={`py-2 px-2 text-right font-medium cursor-pointer whitespace-nowrap ${
                    idx === selectedIndex ? 'text-blue-600 dark:text-blue-400' : ''
                  }`}
                >
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
            <tr>
              <td className="py-2 pr-3 font-sans text-slate-700 dark:text-slate-200">Operating Cash Flow</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-emerald-700 dark:text-emerald-400">
                  {formatMoney(c.operatingCashFlow, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-3 font-sans text-slate-700 dark:text-slate-200">Investing Cash Flow</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-amber-700 dark:text-amber-400">
                  {formatMoney(c.investingCashFlow, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-3 font-sans text-slate-700 dark:text-slate-200">Financing Cash Flow</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                  {formatMoney(c.financingCashFlow, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-3 font-sans font-semibold text-slate-900 dark:text-slate-100">Free Cash Flow</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right font-semibold text-blue-600 dark:text-blue-400">
                  {formatMoney(c.freeCashFlow, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  const W = 540;
  const H = 240;
  const pad = { top: 18, right: 14, bottom: 30, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const vals = computed.flatMap((c) => [
    c.operatingCashFlow,
    c.investingCashFlow,
    c.financingCashFlow,
    c.freeCashFlow,
  ]);
  const { yMin, yMax, tickValues } = getNiceScale(Math.min(...vals), Math.max(...vals), 5);
  const ySpan = yMax - yMin || 1;
  const toY = (v: number) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;
  const zeroY = toY(0);
  const colW = plotW / Math.max(periods.length, 1);

  const activeData = computed[activeIdx] ?? computed[0];
  const activePeriod = periods[activeIdx] ?? periods[0];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
            Operating
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
            Investing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 dark:bg-blue-400" />
            FCF
          </span>
        </div>
        {activeData && activePeriod && (
          <div className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200">
            <span className="font-sans font-medium mr-1.5">{activePeriod.label}:</span>
            <span>FCF {formatMoney(activeData.freeCashFlow, profile.currency, profile.scale)}</span>
          </div>
        )}
      </div>

      <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        {tickValues.map((tv) => {
          const y = toY(tv);
          return (
            <g key={tv}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className={tv === 0 ? 'text-slate-400 dark:text-slate-600' : 'text-slate-200 dark:text-slate-800'}
                strokeWidth={tv === 0 ? 1.25 : 1}
                strokeDasharray={tv === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 7}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                className="fill-slate-500 dark:fill-slate-400 font-mono"
              >
                {formatMoneyShort(tv, profile.currency, profile.scale)}
              </text>
            </g>
          );
        })}

        {variant === 'area' ? (
          (() => {
            const pts = computed.map((c, i) => ({
              x: pad.left + colW * i + colW / 2,
              ocfY: toY(c.operatingCashFlow),
              fcfY: toY(c.freeCashFlow),
            }));
            const ocfPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.ocfY}`).join(' ');
            const fcfPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.fcfY}`).join(' ');
            const fcfArea = `${fcfPath} L ${pts[pts.length - 1].x} ${zeroY} L ${pts[0].x} ${zeroY} Z`;

            return (
              <>
                <path d={fcfArea} fill="#2563eb" fillOpacity="0.14" />
                <path d={ocfPath} fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
                <path d={fcfPath} fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" />
                {pts.map((p, i) => (
                  <g key={periods[i].id}>
                    <circle cx={p.x} cy={p.ocfY} r={i === activeIdx ? 4.5 : 3} fill="#16a34a" />
                    <circle cx={p.x} cy={p.fcfY} r={i === activeIdx ? 4.5 : 3} fill="#2563eb" />
                  </g>
                ))}
              </>
            );
          })()
        ) : (
          computed.map((c, i) => {
            const cx = pad.left + colW * i + colW / 2;
            const bw = Math.min(16, colW * 0.25);
            const gap = 2.5;

            const drawBar = (val: number, xPos: number, color: string) => {
              const y = val >= 0 ? toY(val) : zeroY;
              const h = Math.max(2, Math.abs(zeroY - toY(val)));
              return <rect x={xPos} y={y} width={bw} height={h} rx="2.5" fill={color} />;
            };

            return (
              <g key={periods[i].id}>
                {i === activeIdx && (
                  <rect
                    x={pad.left + colW * i + 2}
                    y={pad.top}
                    width={colW - 4}
                    height={plotH}
                    rx="5"
                    className="fill-slate-100/70 dark:fill-slate-800/40"
                  />
                )}
                {drawBar(c.operatingCashFlow, cx - bw * 1.5 - gap, '#16a34a')}
                {drawBar(c.investingCashFlow, cx - bw * 0.5, '#f59e0b')}
                {drawBar(c.freeCashFlow, cx + bw * 0.5 + gap, '#2563eb')}
              </g>
            );
          })
        )}

        {periods.map((p, i) => {
          const x = pad.left + colW * i;
          const isSelected = i === selectedIndex;
          return (
            <g
              key={p.id}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectPeriod(i)}
              className="cursor-pointer"
            >
              <rect x={x} y={pad.top} width={colW} height={plotH + 24} fill="transparent" />
              <text
                x={x + colW / 2}
                y={H - 8}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isSelected ? '700' : '500'}
                className={isSelected ? 'fill-blue-600 dark:fill-blue-400' : 'fill-slate-500 dark:fill-slate-400'}
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const MarginTrajectoryChart: React.FC<SharedChartProps> = ({
  periods,
  computed,
  selectedIndex,
  onSelectPeriod,
  variant,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeIdx = hoverIdx ?? selectedIndex;

  const margins = computed.map((c) => {
    const rev = c.revenue || 0;
    return {
      gross: rev ? (c.grossProfit / rev) * 100 : 0,
      ebitda: rev ? (c.ebitda / rev) * 100 : 0,
      operating: rev ? (c.ebit / rev) * 100 : 0,
      net: rev ? (c.netIncome / rev) * 100 : 0,
    };
  });

  if (variant === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3 text-left font-medium">Margin %</th>
              {periods.map((p, idx) => (
                <th
                  key={p.id}
                  onClick={() => onSelectPeriod(idx)}
                  className={`py-2 px-2 text-right font-medium cursor-pointer whitespace-nowrap ${
                    idx === selectedIndex ? 'text-blue-600 dark:text-blue-400' : ''
                  }`}
                >
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
            {[
              { label: 'Gross Margin', key: 'gross' as const },
              { label: 'EBITDA Margin', key: 'ebitda' as const },
              { label: 'Operating Margin', key: 'operating' as const },
              { label: 'Net Profit Margin', key: 'net' as const },
            ].map((row) => (
              <tr key={row.key}>
                <td className="py-2 pr-3 font-sans text-slate-700 dark:text-slate-200">{row.label}</td>
                {margins.map((m, i) => (
                  <td key={periods[i].id} className="py-2 px-2 text-right text-slate-900 dark:text-slate-100">
                    {m[row.key].toFixed(1)}%
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const W = 540;
  const H = 240;
  const pad = { top: 18, right: 14, bottom: 30, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const allVals = margins.flatMap((m) => [m.gross, m.ebitda, m.operating, m.net]);
  const { yMin, yMax, tickValues } = getNiceScale(Math.min(...allVals), Math.max(...allVals, 10), 5);
  const ySpan = yMax - yMin || 1;
  const toY = (v: number) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;
  const colW = plotW / Math.max(periods.length, 1);

  const activeM = margins[activeIdx] ?? margins[0];
  const activeP = periods[activeIdx] ?? periods[0];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
            Gross
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
            EBITDA
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
            Net
          </span>
        </div>
        {activeM && activeP && (
          <div className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200">
            <span className="font-sans font-medium mr-1.5">{activeP.label}:</span>
            <span>GM {activeM.gross.toFixed(1)}%</span>
            <span className="text-slate-400 mx-1">·</span>
            <span>NM {activeM.net.toFixed(1)}%</span>
          </div>
        )}
      </div>

      <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        {tickValues.map((tv) => {
          const y = toY(tv);
          return (
            <g key={tv}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray={tv === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 6}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                className="fill-slate-500 dark:fill-slate-400 font-mono"
              >
                {tv.toFixed(0)}%
              </text>
            </g>
          );
        })}

        {variant === 'bar' ? (
          margins.map((m, i) => {
            const cx = pad.left + colW * i + colW / 2;
            const bw = Math.min(15, colW * 0.24);
            const gap = 2;
            const zeroY = toY(0);
            const draw = (val: number, x: number, color: string) => (
              <rect
                x={x}
                y={val >= 0 ? toY(val) : zeroY}
                width={bw}
                height={Math.max(2, Math.abs(zeroY - toY(val)))}
                rx="2"
                fill={color}
              />
            );
            return (
              <g key={periods[i].id}>
                {draw(m.gross, cx - bw * 1.5 - gap, '#2563eb')}
                {draw(m.ebitda, cx - bw * 0.5, '#16a34a')}
                {draw(m.net, cx + bw * 0.5 + gap, '#f59e0b')}
              </g>
            );
          })
        ) : (
          (() => {
            const pts = margins.map((m, i) => ({
              x: pad.left + colW * i + colW / 2,
              gY: toY(m.gross),
              eY: toY(m.ebitda),
              nY: toY(m.net),
            }));
            const makePath = (pick: (p: (typeof pts)[number]) => number) =>
              pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${pick(p)}`).join(' ');
            const gPath = makePath((p) => p.gY);
            const ePath = makePath((p) => p.eY);
            const nPath = makePath((p) => p.nY);
            const zeroY = toY(0);
            const gArea = `${gPath} L ${pts[pts.length - 1].x} ${zeroY} L ${pts[0].x} ${zeroY} Z`;

            return (
              <>
                <path d={gArea} fill="#2563eb" fillOpacity="0.08" />
                <path d={gPath} fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" />
                <path d={ePath} fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
                <path d={nPath} fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
                {pts.map((p, i) => (
                  <g key={periods[i].id}>
                    <circle cx={p.x} cy={p.gY} r={i === activeIdx ? 4.5 : 3} fill="#2563eb" />
                    <circle cx={p.x} cy={p.eY} r={i === activeIdx ? 4.5 : 3} fill="#16a34a" />
                    <circle cx={p.x} cy={p.nY} r={i === activeIdx ? 4.5 : 3} fill="#f59e0b" />
                  </g>
                ))}
              </>
            );
          })()
        )}

        {periods.map((p, i) => {
          const x = pad.left + colW * i;
          const isSelected = i === selectedIndex;
          return (
            <g
              key={p.id}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectPeriod(i)}
              className="cursor-pointer"
            >
              <rect x={x} y={pad.top} width={colW} height={plotH + 24} fill="transparent" />
              <text
                x={x + colW / 2}
                y={H - 8}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isSelected ? '700' : '500'}
                className={isSelected ? 'fill-blue-600 dark:fill-blue-400' : 'fill-slate-500 dark:fill-slate-400'}
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const ExpenseCompositionChart: React.FC<{
  period: FinancialPeriod;
  computed: ComputedStatements;
  profile: CompanyProfile;
  variant: ChartVariant;
}> = ({ period, computed, profile, variant }) => {
  const is = period.incomeStatement;
  const items = [
    { label: 'Cost of Goods Sold (COGS)', value: is.cogs, color: '#334155' },
    { label: 'Sales & Marketing', value: is.smExpense, color: '#2563eb' },
    { label: 'R&D / Product', value: is.rdExpense, color: '#0ea5e9' },
    { label: 'General & Administrative', value: is.gaExpense, color: '#64748b' },
    { label: 'Depreciation & Amortization', value: is.depreciationAmortization, color: '#94a3b8' },
    { label: 'Interest & Income Taxes', value: is.interestExpense + is.taxExpense, color: '#f59e0b' },
  ];

  const totalOutflow = items.reduce((acc, item) => acc + Math.max(0, item.value), 0) || 1;
  const rev = computed.revenue || 1;

  if (variant === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 text-left font-medium">Cost Category ({period.label})</th>
              <th className="py-2 px-2 text-right font-medium">Amount</th>
              <th className="py-2 px-2 text-right font-medium">% of Cost</th>
              <th className="py-2 text-right font-medium">% of Rev</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
            {items.map((item) => (
              <tr key={item.label}>
                <td className="py-2 font-sans text-slate-700 dark:text-slate-200">{item.label}</td>
                <td className="py-2 px-2 text-right text-slate-900 dark:text-slate-100">
                  {formatMoney(item.value, profile.currency, profile.scale)}
                </td>
                <td className="py-2 px-2 text-right text-slate-500 dark:text-slate-400">
                  {((item.value / totalOutflow) * 100).toFixed(1)}%
                </td>
                <td className="py-2 text-right text-slate-700 dark:text-slate-300">
                  {((item.value / rev) * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Render clean SVG chart so PDF capture includes it seamlessly!
  const W = 540;
  const H = 240;

  if (variant === 'bar') {
    const maxVal = Math.max(...items.map((i) => i.value), 1);
    const barLeft = 175;
    const barMaxW = W - barLeft - 95;
    return (
      <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        {items.map((item, idx) => {
          const y = 18 + idx * 35;
          const bw = Math.max(2, (Math.max(0, item.value) / maxVal) * barMaxW);
          return (
            <g key={item.label}>
              <text
                x={barLeft - 10}
                y={y + 15}
                textAnchor="end"
                fontSize="11"
                className="fill-slate-700 dark:fill-slate-300"
              >
                {item.label.replace(' (COGS)', '')}
              </text>
              <rect
                x={barLeft}
                y={y + 4}
                width={barMaxW}
                height="14"
                rx="4"
                className="fill-slate-100 dark:fill-slate-800"
              />
              <rect x={barLeft} y={y + 4} width={bw} height="14" rx="4" fill={item.color} />
              <text
                x={barLeft + barMaxW + 8}
                y={y + 15}
                fontSize="10.5"
                className="fill-slate-800 dark:fill-slate-200 font-mono"
              >
                {formatMoneyShort(item.value, profile.currency, profile.scale)} ({((item.value / rev) * 100).toFixed(0)}%)
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // Stacked proportional horizontal bar + clean breakdown SVG
  let xCursor = 16;
  const barW = W - 32;
  return (
    <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
      <text x="16" y="20" fontSize="11" className="fill-slate-500 dark:fill-slate-400">
        {period.label} Total Costs & Taxes: {formatMoney(totalOutflow, profile.currency, profile.scale)} ({((totalOutflow / rev) * 100).toFixed(1)}% of Revenue)
      </text>
      <clipPath id="stackClip">
        <rect x="16" y="34" width={barW} height="28" rx="6" />
      </clipPath>
      <g clipPath="url(#stackClip)">
        {items.map((item) => {
          const segW = (Math.max(0, item.value) / totalOutflow) * barW;
          const el = (
            <rect key={item.label} x={xCursor} y={34} width={segW} height="28" fill={item.color} />
          );
          xCursor += segW;
          return el;
        })}
      </g>

      {items.map((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 16 + col * 260;
        const y = 92 + row * 48;
        const pctRev = ((item.value / rev) * 100).toFixed(1);
        const pctCost = ((item.value / totalOutflow) * 100).toFixed(1);
        return (
          <g key={item.label}>
            <rect x={x} y={y - 10} width="10" height="10" rx="2.5" fill={item.color} />
            <text x={x + 18} y={y - 1} fontSize="11.5" fontWeight="600" className="fill-slate-800 dark:fill-slate-100">
              {item.label}
            </text>
            <text x={x + 18} y={y + 16} fontSize="11" className="fill-slate-500 dark:fill-slate-400 font-mono">
              {formatMoney(item.value, profile.currency, profile.scale)} · {pctCost}% cost · {pctRev}% rev
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const BalanceSheetChart: React.FC<SharedChartProps> = ({
  periods,
  computed,
  selectedIndex,
  onSelectPeriod,
  profile,
  variant,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeIdx = hoverIdx ?? selectedIndex;

  if (variant === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3 text-left font-medium">Position</th>
              {periods.map((p, idx) => (
                <th
                  key={p.id}
                  onClick={() => onSelectPeriod(idx)}
                  className={`py-2 px-2 text-right font-medium cursor-pointer whitespace-nowrap ${
                    idx === selectedIndex ? 'text-blue-600 dark:text-blue-400' : ''
                  }`}
                >
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
            <tr>
              <td className="py-2 pr-3 font-sans font-medium text-slate-700 dark:text-slate-200">Total Assets</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-blue-600 dark:text-blue-400">
                  {formatMoney(c.totalAssets, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-3 font-sans text-slate-700 dark:text-slate-200">Total Liabilities</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-amber-700 dark:text-amber-400">
                  {formatMoney(c.totalLiabilities, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-3 font-sans font-medium text-slate-700 dark:text-slate-200">Total Equity</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-emerald-700 dark:text-emerald-400">
                  {formatMoney(c.totalEquity, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Net Working Capital</td>
              {computed.map((c, i) => (
                <td key={periods[i].id} className="py-2 px-2 text-right text-slate-900 dark:text-slate-100">
                  {formatMoney(c.netWorkingCapital, profile.currency, profile.scale)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  const W = 540;
  const H = 240;
  const pad = { top: 18, right: 14, bottom: 30, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const vals = computed.flatMap((c) => [c.totalAssets, c.totalLiabilities, c.totalEquity]);
  const { yMin, yMax, tickValues } = getNiceScale(0, Math.max(...vals, 10), 5);
  const ySpan = yMax - yMin || 1;
  const toY = (v: number) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;
  const zeroY = toY(0);
  const colW = plotW / Math.max(periods.length, 1);

  const activeData = computed[activeIdx] ?? computed[0];
  const activePeriod = periods[activeIdx] ?? periods[0];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
            Total Assets
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
            Liabilities
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
            Equity
          </span>
        </div>
        {activeData && activePeriod && (
          <div className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200">
            <span className="font-sans font-medium mr-1.5">{activePeriod.label}:</span>
            <span>Assets {formatMoney(activeData.totalAssets, profile.currency, profile.scale)}</span>
          </div>
        )}
      </div>

      <svg data-chart-svg="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        {tickValues.map((tv) => {
          const y = toY(tv);
          return (
            <g key={tv}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray={tv === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 7}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                className="fill-slate-500 dark:fill-slate-400 font-mono"
              >
                {formatMoneyShort(tv, profile.currency, profile.scale)}
              </text>
            </g>
          );
        })}

        {computed.map((c, i) => {
          const cx = pad.left + colW * i + colW / 2;
          if (variant === 'stacked') {
            const bw = Math.min(24, colW * 0.34);
            const gap = 4;
            const assetY = toY(c.totalAssets);
            const assetH = Math.max(2, zeroY - assetY);

            const liabH = Math.max(0, zeroY - toY(c.totalLiabilities));
            const eqH = Math.max(0, zeroY - toY(Math.max(0, c.totalEquity)));

            return (
              <g key={periods[i].id}>
                <rect x={cx - bw - gap / 2} y={assetY} width={bw} height={assetH} rx="2.5" fill="#2563eb" />
                <rect x={cx + gap / 2} y={zeroY - liabH - eqH} width={bw} height={eqH} rx="2" fill="#16a34a" />
                <rect x={cx + gap / 2} y={zeroY - liabH} width={bw} height={liabH} rx="2" fill="#f59e0b" />
              </g>
            );
          }

          const bw = Math.min(16, colW * 0.24);
          const gap = 2.5;
          const draw = (val: number, x: number, color: string) => {
            const y = val >= 0 ? toY(val) : zeroY;
            const h = Math.max(2, Math.abs(zeroY - toY(val)));
            return <rect x={x} y={y} width={bw} height={h} rx="2.5" fill={color} />;
          };

          return (
            <g key={periods[i].id}>
              {draw(c.totalAssets, cx - bw * 1.5 - gap, '#2563eb')}
              {draw(c.totalLiabilities, cx - bw * 0.5, '#f59e0b')}
              {draw(c.totalEquity, cx + bw * 0.5 + gap, '#16a34a')}
            </g>
          );
        })}

        {periods.map((p, i) => {
          const x = pad.left + colW * i;
          const isSelected = i === selectedIndex;
          return (
            <g
              key={p.id}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectPeriod(i)}
              className="cursor-pointer"
            >
              <rect x={x} y={pad.top} width={colW} height={plotH + 24} fill="transparent" />
              <text
                x={x + colW / 2}
                y={H - 8}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isSelected ? '700' : '500'}
                className={isSelected ? 'fill-blue-600 dark:fill-blue-400' : 'fill-slate-500 dark:fill-slate-400'}
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export function useComputedPeriods(periods: FinancialPeriod[]): ComputedStatements[] {
  return periods.map(computeStatements);
}
