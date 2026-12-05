import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileText,
  Layers,
  Search,
} from 'lucide-react';
import {
  AccountingStandardDoc,
  AccountingTopicCategory,
  NavSection,
} from '../types/financial';
import { IAS_IFRS_STANDARDS } from '../data/iasIfrsStandards';

interface AccountingStandardsViewProps {
  onNavigate?: (nav: NavSection) => void;
}

type FrameworkFilter = 'ALL' | 'IAS' | 'IFRS' | 'CONCEPTUAL';

const TOPICS: ('ALL' | AccountingTopicCategory)[] = [
  'ALL',
  'Presentation & Reporting',
  'Assets, Leases & Intangibles',
  'Revenue, Taxes & Grants',
  'Liabilities, Provisions & Benefits',
  'Financial Instruments',
  'Group, Consolidation & Equity',
  'Specialized & Sustainability',
];

export const AccountingStandardsView: React.FC<AccountingStandardsViewProps> = ({
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<FrameworkFilter>('ALL');
  const [topicFilter, setTopicFilter] = useState<'ALL' | AccountingTopicCategory>('ALL');
  const [selectedCode, setSelectedCode] = useState<string>('IAS 1');

  const counts = useMemo(() => {
    const ias = IAS_IFRS_STANDARDS.filter((s) => s.standardType === 'IAS').length;
    const ifrs = IAS_IFRS_STANDARDS.filter((s) => s.standardType === 'IFRS').length;
    const conceptual = IAS_IFRS_STANDARDS.filter((s) => s.standardType === 'CONCEPTUAL').length;
    return { total: IAS_IFRS_STANDARDS.length, ias, ifrs, conceptual };
  }, []);

  const filteredStandards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return IAS_IFRS_STANDARDS.filter((std) => {
      if (typeFilter !== 'ALL' && std.standardType !== typeFilter) return false;
      if (topicFilter !== 'ALL' && std.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        std.code.toLowerCase().includes(q) ||
        std.title.toLowerCase().includes(q) ||
        std.topic.toLowerCase().includes(q) ||
        std.objectiveAndScope.toLowerCase().includes(q) ||
        std.statementImpact.toLowerCase().includes(q) ||
        std.workedExample.title.toLowerCase().includes(q) ||
        std.workedExample.scenario.toLowerCase().includes(q) ||
        std.recognitionAndMeasurement.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, typeFilter, topicFilter]);

  const activeStandard: AccountingStandardDoc | undefined = useMemo(() => {
    return (
      filteredStandards.find((s) => s.code === selectedCode) ?? filteredStandards[0]
    );
  }, [filteredStandards, selectedCode]);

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
              <BookOpen className="w-4 h-4" />
              <span>International Accounting Standards Board (IASB / ISSB) Reference</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              International Accounting Standards (All IAS &amp; IFRS)
            </h1>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Complete technical summary covering the Conceptual Framework, IAS 1–41 (plus legacy IAS
              mappings), IFRS 1–19 (including IFRS 18 &amp; 19), and IFRS S1/S2—complete with recognition rules,
              disclosures, financial statement impact, and worked journal &amp; numerical examples.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 text-right">
            <div className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">IAS Coverage</div>
              <div className="text-base font-bold font-mono tabular-nums text-blue-700 dark:text-sky-300">
                {counts.ias}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">IFRS Coverage</div>
              <div className="text-base font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-300">
                {counts.ifrs + counts.conceptual}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Entries</div>
              <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {counts.total}
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-4 pt-4 border-t border-sky-200/70 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search standard code, title, rule, or worked example (e.g. IFRS 16, impairment, lease, ECL)..."
              aria-label="Search IAS and IFRS standards"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div
            className="inline-flex items-center p-1 rounded-lg bg-sky-100/80 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700 shrink-0"
            role="group"
            aria-label="Filter by standard issuer type"
          >
            {(
              [
                { id: 'ALL', label: `All (${counts.total})` },
                { id: 'IAS', label: `IAS (${counts.ias})` },
                { id: 'IFRS', label: `IFRS (${counts.ifrs})` },
                { id: 'CONCEPTUAL', label: 'Framework' },
              ] as { id: FrameworkFilter; label: string }[]
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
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

          <select
            aria-label="Filter by accounting topic"
            value={topicFilter}
            onChange={(e) =>
              setTopicFilter(e.target.value as 'ALL' | AccountingTopicCategory)
            }
            className="px-3 py-2 text-xs font-medium rounded-lg border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 shrink-0"
          >
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic === 'ALL' ? 'All Technical Topics' : topic}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Master-Detail Workspace */}
      {filteredStandards.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No IAS or IFRS standard matches "{searchQuery}". Clear filters or search by another term.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Directory List */}
          <div className="lg:col-span-4 rounded-2xl border border-sky-200/75 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-sky-100 dark:border-slate-800 bg-sky-50/70 dark:bg-slate-900 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>Standards Directory</span>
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
                        {std.status === 'Active' ? std.standardType : 'Legacy Ref'}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2">
                      {std.title}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {std.topic}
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
                      {activeStandard.topic}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`font-medium ${
                        activeStandard.status === 'Active'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {activeStandard.status}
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
                  Effective / Status Note: {activeStandard.effectiveNote}
                </div>
              </div>

              <div className="p-6 space-y-6 text-xs leading-relaxed">
                {/* Objective & Scope */}
                <section className="space-y-1.5">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Objective &amp; Scope</span>
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {activeStandard.objectiveAndScope}
                  </p>
                </section>

                {/* Recognition & Measurement */}
                <section className="space-y-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Core Recognition &amp; Measurement Rules</span>
                  </h3>
                  <ul className="space-y-2">
                    {activeStandard.recognitionAndMeasurement.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-sm bg-blue-600 dark:bg-sky-400 shrink-0" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Presentation & Disclosures + Statement Impact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
                    <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Presentation &amp; Disclosures</span>
                    </h3>
                    <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                      {activeStandard.presentationAndDisclosure.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="rounded-xl border border-sky-200/80 dark:border-sky-900/50 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-sky-900 dark:text-sky-300">
                      Financial Statement Impact
                    </h3>
                    <p className="text-slate-700 dark:text-slate-200">
                      {activeStandard.statementImpact}
                    </p>
                  </section>
                </div>

                {/* Worked Example Box */}
                <section className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/50 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/60 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-950 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                      Worked Practical Example — {activeStandard.workedExample.title}
                    </h3>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 font-medium">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Scenario: </span>
                    {activeStandard.workedExample.scenario}
                  </p>

                  <div className="rounded-lg bg-white/90 dark:bg-slate-950 border border-indigo-100 dark:border-slate-800 p-3.5 space-y-1.5 font-mono text-[11.5px] tabular-nums text-slate-800 dark:text-slate-200">
                    {activeStandard.workedExample.calculationOrJournal.map((line, i) => (
                      <div key={i} className="leading-relaxed">
                        {line}
                      </div>
                    ))}
                  </div>

                  <div className="text-slate-700 dark:text-slate-300 pt-1">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Statement Outcome:{' '}
                    </span>
                    {activeStandard.workedExample.financialImpact}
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
