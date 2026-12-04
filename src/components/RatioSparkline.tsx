import React, { useId } from 'react';

interface RatioSparklineProps {
  values: (number | null)[];
  color?: string;
  height?: number;
  width?: number;
  showArea?: boolean;
}

export const RatioSparkline: React.FC<RatioSparklineProps> = ({
  values,
  color = '#2563eb',
  height = 32,
  width = 96,
  showArea = true,
}) => {
  const gradId = useId();
  const validPoints = values
    .map((v, i) => ({ v, i }))
    .filter((p): p is { v: number; i: number } => p.v !== null && Number.isFinite(p.v));

  if (validPoints.length < 2) {
    return (
      <div
        className="flex items-center text-[11px] text-slate-400 dark:text-slate-500 font-mono"
        style={{ width, height }}
      >
        —
      </div>
    );
  }

  const minVal = Math.min(...validPoints.map((p) => p.v));
  const maxVal = Math.max(...validPoints.map((p) => p.v));
  const range = maxVal - minVal || 1;
  const padX = 4;
  const padY = 5;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = validPoints.map((p) => {
    const x =
      values.length > 1
        ? padX + (p.i / (values.length - 1)) * innerW
        : width / 2;
    const y = padY + innerH - ((p.v - minVal) / range) * innerH;
    return { x, y };
  });

  const pathD = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaD = `${pathD} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-hidden="true"
    >
      {showArea && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
      )}
      {showArea && <path d={areaD} fill={`url(#${gradId})`} />}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="4.5" fill={color} fillOpacity="0.22" />
      <circle cx={last.x} cy={last.y} r="2.5" fill={color} />
    </svg>
  );
};
