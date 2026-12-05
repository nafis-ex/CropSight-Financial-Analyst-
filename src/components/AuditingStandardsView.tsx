import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  ClipboardCheck,
  FileSearch,
  Scale,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  AuditingSeriesCode,
  AuditingStandardDoc,
  NavSection,
} from '../types/financial';
import { ISA_STANDARDS } from '../data/isaStandards';

interface AuditingStandardsViewProps {
  onNavigate?: (nav: NavSection) => void;
}

type SeriesFilter = 'ALL' | AuditingSeriesCode;

const SERIES_TABS: { id: SeriesFilter; label: string }[] = [
  { id: 'ALL', label: 'All ISA' },
  { id: 'QM', label: 'ISQM 1–2' },
  { id: '200', label: '200–265' },
  { id: '300-450', label: '300–450' },
  { id: '500', label: '500–580' },
  { id: '600', label: '600–620' },
  { id: '700', label: '700–720' },
  { id: '800', label: '800–810' },
];

export const AuditingStandardsView: React.FC<AuditingStandardsViewProps> = ({
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('ALL');
  const [selectedCode, setSelectedCode] = useState<string>('ISA 200');

  const filteredStandards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ISA_STANDARDS.filter((std) => {
      if (seriesFilter !== 'ALL' && std.series !== seriesFilter) return false;
      if (!q) return true;
      return (
        std.code.toLowerCase().includes(q) ||
        std.title.toLowerCase().includes(q) ||
        std.seriesLabel.toLowerCase().includes(q) ||
        std.objective.toLowerCase().includes(q) ||
        std.keyRequirements.some((r) => r.toLowerCase().includes(q)) ||
        std.coreProcedures.some((p) => p.toLowerCase().includes(q)) ||
        std.practicalExample.title.toLowerCase().includes(q) ||
        std.practicalExample.scenario.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, seriesFilter]);

  const activeStandard: AuditingStandardDoc | undefined = useMemo(() => {
    return (
      filteredStandards.find((s) => s.code === selectedCode) ?? filteredStandards[0]
    );
  }, [filteredStandards, selectedCode]);

  const countBySeries = useMemo(() => {
    return {
      total: ISA_STANDARDS.length,
      isaOnly: ISA_STANDARDS.filter((s) => s.code.startsWith('ISA')).length,
      qm: ISA_STANDARDS.filter((s) => s.series === 'QM').length,
    };
  }, []);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-gradient-to-br from-white via-sky-50/75 to-indigo-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 p-5 shadow-xs">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600"
        />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <ClipboardCheck className="w-4 h-4" />
              <span>IAASB International Auditing &amp; Assurance Standards Reference</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              International Standards on Auditing (All ISA 200–810 &amp; ISQM 1–2)
            </h1>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Comprehensive audit playbook organized across IAASB series 200 to 810 plus firm and engagement
              quality management (ISQM 1 &amp; 2)—detailing audit objectives, mandatory requirements, substantive &amp;
              control procedures, audit report modifications, and field-tested audit examples.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 text-right">
            <div className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">ISAs (200–810)</div>
              <div className="text-base font-bold font-mono tabular-nums text-blue-700 dark:text-sky-300">
                {countBySeries.isaOnly}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">ISQM Quality</div>
              <div className="text-base font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-300">
                {countBySeries.qm}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Covered</div>
              <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {countBySeries.total}
              </div>
            </div>
          </div>
        </div>

        {/* Search & Series Filter Tabs */}
        <div className="mt-4 pt-4 border-t border-sky-200/70 dark:border-slate-800 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ISA number, audit topic, procedure, or opinion type (e.g. ISA 315, fraud, going concern, KAM, disclaimer)..."
              aria-label="Search ISA auditing standards"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-sky-100/80 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700"
            role="group"
            aria-label="Filter by ISA series"
          >
            {SERIES_TABS.map((tab) => {
              const active = seriesFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeriesFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Master-Detail Split */}
      {filteredStandards.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No ISA standard matches "{searchQuery}". Try clearing filters or searching another audit term.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Directory */}
          <div className="lg:col-span-4 rounded-2xl border border-sky-200/75 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-sky-100 dark:border-slate-800 bg-sky-50/70 dark:bg-slate-900 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>IAASB Audit Standards</span>
              <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                {filteredStandards.length} shown
              </span>
            </div>
            <div className="max-h-[640px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredStandards.map((std) => {
                const isSelected = activeStandard?.code === std.code;
                return (
                  <button
                    key={std.code}
                    type="button"
                    onClick={() => setSelectedCode(std.code)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-sky-50 via-blue-50/80 to-indigo-50/60 dark:from-sky-950/60 dark:via-blue-950/40 dark:to-slate-900 border-l-[3px] border-l-blue-600'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-[3px] border-l-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-bold tracking-tight ${
                          isSelected
                            ? 'text-blue-700 dark:text-sky-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {std.code}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        Series {std.series}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2">
                      {std.title}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {std.seriesLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Reader */}
          {activeStandard && (
            <article className="lg:col-span-8 rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="px-6 py-5 border-b border-sky-100 dark:border-slate-800 bg-gradient-to-r from-white via-sky-50/55 to-indigo-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-md bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-mono font-bold">
                      {activeStandard.code}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {activeStandard.seriesLabel}
                    </span>
                  </div>

                  {activeStandard.corpSightLink && onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate(activeStandard.corpSightLink!.nav)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <span>{activeStandard.corpSightLink.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {activeStandard.title}
                </h2>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {activeStandard.effectiveNote}
                </div>
              </div>

              <div className="p-6 space-y-6 text-xs leading-relaxed">
                {/* Auditor Objective */}
                <section className="space-y-1.5">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    <Scale className="w-3.5 h-3.5" />
                    <span>Auditor Objective</span>
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {activeStandard.objective}
                  </p>
                </section>

                {/* Mandatory Requirements */}
                <section className="space-y-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Key ISA Requirements</span>
                  </h3>
                  <ul className="space-y-2">
                    {activeStandard.keyRequirements.map((req, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-sm bg-blue-600 dark:bg-sky-400 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Audit Procedures + Documentation & Reporting */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
                    <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      <FileSearch className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                      <span>Core Audit Procedures</span>
                    </h3>
                    <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                      {activeStandard.coreProcedures.map((proc, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-blue-600 dark:text-sky-400 font-bold">•</span>
                          <span>{proc}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="rounded-xl border border-sky-200/80 dark:border-sky-900/50 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2">
                    <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-900 dark:text-sky-300">
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>Documentation &amp; Reporting Duties</span>
                    </h3>
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-200">
                      {activeStandard.documentationAndReporting.map((doc, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sky-700 dark:text-sky-300 font-bold">•</span>
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                {/* Field Practical Audit Example */}
                <section className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/50 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/60 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-950 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                      Field Audit Case — {activeStandard.practicalExample.title}
                    </h3>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 font-medium">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Engagement Scenario: </span>
                    {activeStandard.practicalExample.scenario}
                  </p>

                  <div className="rounded-lg bg-white/90 dark:bg-slate-950 border border-indigo-100 dark:border-slate-800 p-3.5 space-y-1.5 text-[11.5px] text-slate-800 dark:text-slate-200">
                    {activeStandard.practicalExample.auditSteps.map((step, i) => (
                      <div key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {i + 1}.
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-slate-700 dark:text-slate-300 pt-1">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Audit Opinion / Conclusion Impact:{' '}
                    </span>
                    {activeStandard.practicalExample.opinionImpact}
                  </div>
                </section>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
};
