import * as XLSX from 'xlsx';
import {
  AccountClass,
  BalanceSheetInput,
  CashFlowInput,
  FinancialPeriod,
  IncomeStatementInput,
  JournalEntryRow,
  MappingSource,
  StatementTargetKey,
  TrialBalanceAccount,
} from '../types/financial';

export interface TargetOption {
  key: StatementTargetKey;
  label: string;
  group:
    | 'Income Statement'
    | 'Balance Sheet — Assets'
    | 'Balance Sheet — Liabilities'
    | 'Balance Sheet — Equity'
    | 'Cash Flow Direct'
    | 'Exclusion';
  normalBalance: 'debit' | 'credit';
  accountClass: AccountClass;
}

export const STATEMENT_TARGET_OPTIONS: TargetOption[] = [
  // Income Statement
  { key: 'is.revenue', label: 'Revenue (Net Sales)', group: 'Income Statement', normalBalance: 'credit', accountClass: 'revenue' },
  { key: 'is.cogs', label: 'Cost of Goods Sold (COGS)', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },
  { key: 'is.rdExpense', label: 'R&D / Product Expense', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },
  { key: 'is.smExpense', label: 'Sales & Marketing', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },
  { key: 'is.gaExpense', label: 'General & Administrative', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },
  { key: 'is.depreciationAmortization', label: 'Depreciation & Amortization', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },
  { key: 'is.interestExpense', label: 'Interest Expense', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },
  { key: 'is.taxExpense', label: 'Income Tax Expense', group: 'Income Statement', normalBalance: 'debit', accountClass: 'expense' },

  // Balance Sheet - Assets
  { key: 'bs.cashAndEquivalents', label: 'Cash & Cash Equivalents', group: 'Balance Sheet — Assets', normalBalance: 'debit', accountClass: 'asset' },
  { key: 'bs.accountsReceivable', label: 'Accounts Receivable', group: 'Balance Sheet — Assets', normalBalance: 'debit', accountClass: 'asset' },
  { key: 'bs.inventory', label: 'Inventory', group: 'Balance Sheet — Assets', normalBalance: 'debit', accountClass: 'asset' },
  { key: 'bs.otherCurrentAssets', label: 'Other Current Assets', group: 'Balance Sheet — Assets', normalBalance: 'debit', accountClass: 'asset' },
  { key: 'bs.ppeNet', label: 'PP&E (Net / Accum. Depr.)', group: 'Balance Sheet — Assets', normalBalance: 'debit', accountClass: 'asset' },
  { key: 'bs.intangibleAssets', label: 'Intangibles & Other Non-Current Assets', group: 'Balance Sheet — Assets', normalBalance: 'debit', accountClass: 'asset' },

  // Balance Sheet - Liabilities
  { key: 'bs.accountsPayable', label: 'Accounts Payable', group: 'Balance Sheet — Liabilities', normalBalance: 'credit', accountClass: 'liability' },
  { key: 'bs.shortTermDebt', label: 'Short-Term Debt / Overdraft', group: 'Balance Sheet — Liabilities', normalBalance: 'credit', accountClass: 'liability' },
  { key: 'bs.otherCurrentLiabilities', label: 'Other Current / Accrued Liabilities', group: 'Balance Sheet — Liabilities', normalBalance: 'credit', accountClass: 'liability' },
  { key: 'bs.longTermDebt', label: 'Long-Term Debt / Bonds', group: 'Balance Sheet — Liabilities', normalBalance: 'credit', accountClass: 'liability' },
  { key: 'bs.otherNonCurrentLiabilities', label: 'Other Non-Current Liabilities', group: 'Balance Sheet — Liabilities', normalBalance: 'credit', accountClass: 'liability' },

  // Balance Sheet - Equity
  { key: 'bs.commonStock', label: 'Common Stock & Paid-In Capital', group: 'Balance Sheet — Equity', normalBalance: 'credit', accountClass: 'equity' },
  { key: 'bs.retainedEarnings', label: 'Retained Earnings / Reserves', group: 'Balance Sheet — Equity', normalBalance: 'credit', accountClass: 'equity' },

  // Cash Flow / Exclusion
  { key: 'cf.capex', label: 'CapEx Addition (Direct CF)', group: 'Cash Flow Direct', normalBalance: 'debit', accountClass: 'asset' },
  { key: 'cf.dividendsPaid', label: 'Dividends Paid / Declared', group: 'Cash Flow Direct', normalBalance: 'debit', accountClass: 'equity' },
  { key: 'ignore', label: 'Exclude / Subtotal Row', group: 'Exclusion', normalBalance: 'debit', accountClass: 'asset' },
];

const TARGET_OPTION_MAP = new Map<StatementTargetKey, TargetOption>(
  STATEMENT_TARGET_OPTIONS.map((opt) => [opt.key, opt])
);

const EXPLICIT_LABEL_ALIASES: Record<string, StatementTargetKey> = {
  revenue: 'is.revenue',
  'net sales': 'is.revenue',
  sales: 'is.revenue',
  cogs: 'is.cogs',
  'cost of goods sold': 'is.cogs',
  'r&d': 'is.rdExpense',
  'r&d expense': 'is.rdExpense',
  'sales & marketing': 'is.smExpense',
  'general & administrative': 'is.gaExpense',
  'depreciation & amortization': 'is.depreciationAmortization',
  'interest expense': 'is.interestExpense',
  'income tax expense': 'is.taxExpense',
  cash: 'bs.cashAndEquivalents',
  'cash & equivalents': 'bs.cashAndEquivalents',
  'cash & cash equivalents': 'bs.cashAndEquivalents',
  'accounts receivable': 'bs.accountsReceivable',
  inventory: 'bs.inventory',
  'other current assets': 'bs.otherCurrentAssets',
  'pp&e': 'bs.ppeNet',
  'pp&e net': 'bs.ppeNet',
  'property, plant & equipment': 'bs.ppeNet',
  'intangible assets': 'bs.intangibleAssets',
  'accounts payable': 'bs.accountsPayable',
  'short-term debt': 'bs.shortTermDebt',
  'other current liabilities': 'bs.otherCurrentLiabilities',
  'long-term debt': 'bs.longTermDebt',
  'other non-current liabilities': 'bs.otherNonCurrentLiabilities',
  'common stock': 'bs.commonStock',
  'retained earnings': 'bs.retainedEarnings',
  capex: 'cf.capex',
  'dividends paid': 'cf.dividendsPaid',
  ignore: 'ignore',
  exclude: 'ignore',
};

const KEYWORD_RULES: { pattern: RegExp; target: StatementTargetKey }[] = [
  // Contra / specific PP&E & Intangibles before generic depreciation expense
  { pattern: /accumulated\s*(depr|depreciation)|property,?\s*plant|pp&e|machinery|equipment|buildings?|land|vehicles?|leasehold\s*improve|right[- ]of[- ]use/i, target: 'bs.ppeNet' },
  { pattern: /goodwill|patents?|trademark|software\s*asset|intangible|accumulated\s*amort/i, target: 'bs.intangibleAssets' },

  // Specific Payables & Current Liabilities before Expense keywords
  { pattern: /accounts?\s*payable|trade\s*(payable|creditor)|vendors?\s*payable/i, target: 'bs.accountsPayable' },
  { pattern: /short[- ]?term\s*(debt|loan|borrowing)|bank\s*overdraft|credit\s*line|revolver|current\s*portion\s*of.*debt|notes?\s*payable/i, target: 'bs.shortTermDebt' },
  { pattern: /accrued|unearned\s*revenue|deferred\s*revenue|wages?\s*payable|salaries?\s*payable|tax(es)?\s*payable|vat\s*payable|gst\s*payable|interest\s*payable|other\s*current\s*liab/i, target: 'bs.otherCurrentLiabilities' },
  { pattern: /long[- ]?term\s*(debt|loan|borrowing)|bonds?\s*payable|term\s*loan|mortgage|debenture|lease\s*liabilit/i, target: 'bs.longTermDebt' },
  { pattern: /deferred\s*tax\s*liab|pension|post[- ]?retirement|other\s*(non[- ]?current|long[- ]?term)\s*liab|provisions?/i, target: 'bs.otherNonCurrentLiabilities' },

  // Equity
  { pattern: /common\s*stock|share\s*capital|paid[- ]?in\s*capital|apic|treasury\s*stock|share\s*premium/i, target: 'bs.commonStock' },
  { pattern: /retained\s*earnings|accumulated\s*(profit|deficit|earnings)|general\s*reserve|opening\s*equity|owner'?s?\s*equity/i, target: 'bs.retainedEarnings' },
  { pattern: /dividends?\s*(paid|declared)?/i, target: 'cf.dividendsPaid' },

  // Assets (Cash, AR, Inventory, Other CA)
  { pattern: /cash|petty\s*cash|bank\s*(balance|account|checking|savings)|money\s*market|fdr|fixed\s*deposit|short[- ]?term\s*treasury/i, target: 'bs.cashAndEquivalents' },
  { pattern: /accounts?\s*receivable|trade\s*(receivable|debtor)|allowance\s*for\s*doubtful|billed\s*receivable/i, target: 'bs.accountsReceivable' },
  { pattern: /inventor(y|ies)|finished\s*goods|raw\s*material|work\s*in\s*(progress|process)|merchandise\s*stock/i, target: 'bs.inventory' },
  { pattern: /prepaid|advance\s*(to|payment)|vat\s*receivable|input\s*tax|security\s*deposit|other\s*current\s*asset/i, target: 'bs.otherCurrentAssets' },

  // Income Statement
  { pattern: /sales\s*(revenue|return|discount)|product\s*sales|service\s*revenue|fee\s*income|subscription\s*revenue|turnover|gross\s*sales|revenue/i, target: 'is.revenue' },
  { pattern: /cost\s*of\s*(goods\s*sold|sales|revenue|service)|cogs|direct\s*(labor|material)|freight[- ]?in|manufacturing\s*cost|purchases/i, target: 'is.cogs' },
  { pattern: /r\s*&?\s*d|research|engineering|product\s*dev/i, target: 'is.rdExpense' },
  { pattern: /sales\s*(and|&)\s*marketing|marketing|advertising|promotional|commission|brand/i, target: 'is.smExpense' },
  { pattern: /depreciation|amortization|d\s*&?\s*a/i, target: 'is.depreciationAmortization' },
  { pattern: /interest\s*(expense|paid|cost)|finance\s*(cost|charge)|bank\s*charges?\s*&\s*interest/i, target: 'is.interestExpense' },
  { pattern: /income\s*tax|corporate\s*tax|tax\s*provision|tax\s*expense/i, target: 'is.taxExpense' },
  { pattern: /general\s*(and|&)\s*admin|g\s*&?\s*a|admin|rent|utilit|office|payroll|salaries|wages|insurance|audit|legal|professional\s*fee|travel/i, target: 'is.gaExpense' },
];

export function inferAccountClass(
  accountCode: string,
  accountName: string,
  explicitClass?: string,
  mappedTarget?: StatementTargetKey | ''
): AccountClass {
  if (mappedTarget && mappedTarget !== 'ignore') {
    const opt = TARGET_OPTION_MAP.get(mappedTarget);
    if (opt) return opt.accountClass;
  }

  if (explicitClass) {
    const c = explicitClass.trim().toLowerCase();
    if (/asset/.test(c)) return 'asset';
    if (/liab/.test(c)) return 'liability';
    if (/equity|capital|reserve/.test(c)) return 'equity';
    if (/rev|sales|income/.test(c) && !/expense/.test(c)) return 'revenue';
    if (/exp|cost|cogs/.test(c)) return 'expense';
  }

  const digits = accountCode.replace(/\D/g, '');
  if (digits.length > 0) {
    const first = digits[0];
    if (first === '1') return 'asset';
    if (first === '2') return 'liability';
    if (first === '3') return 'equity';
    if (first === '4') return 'revenue';
    if (['5', '6', '7', '8', '9'].includes(first)) return 'expense';
  }

  if (/payable|debt|loan|accrued|unearned|deferred\s*rev/i.test(accountName)) return 'liability';
  if (/equity|stock|capital|retained/i.test(accountName)) return 'equity';
  if (/sales|revenue|turnover/i.test(accountName)) return 'revenue';
  if (/expense|cogs|cost|salary|rent|tax|interest|depreciation/i.test(accountName)) return 'expense';
  return 'asset';
}

export function autoMapAccount(
  accountCode: string,
  accountName: string,
  explicitClass?: string,
  explicitTargetRaw?: string
): {
  mappedTarget: StatementTargetKey | '';
  mappingSource: MappingSource;
  accountClass: AccountClass;
  normalBalance: 'debit' | 'credit';
} {
  // 1. Explicit target from template
  if (explicitTargetRaw && explicitTargetRaw.trim()) {
    const raw = explicitTargetRaw.trim();
    if (TARGET_OPTION_MAP.has(raw as StatementTargetKey)) {
      const key = raw as StatementTargetKey;
      const opt = TARGET_OPTION_MAP.get(key)!;
      return {
        mappedTarget: key,
        mappingSource: 'explicit',
        accountClass: inferAccountClass(accountCode, accountName, explicitClass, key),
        normalBalance: opt.normalBalance,
      };
    }
    const alias = EXPLICIT_LABEL_ALIASES[raw.toLowerCase()];
    if (alias) {
      const opt = TARGET_OPTION_MAP.get(alias)!;
      return {
        mappedTarget: alias,
        mappingSource: 'explicit',
        accountClass: inferAccountClass(accountCode, accountName, explicitClass, alias),
        normalBalance: opt.normalBalance,
      };
    }
  }

  // 2. Keyword match on Account Name
  for (const rule of KEYWORD_RULES) {
    if (rule.pattern.test(accountName)) {
      const opt = TARGET_OPTION_MAP.get(rule.target)!;
      return {
        mappedTarget: rule.target,
        mappingSource: 'keyword',
        accountClass: inferAccountClass(accountCode, accountName, explicitClass, rule.target),
        normalBalance: opt.normalBalance,
      };
    }
  }

  // 3. GL Account Code Range match (standard 4-digit COA)
  const numericCode = Number(accountCode.replace(/\D/g, '').slice(0, 4));
  let rangeTarget: StatementTargetKey | '' = '';
  if (Number.isFinite(numericCode) && numericCode >= 1000) {
    if (numericCode < 1100) rangeTarget = 'bs.cashAndEquivalents';
    else if (numericCode < 1200) rangeTarget = 'bs.accountsReceivable';
    else if (numericCode < 1300) rangeTarget = 'bs.inventory';
    else if (numericCode < 1500) rangeTarget = 'bs.otherCurrentAssets';
    else if (numericCode < 1700) rangeTarget = 'bs.ppeNet';
    else if (numericCode < 2000) rangeTarget = 'bs.intangibleAssets';
    else if (numericCode < 2100) rangeTarget = 'bs.accountsPayable';
    else if (numericCode < 2200) rangeTarget = 'bs.shortTermDebt';
    else if (numericCode < 2500) rangeTarget = 'bs.otherCurrentLiabilities';
    else if (numericCode < 2800) rangeTarget = 'bs.longTermDebt';
    else if (numericCode < 3000) rangeTarget = 'bs.otherNonCurrentLiabilities';
    else if (numericCode < 3200) rangeTarget = 'bs.commonStock';
    else if (numericCode < 4000) rangeTarget = 'bs.retainedEarnings';
    else if (numericCode < 5000) rangeTarget = 'is.revenue';
    else if (numericCode < 6000) rangeTarget = 'is.cogs';
    else if (numericCode < 6300) rangeTarget = 'is.rdExpense';
    else if (numericCode < 6600) rangeTarget = 'is.smExpense';
    else if (numericCode < 6900) rangeTarget = 'is.gaExpense';
    else if (numericCode < 7000) rangeTarget = 'is.depreciationAmortization';
    else if (numericCode < 7500) rangeTarget = 'is.interestExpense';
    else if (numericCode < 9000) rangeTarget = 'is.taxExpense';
  }

  if (rangeTarget) {
    const opt = TARGET_OPTION_MAP.get(rangeTarget)!;
    return {
      mappedTarget: rangeTarget,
      mappingSource: 'code_range',
      accountClass: opt.accountClass,
      normalBalance: opt.normalBalance,
    };
  }

  const cls = inferAccountClass(accountCode, accountName, explicitClass);
  return {
    mappedTarget: '',
    mappingSource: 'unmapped',
    accountClass: cls,
    normalBalance: cls === 'liability' || cls === 'equity' || cls === 'revenue' ? 'credit' : 'debit',
  };
}

function parseNumeric(raw: unknown): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  if (typeof raw !== 'string') return 0;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '-' || trimmed === '—') return 0;
  const isParen = /^\(.*\)$/.test(trimmed);
  const cleaned = trimmed.replace(/[$,€£¥৳₹%\s,()]/g, '');
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return 0;
  return isParen ? -Math.abs(n) : n;
}

function excelSerialToIsoDate(serial: number): string {
  const utcDays = Math.floor(serial - 25569);
  const d = new Date(utcDays * 86400 * 1000);
  if (Number.isNaN(d.getTime())) return String(serial);
  return d.toISOString().slice(0, 10);
}

function normalizeDateCell(raw: unknown): string {
  if (typeof raw === 'number' && raw > 25000 && raw < 70000) {
    return excelSerialToIsoDate(raw);
  }
  return String(raw ?? '').trim();
}

function derivePeriodFromDate(dateStr: string): string {
  const m = dateStr.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) {
    const year = m[1];
    const month = Number(m[2]);
    const q = Math.ceil(Math.max(1, Math.min(12, month)) / 3);
    return `Q${q} ${year}`;
  }
  const m2 = dateStr.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (m2) {
    const month = Number(m2[1]);
    const year = m2[3];
    const q = Math.ceil(Math.max(1, Math.min(12, month)) / 3);
    return `Q${q} ${year}`;
  }
  return 'Period 1';
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export interface JournalAuditSummary {
  totalLines: number;
  totalVouchers: number;
  totalDebits: number;
  totalCredits: number;
  variance: number;
  unbalancedVouchers: { entryId: string; debit: number; credit: number; diff: number }[];
  periodsDetected: string[];
}

export function auditJournalEntries(entries: JournalEntryRow[]): JournalAuditSummary {
  const voucherTotals = new Map<string, { debit: number; credit: number }>();
  const periodSet = new Set<string>();
  let totalDebits = 0;
  let totalCredits = 0;

  for (const row of entries) {
    totalDebits += row.debit;
    totalCredits += row.credit;
    if (row.periodLabel) periodSet.add(row.periodLabel);
    const key = row.entryId || row.id;
    const prev = voucherTotals.get(key) ?? { debit: 0, credit: 0 };
    voucherTotals.set(key, {
      debit: prev.debit + row.debit,
      credit: prev.credit + row.credit,
    });
  }

  const unbalancedVouchers: { entryId: string; debit: number; credit: number; diff: number }[] = [];
  voucherTotals.forEach((v, entryId) => {
    const diff = Number((v.debit - v.credit).toFixed(2));
    if (Math.abs(diff) > 0.01) {
      unbalancedVouchers.push({
        entryId,
        debit: Number(v.debit.toFixed(2)),
        credit: Number(v.credit.toFixed(2)),
        diff,
      });
    }
  });

  return {
    totalLines: entries.length,
    totalVouchers: voucherTotals.size,
    totalDebits: Number(totalDebits.toFixed(2)),
    totalCredits: Number(totalCredits.toFixed(2)),
    variance: Number((totalDebits - totalCredits).toFixed(2)),
    unbalancedVouchers,
    periodsDetected: Array.from(periodSet),
  };
}

export function parseJournalDumpMatrix(rows: unknown[][]): {
  entries: JournalEntryRow[];
  warnings: string[];
} {
  const nonEmpty = rows.filter(
    (r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== '')
  );
  if (nonEmpty.length < 2) {
    return {
      entries: [],
      warnings: ['Journal dump needs a header row and at least one posting line.'],
    };
  }

  let headerIdx = 0;
  for (let i = 0; i < Math.min(nonEmpty.length, 6); i++) {
    const joined = nonEmpty[i].map((c) => String(c ?? '').toLowerCase()).join('|');
    if (/debit|credit|account|voucher|entry/.test(joined)) {
      headerIdx = i;
      break;
    }
  }

  const headers = nonEmpty[headerIdx].map((c) => String(c ?? '').trim().toLowerCase());
  const findCol = (re: RegExp) => headers.findIndex((h) => re.test(h));

  const colEntryId = findCol(/^(entry\s*id|je\s*(no|id|#)|voucher(\s*no)?|doc(\s*no)?|ref(erence)?)$/i);
  const colDate = findCol(/^(posting\s*)?date$/i);
  const colPeriod = findCol(/^(fiscal\s*)?period$/i);
  const colCode = findCol(/^(account\s*code|gl\s*code|acct\s*(code|no|#)|code)$/i);
  const colName = findCol(/^(account(\s*name)?|gl\s*account|account\s*title|particulars)$/i);
  const colClass = findCol(/^(account\s*(type|class)|type|class)$/i);
  const colDebit = findCol(/^(debit|dr(\s*amount)?)$/i);
  const colCredit = findCol(/^(credit|cr(\s*amount)?)$/i);
  const colAmount = findCol(/^(net\s*)?amount$/i);
  const colDesc = findCol(/^(description|memo|narration|line\s*memo|remarks)$/i);

  if (colName === -1 && colCode === -1) {
    return {
      entries: [],
      warnings: ['Could not detect Account Code or Account Name column in the Journal Entry dump.'],
    };
  }
  if (colDebit === -1 && colCredit === -1 && colAmount === -1) {
    return {
      entries: [],
      warnings: ['Could not detect Debit / Credit or Amount columns in the Journal Entry dump.'],
    };
  }

  const entries: JournalEntryRow[] = [];
  for (let r = headerIdx + 1; r < nonEmpty.length; r++) {
    const row = nonEmpty[r];
    const accountCode = colCode >= 0 ? String(row[colCode] ?? '').trim() : '';
    const accountName = colName >= 0 ? String(row[colName] ?? '').trim() : accountCode;
    if (!accountCode && !accountName) continue;

    let debit = colDebit >= 0 ? Math.max(0, parseNumeric(row[colDebit])) : 0;
    let credit = colCredit >= 0 ? Math.max(0, parseNumeric(row[colCredit])) : 0;

    if (colDebit === -1 && colCredit === -1 && colAmount >= 0) {
      const amt = parseNumeric(row[colAmount]);
      if (amt >= 0) debit = amt;
      else credit = Math.abs(amt);
    }

    if (debit === 0 && credit === 0) continue;

    const dateStr = colDate >= 0 ? normalizeDateCell(row[colDate]) : '';
    const periodRaw = colPeriod >= 0 ? String(row[colPeriod] ?? '').trim() : '';
    const periodLabel = periodRaw || (dateStr ? derivePeriodFromDate(dateStr) : 'Period 1');
    const explicitClass = colClass >= 0 ? String(row[colClass] ?? '').trim() : undefined;

    entries.push({
      id: `je-row-${r}-${Date.now()}`,
      entryId: colEntryId >= 0 ? String(row[colEntryId] ?? '').trim() || `JE-${r}` : `JE-${r}`,
      date: dateStr,
      periodLabel,
      accountCode,
      accountName: accountName || accountCode,
      accountClass: explicitClass
        ? inferAccountClass(accountCode, accountName, explicitClass)
        : undefined,
      debit: Number(debit.toFixed(4)),
      credit: Number(credit.toFixed(4)),
      description: colDesc >= 0 ? String(row[colDesc] ?? '').trim() : '',
    });
  }

  return {
    entries,
    warnings: entries.length === 0 ? ['No valid non-zero journal lines found.'] : [],
  };
}

export function parseJournalDumpDelimited(text: string): {
  entries: JournalEntryRow[];
  warnings: string[];
} {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { entries: [], warnings: ['Paste at least a header row and one journal line.'] };
  }
  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const matrix = lines.map((l) => splitDelimitedLine(l, delimiter));
  return parseJournalDumpMatrix(matrix);
}

export async function parseJournalDumpFile(file: File): Promise<{
  entries: JournalEntryRow[];
  warnings: string[];
}> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
    return parseJournalDumpDelimited(await file.text());
  }
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName =
    wb.SheetNames.find((n) => /journal|je|dump|ledger|gl/i.test(n)) ?? wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
  return parseJournalDumpMatrix(matrix);
}

export function journalEntriesToTrialBalance(
  entries: JournalEntryRow[],
  options: {
    cumulativeBalanceSheet: boolean;
    existingMappings?: Record<string, StatementTargetKey | ''>;
  }
): {
  accounts: TrialBalanceAccount[];
  periodLabels: string[];
} {
  const periodLabels: string[] = [];
  const periodSet = new Set<string>();
  for (const e of entries) {
    const lbl = e.periodLabel || 'Period 1';
    if (!periodSet.has(lbl)) {
      periodSet.add(lbl);
      periodLabels.push(lbl);
    }
  }

  interface AccBucket {
    key: string;
    accountCode: string;
    accountName: string;
    explicitClass?: AccountClass;
    periodicNet: Record<string, number>;
  }

  const buckets = new Map<string, AccBucket>();
  for (const e of entries) {
    const code = e.accountCode.trim();
    const name = e.accountName.trim();
    const key = code ? `${code}::${name.toLowerCase()}` : name.toLowerCase();
    let b = buckets.get(key);
    if (!b) {
      b = {
        key,
        accountCode: code,
        accountName: name || code,
        explicitClass: e.accountClass,
        periodicNet: {},
      };
      buckets.set(key, b);
    }
    const p = e.periodLabel || 'Period 1';
    b.periodicNet[p] = (b.periodicNet[p] ?? 0) + (e.debit - e.credit);
  }

  const accounts: TrialBalanceAccount[] = [];
  buckets.forEach((b) => {
    const auto = autoMapAccount(
      b.accountCode,
      b.accountName,
      b.explicitClass,
      undefined
    );
    const overrideKey = b.accountCode || b.accountName;
    const savedTarget = options.existingMappings?.[overrideKey] ?? options.existingMappings?.[b.accountName];
    const mappedTarget = savedTarget !== undefined ? savedTarget : auto.mappedTarget;
    const mappingSource: MappingSource =
      savedTarget !== undefined
        ? savedTarget
          ? 'manual'
          : 'unmapped'
        : auto.mappingSource;

    const effectiveClass = inferAccountClass(
      b.accountCode,
      b.accountName,
      b.explicitClass,
      mappedTarget
    );
    const isBalanceSheetAccount =
      effectiveClass === 'asset' || effectiveClass === 'liability' || effectiveClass === 'equity';

    const netByPeriod: Record<string, number> = {};
    let running = 0;
    for (const pLabel of periodLabels) {
      const pVal = b.periodicNet[pLabel] ?? 0;
      if (options.cumulativeBalanceSheet && isBalanceSheetAccount) {
        running += pVal;
        netByPeriod[pLabel] = Number(running.toFixed(4));
      } else {
        netByPeriod[pLabel] = Number(pVal.toFixed(4));
      }
    }

    accounts.push({
      id: `tb-${b.key}`,
      accountCode: b.accountCode,
      accountName: b.accountName,
      accountClass: effectiveClass,
      normalBalance:
        mappedTarget && mappedTarget !== 'ignore'
          ? TARGET_OPTION_MAP.get(mappedTarget)?.normalBalance ?? auto.normalBalance
          : auto.normalBalance,
      netByPeriod,
      mappedTarget,
      mappingSource,
    });
  });

  accounts.sort((a, b) => a.accountCode.localeCompare(b.accountCode) || a.accountName.localeCompare(b.accountName));
  return { accounts, periodLabels };
}

export function parseTrialBalanceMatrix(rows: unknown[][]): {
  accounts: TrialBalanceAccount[];
  periodLabels: string[];
  warnings: string[];
} {
  const nonEmpty = rows.filter(
    (r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== '')
  );
  if (nonEmpty.length < 2) {
    return {
      accounts: [],
      periodLabels: [],
      warnings: ['Trial Balance sheet needs a header row and at least one account row.'],
    };
  }

  let headerIdx = 0;
  for (let i = 0; i < Math.min(nonEmpty.length, 6); i++) {
    const joined = nonEmpty[i].map((c) => String(c ?? '').toLowerCase()).join('|');
    if (/account|debit|credit|gl|code|q[1-4]|fy|20\d{2}/.test(joined)) {
      headerIdx = i;
      break;
    }
  }

  const headers = nonEmpty[headerIdx].map((c) => String(c ?? '').trim());
  const lowerHeaders = headers.map((h) => h.toLowerCase());
  const findCol = (re: RegExp) => lowerHeaders.findIndex((h) => re.test(h));

  const colCode = findCol(/^(account\s*code|gl\s*code|acct\s*(code|no|#)|code)$/i);
  const colName = findCol(/^(account(\s*name)?|gl\s*account|account\s*title|particulars|line\s*item)$/i);
  const colClass = findCol(/^(account\s*(type|class)|type|class|category)$/i);
  const colNormal = findCol(/^(normal(\s*balance)?|dr\/cr)$/i);
  const colMapping = findCol(/^(mapped\s*to|mapping|target(\s*statement)?(\s*field)?|fs\s*line)$/i);
  const colDebit = findCol(/^(debit|dr(\s*balance)?)$/i);
  const colCredit = findCol(/^(credit|cr(\s*balance)?)$/i);
  const colPeriod = findCol(/^(fiscal\s*)?period$/i);

  if (colName === -1 && colCode === -1) {
    return {
      accounts: [],
      periodLabels: [],
      warnings: ['Could not identify Account Code or Account Name columns in Trial Balance.'],
    };
  }

  // Case A: Debit / Credit columns
  if (colDebit !== -1 || colCredit !== -1) {
    const periodLabels: string[] = [];
    const periodSet = new Set<string>();
    const mapByAcc = new Map<string, TrialBalanceAccount>();

    for (let r = headerIdx + 1; r < nonEmpty.length; r++) {
      const row = nonEmpty[r];
      const code = colCode >= 0 ? String(row[colCode] ?? '').trim() : '';
      const name = colName >= 0 ? String(row[colName] ?? '').trim() : code;
      if (!code && !name) continue;
      if (/^total/i.test(name)) continue;

      const dr = colDebit >= 0 ? parseNumeric(row[colDebit]) : 0;
      const cr = colCredit >= 0 ? parseNumeric(row[colCredit]) : 0;
      const pLabel = colPeriod >= 0 ? String(row[colPeriod] ?? '').trim() || 'Period 1' : 'Period 1';
      if (!periodSet.has(pLabel)) {
        periodSet.add(pLabel);
        periodLabels.push(pLabel);
      }

      const explicitClass = colClass >= 0 ? String(row[colClass] ?? '').trim() : undefined;
      const explicitMap = colMapping >= 0 ? String(row[colMapping] ?? '').trim() : undefined;
      const auto = autoMapAccount(code, name, explicitClass, explicitMap);

      const accKey = code ? `${code}::${name.toLowerCase()}` : name.toLowerCase();
      let acc = mapByAcc.get(accKey);
      if (!acc) {
        acc = {
          id: `tb-${accKey}-${r}`,
          accountCode: code,
          accountName: name,
          accountClass: auto.accountClass,
          normalBalance:
            colNormal >= 0 && /cr/i.test(String(row[colNormal] ?? ''))
              ? 'credit'
              : auto.normalBalance,
          netByPeriod: {},
          mappedTarget: auto.mappedTarget,
          mappingSource: auto.mappingSource,
        };
        mapByAcc.set(accKey, acc);
      }
      acc.netByPeriod[pLabel] = (acc.netByPeriod[pLabel] ?? 0) + Number((dr - cr).toFixed(4));
    }

    return {
      accounts: Array.from(mapByAcc.values()),
      periodLabels: periodLabels.length > 0 ? periodLabels : ['Period 1'],
      warnings: [],
    };
  }

  // Case B: Multi-period columns (e.g., Q1 2025, Q2 2025...)
  const reservedCols = new Set([colCode, colName, colClass, colNormal, colMapping, colPeriod]);
  const periodCols: { idx: number; label: string }[] = [];
  headers.forEach((h, idx) => {
    if (!reservedCols.has(idx) && h && !/^(notes?|status|source)$/i.test(h)) {
      periodCols.push({ idx, label: h });
    }
  });

  if (periodCols.length === 0) {
    return {
      accounts: [],
      periodLabels: [],
      warnings: ['No Debit/Credit or Period balance columns found in Trial Balance.'],
    };
  }

  // Detect whether multi-period columns are already signed (sum near zero) or unsigned natural balances
  const rawRows: {
    code: string;
    name: string;
    explicitClass?: string;
    explicitNormal?: string;
    explicitMap?: string;
    vals: Record<string, number>;
  }[] = [];

  for (let r = headerIdx + 1; r < nonEmpty.length; r++) {
    const row = nonEmpty[r];
    const code = colCode >= 0 ? String(row[colCode] ?? '').trim() : '';
    const name = colName >= 0 ? String(row[colName] ?? '').trim() : code;
    if (!code && !name) continue;
    if (/^total/i.test(name)) continue;

    const vals: Record<string, number> = {};
    periodCols.forEach((pc) => {
      vals[pc.label] = parseNumeric(row[pc.idx]);
    });

    rawRows.push({
      code,
      name,
      explicitClass: colClass >= 0 ? String(row[colClass] ?? '').trim() : undefined,
      explicitNormal: colNormal >= 0 ? String(row[colNormal] ?? '').trim() : undefined,
      explicitMap: colMapping >= 0 ? String(row[colMapping] ?? '').trim() : undefined,
      vals,
    });
  }

  const firstPeriodLabel = periodCols[0].label;
  const rawSumFirst = rawRows.reduce((s, r) => s + (r.vals[firstPeriodLabel] ?? 0), 0);
  const rawAbsSumFirst = rawRows.reduce((s, r) => s + Math.abs(r.vals[firstPeriodLabel] ?? 0), 0);
  const alreadySigned = rawAbsSumFirst > 0 && Math.abs(rawSumFirst) <= rawAbsSumFirst * 0.05;

  const accounts: TrialBalanceAccount[] = rawRows.map((rr, idx) => {
    const auto = autoMapAccount(rr.code, rr.name, rr.explicitClass, rr.explicitMap);
    const normalBalance: 'debit' | 'credit' = rr.explicitNormal
      ? /cr/i.test(rr.explicitNormal)
        ? 'credit'
        : 'debit'
      : auto.normalBalance;

    const netByPeriod: Record<string, number> = {};
    periodCols.forEach((pc) => {
      const v = rr.vals[pc.label] ?? 0;
      netByPeriod[pc.label] = alreadySigned
        ? Number(v.toFixed(4))
        : normalBalance === 'credit'
        ? Number((-v).toFixed(4))
        : Number(v.toFixed(4));
    });

    return {
      id: `tb-${idx}-${rr.code || rr.name}`,
      accountCode: rr.code,
      accountName: rr.name,
      accountClass: auto.accountClass,
      normalBalance,
      netByPeriod,
      mappedTarget: auto.mappedTarget,
      mappingSource: auto.mappingSource,
    };
  });

  return {
    accounts,
    periodLabels: periodCols.map((c) => c.label),
    warnings: [],
  };
}

export function parseTrialBalanceDelimited(text: string): {
  accounts: TrialBalanceAccount[];
  periodLabels: string[];
  warnings: string[];
} {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return {
      accounts: [],
      periodLabels: [],
      warnings: ['Paste at least a header row and one Trial Balance account row.'],
    };
  }
  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const matrix = lines.map((l) => splitDelimitedLine(l, delimiter));
  return parseTrialBalanceMatrix(matrix);
}

export async function parseTrialBalanceFile(file: File): Promise<{
  accounts: TrialBalanceAccount[];
  periodLabels: string[];
  warnings: string[];
}> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
    return parseTrialBalanceDelimited(await file.text());
  }
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName =
    wb.SheetNames.find((n) => /trial\s*balance|tb|mapping|coa/i.test(n)) ?? wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
  return parseTrialBalanceMatrix(matrix);
}

export interface PreparedStatementsResult {
  periods: FinancialPeriod[];
  periodAudit: {
    periodLabel: string;
    totalDebits: number;
    totalCredits: number;
    tbVariance: number;
    netIncomeClosed: number;
    bsDeltaBeforeClose: number;
    bsDeltaAfterClose: number;
    unmappedCount: number;
  }[];
}

export function prepareStatementsFromTrialBalance(
  accounts: TrialBalanceAccount[],
  periodLabels: string[],
  options: {
    closeNetIncomeMode: 'auto' | 'always' | 'never';
    deriveIndirectCashFlow: boolean;
  }
): PreparedStatementsResult {
  const periods: FinancialPeriod[] = [];
  const periodAudit: PreparedStatementsResult['periodAudit'] = [];

  let cumulativeNetIncome = 0;

  periodLabels.forEach((label, pIdx) => {
    const is: IncomeStatementInput = {
      revenue: 0,
      cogs: 0,
      rdExpense: 0,
      smExpense: 0,
      gaExpense: 0,
      depreciationAmortization: 0,
      interestExpense: 0,
      taxExpense: 0,
    };

    const bs: BalanceSheetInput = {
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
    };

    let directCapex = 0;
    let directDividends = 0;
    let totalDebits = 0;
    let totalCredits = 0;
    let unmappedCount = 0;

    for (const acc of accounts) {
      const net = acc.netByPeriod[label] ?? 0;
      if (net >= 0) totalDebits += net;
      else totalCredits += Math.abs(net);

      if (!acc.mappedTarget) {
        if (Math.abs(net) > 0.001) unmappedCount++;
        continue;
      }
      if (acc.mappedTarget === 'ignore') continue;

      const opt = TARGET_OPTION_MAP.get(acc.mappedTarget);
      if (!opt) continue;

      // Convert signed (DR - CR) to statement natural value
      const naturalVal = opt.normalBalance === 'credit' ? -net : net;
      const [section, field] = acc.mappedTarget.split('.') as ['is' | 'bs' | 'cf', string];

      if (section === 'is') {
        const k = field as keyof IncomeStatementInput;
        is[k] = Number((is[k] + naturalVal).toFixed(4));
      } else if (section === 'bs') {
        const k = field as keyof BalanceSheetInput;
        bs[k] = Number((bs[k] + naturalVal).toFixed(4));
      } else if (section === 'cf') {
        if (field === 'capex') directCapex += Math.abs(naturalVal);
        if (field === 'dividendsPaid') directDividends += Math.abs(naturalVal);
      }
    }

    const grossProfit = is.revenue - is.cogs;
    const totalOpEx = is.rdExpense + is.smExpense + is.gaExpense + is.depreciationAmortization;
    const ebit = grossProfit - totalOpEx;
    const netIncome = ebit - is.interestExpense - is.taxExpense;
    cumulativeNetIncome += netIncome;

    const totalAssets =
      bs.cashAndEquivalents +
      bs.accountsReceivable +
      bs.inventory +
      bs.otherCurrentAssets +
      bs.ppeNet +
      bs.intangibleAssets;
    const totalLiabBefore =
      bs.accountsPayable +
      bs.shortTermDebt +
      bs.otherCurrentLiabilities +
      bs.longTermDebt +
      bs.otherNonCurrentLiabilities;
    const totalEqBefore = bs.commonStock + bs.retainedEarnings;
    const bsDeltaBeforeClose = Number((totalAssets - (totalLiabBefore + totalEqBefore)).toFixed(2));

    // Close Net Income minus dividends into Retained Earnings when applicable
    let netIncomeApplied = 0;
    const cumulativeAdjustedRetained = Number((cumulativeNetIncome - directDividends).toFixed(2));
    const deltaWithClose = Number(
      (totalAssets - (totalLiabBefore + totalEqBefore + cumulativeAdjustedRetained)).toFixed(2)
    );
    const deltaWithPeriodicClose = Number(
      (totalAssets - (totalLiabBefore + totalEqBefore + (netIncome - directDividends))).toFixed(2)
    );

    if (options.closeNetIncomeMode === 'always') {
      if (Math.abs(deltaWithClose) <= Math.abs(deltaWithPeriodicClose)) {
        netIncomeApplied = cumulativeAdjustedRetained;
      } else {
        netIncomeApplied = Number((netIncome - directDividends).toFixed(2));
      }
      bs.retainedEarnings = Number((bs.retainedEarnings + netIncomeApplied).toFixed(2));
    } else if (options.closeNetIncomeMode === 'auto') {
      const bestClosed =
        Math.abs(deltaWithClose) <= Math.abs(deltaWithPeriodicClose)
          ? { val: cumulativeAdjustedRetained, delta: deltaWithClose }
          : { val: Number((netIncome - directDividends).toFixed(2)), delta: deltaWithPeriodicClose };

      if (Math.abs(bestClosed.delta) < Math.abs(bsDeltaBeforeClose) - 0.05) {
        netIncomeApplied = bestClosed.val;
        bs.retainedEarnings = Number((bs.retainedEarnings + netIncomeApplied).toFixed(2));
      }
    }

    const totalEqAfter = bs.commonStock + bs.retainedEarnings;
    const bsDeltaAfterClose = Number((totalAssets - (totalLiabBefore + totalEqAfter)).toFixed(2));

    // Round IS and BS values cleanly to 2 decimals
    (Object.keys(is) as (keyof IncomeStatementInput)[]).forEach((k) => {
      is[k] = Number(is[k].toFixed(2));
    });
    (Object.keys(bs) as (keyof BalanceSheetInput)[]).forEach((k) => {
      bs[k] = Number(bs[k].toFixed(2));
    });

    // Derive Cash Flow Statement
    const prev = pIdx > 0 ? periods[pIdx - 1] : null;
    let cf: CashFlowInput;
    if (options.deriveIndirectCashFlow && prev) {
      const dAR = bs.accountsReceivable - prev.balanceSheet.accountsReceivable;
      const dInv = bs.inventory - prev.balanceSheet.inventory;
      const dOtherCA = bs.otherCurrentAssets - prev.balanceSheet.otherCurrentAssets;
      const dAP = bs.accountsPayable - prev.balanceSheet.accountsPayable;
      const dOtherCL = bs.otherCurrentLiabilities - prev.balanceSheet.otherCurrentLiabilities;
      const dOtherNCL = bs.otherNonCurrentLiabilities - prev.balanceSheet.otherNonCurrentLiabilities;

      const workingCapitalChange = Number(
        (-dAR - dInv - dOtherCA + dAP + dOtherCL + dOtherNCL).toFixed(2)
      );
      const inferredCapex =
        directCapex > 0
          ? Number(directCapex.toFixed(2))
          : Number(
              Math.max(
                0,
                bs.ppeNet - prev.balanceSheet.ppeNet + is.depreciationAmortization
              ).toFixed(2)
            );
      const prevDebt = prev.balanceSheet.shortTermDebt + prev.balanceSheet.longTermDebt;
      const currDebt = bs.shortTermDebt + bs.longTermDebt;
      const debtIssuedRepaid = Number((currDebt - prevDebt).toFixed(2));
      const equityIssuedBuybacks = Number(
        (bs.commonStock - prev.balanceSheet.commonStock).toFixed(2)
      );

      cf = {
        workingCapitalChange,
        otherOperatingCashFlow: 0,
        capex: inferredCapex,
        acquisitionsAndInvestments: 0,
        assetSales: 0,
        debtIssuedRepaid,
        equityIssuedBuybacks,
        dividendsPaid: Number(directDividends.toFixed(2)),
        beginningCash: prev.balanceSheet.cashAndEquivalents,
      };
    } else {
      const estimatedOCF = netIncome + is.depreciationAmortization;
      const estNetCash = estimatedOCF - directCapex - directDividends;
      cf = {
        workingCapitalChange: 0,
        otherOperatingCashFlow: 0,
        capex: Number(directCapex.toFixed(2)),
        acquisitionsAndInvestments: 0,
        assetSales: 0,
        debtIssuedRepaid: 0,
        equityIssuedBuybacks: 0,
        dividendsPaid: Number(directDividends.toFixed(2)),
        beginningCash: Number((bs.cashAndEquivalents - estNetCash).toFixed(2)),
      };
    }

    periods.push({
      id: `prep-${pIdx}-${Date.now()}`,
      label,
      incomeStatement: is,
      balanceSheet: bs,
      cashFlow: cf,
    });

    periodAudit.push({
      periodLabel: label,
      totalDebits: Number(totalDebits.toFixed(2)),
      totalCredits: Number(totalCredits.toFixed(2)),
      tbVariance: Number((totalDebits - totalCredits).toFixed(2)),
      netIncomeClosed: netIncomeApplied,
      bsDeltaBeforeClose,
      bsDeltaAfterClose,
      unmappedCount,
    });
  });

  return { periods, periodAudit };
}

// =========================================================================
// SAMPLE DATASETS (Double-entry verified, balanced across Q1..Q4 2025)
// =========================================================================

export const SAMPLE_JOURNAL_ENTRIES: JournalEntryRow[] = [
  // Opening Balances (Jan 1, 2025)
  { id: 's-1', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 30.0, credit: 0, description: 'Opening cash balance' },
  { id: 's-2', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1100', accountName: 'Trade Accounts Receivable', debit: 24.0, credit: 0, description: 'Opening customer receivables' },
  { id: 's-3', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 20.0, credit: 0, description: 'Opening inventory stock' },
  { id: 's-4', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1310', accountName: 'Prepaid Insurance & Advances', debit: 5.0, credit: 0, description: 'Opening prepayments' },
  { id: 's-5', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1500', accountName: 'Machinery & Plant PP&E', debit: 110.0, credit: 0, description: 'Opening gross PP&E' },
  { id: 's-6', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1590', accountName: 'Accumulated Depreciation - PP&E', debit: 0, credit: 18.0, description: 'Opening accumulated depreciation' },
  { id: 's-7', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '1700', accountName: 'Patents & Software Intangibles', debit: 24.0, credit: 0, description: 'Opening net intangibles' },
  { id: 's-8', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '2000', accountName: 'Trade Accounts Payable', debit: 0, credit: 16.0, description: 'Opening vendor payables' },
  { id: 's-9', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '2100', accountName: 'Short-Term Working Capital Line', debit: 0, credit: 8.0, description: 'Opening short-term debt' },
  { id: 's-10', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '2200', accountName: 'Accrued Payroll & Liabilities', debit: 0, credit: 9.0, description: 'Opening accruals' },
  { id: 's-11', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '2500', accountName: 'Long-Term Senior Term Loan', debit: 0, credit: 54.0, description: 'Opening long-term debt' },
  { id: 's-12', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '2800', accountName: 'Deferred Tax Liabilities', debit: 0, credit: 10.0, description: 'Opening non-current liabilities' },
  { id: 's-13', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '3000', accountName: 'Common Stock & Paid-In Capital', debit: 0, credit: 55.0, description: 'Opening share capital' },
  { id: 's-14', entryId: 'JE-OPEN-01', date: '2025-01-01', periodLabel: 'Q1 2025', accountCode: '3200', accountName: 'Retained Earnings', debit: 0, credit: 43.0, description: 'Opening retained earnings' },

  // Q1 2025 Operations
  { id: 's-15', entryId: 'JE-Q1-101', date: '2025-03-10', periodLabel: 'Q1 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 116.0, credit: 0, description: 'Cash customer collections Q1' },
  { id: 's-16', entryId: 'JE-Q1-101', date: '2025-03-10', periodLabel: 'Q1 2025', accountCode: '1100', accountName: 'Trade Accounts Receivable', debit: 4.0, credit: 0, description: 'Credit sales invoiced Q1' },
  { id: 's-17', entryId: 'JE-Q1-101', date: '2025-03-10', periodLabel: 'Q1 2025', accountCode: '4000', accountName: 'Product & Service Revenue', debit: 0, credit: 120.0, description: 'Q1 recognized sales revenue' },
  { id: 's-18', entryId: 'JE-Q1-102', date: '2025-03-18', periodLabel: 'Q1 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 64.0, credit: 0, description: 'Q1 inventory purchases' },
  { id: 's-19', entryId: 'JE-Q1-102', date: '2025-03-18', periodLabel: 'Q1 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 62.0, description: 'Vendor cash payments' },
  { id: 's-20', entryId: 'JE-Q1-102', date: '2025-03-18', periodLabel: 'Q1 2025', accountCode: '2000', accountName: 'Trade Accounts Payable', debit: 0, credit: 2.0, description: 'Unpaid supplier invoices' },
  { id: 's-21', entryId: 'JE-Q1-103', date: '2025-03-25', periodLabel: 'Q1 2025', accountCode: '5000', accountName: 'Cost of Goods Sold', debit: 62.0, credit: 0, description: 'COGS recognized for Q1 shipments' },
  { id: 's-22', entryId: 'JE-Q1-103', date: '2025-03-25', periodLabel: 'Q1 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 0, credit: 62.0, description: 'Inventory relieved on sale' },
  { id: 's-23', entryId: 'JE-Q1-104', date: '2025-03-28', periodLabel: 'Q1 2025', accountCode: '6100', accountName: 'R&D Engineering Payroll', debit: 10.0, credit: 0, description: 'Q1 R&D expenses' },
  { id: 's-24', entryId: 'JE-Q1-104', date: '2025-03-28', periodLabel: 'Q1 2025', accountCode: '6300', accountName: 'Sales & Marketing Campaigns', debit: 14.0, credit: 0, description: 'Q1 marketing spend' },
  { id: 's-25', entryId: 'JE-Q1-104', date: '2025-03-28', periodLabel: 'Q1 2025', accountCode: '6600', accountName: 'General & Admin Salaries', debit: 8.0, credit: 0, description: 'Q1 G&A overhead' },
  { id: 's-26', entryId: 'JE-Q1-104', date: '2025-03-28', periodLabel: 'Q1 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 31.5, description: 'OpEx cash disbursements' },
  { id: 's-27', entryId: 'JE-Q1-104', date: '2025-03-28', periodLabel: 'Q1 2025', accountCode: '2200', accountName: 'Accrued Payroll & Liabilities', debit: 0, credit: 0.5, description: 'Quarter-end payroll accrual' },
  { id: 's-28', entryId: 'JE-Q1-105', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '6900', accountName: 'Depreciation & Amortization Expense', debit: 4.5, credit: 0, description: 'Q1 D&A charge' },
  { id: 's-29', entryId: 'JE-Q1-105', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '1590', accountName: 'Accumulated Depreciation - PP&E', debit: 0, credit: 4.0, description: 'PP&E depreciation' },
  { id: 's-30', entryId: 'JE-Q1-105', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '1700', accountName: 'Patents & Software Intangibles', debit: 0, credit: 0.5, description: 'Intangible amortization' },
  { id: 's-31', entryId: 'JE-Q1-106', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '1500', accountName: 'Machinery & Plant PP&E', debit: 6.5, credit: 0, description: 'Q1 equipment CapEx' },
  { id: 's-32', entryId: 'JE-Q1-106', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 6.5, description: 'CapEx cash payment' },
  { id: 's-33', entryId: 'JE-Q1-107', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '2500', accountName: 'Long-Term Senior Term Loan', debit: 3.5, credit: 0, description: 'Principal debt repayment' },
  { id: 's-34', entryId: 'JE-Q1-107', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '7100', accountName: 'Interest Expense on Debt', debit: 1.8, credit: 0, description: 'Q1 loan interest' },
  { id: 's-35', entryId: 'JE-Q1-107', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '8100', accountName: 'Corporate Income Tax Expense', debit: 4.2, credit: 0, description: 'Q1 tax payment' },
  { id: 's-36', entryId: 'JE-Q1-107', date: '2025-03-31', periodLabel: 'Q1 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 9.5, description: 'Debt, interest & tax cash outflow' },

  // Q2 2025 Operations
  { id: 's-37', entryId: 'JE-Q2-201', date: '2025-06-12', periodLabel: 'Q2 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 129.5, credit: 0, description: 'Q2 cash collections' },
  { id: 's-38', entryId: 'JE-Q2-201', date: '2025-06-12', periodLabel: 'Q2 2025', accountCode: '1100', accountName: 'Trade Accounts Receivable', debit: 3.0, credit: 0, description: 'Q2 AR increase' },
  { id: 's-39', entryId: 'JE-Q2-201', date: '2025-06-12', periodLabel: 'Q2 2025', accountCode: '4000', accountName: 'Product & Service Revenue', debit: 0, credit: 132.5, description: 'Q2 recognized revenue' },
  { id: 's-40', entryId: 'JE-Q2-202', date: '2025-06-20', periodLabel: 'Q2 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 68.0, credit: 0, description: 'Q2 inventory replenishment' },
  { id: 's-41', entryId: 'JE-Q2-202', date: '2025-06-20', periodLabel: 'Q2 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 66.5, description: 'Supplier cash payments' },
  { id: 's-42', entryId: 'JE-Q2-202', date: '2025-06-20', periodLabel: 'Q2 2025', accountCode: '2000', accountName: 'Trade Accounts Payable', debit: 0, credit: 1.5, description: 'Vendor payable growth' },
  { id: 's-43', entryId: 'JE-Q2-203', date: '2025-06-26', periodLabel: 'Q2 2025', accountCode: '5000', accountName: 'Cost of Goods Sold', debit: 67.0, credit: 0, description: 'Q2 cost of sales' },
  { id: 's-44', entryId: 'JE-Q2-203', date: '2025-06-26', periodLabel: 'Q2 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 0, credit: 67.0, description: 'Inventory relief' },
  { id: 's-45', entryId: 'JE-Q2-204', date: '2025-06-28', periodLabel: 'Q2 2025', accountCode: '6100', accountName: 'R&D Engineering Payroll', debit: 10.5, credit: 0, description: 'Q2 R&D' },
  { id: 's-46', entryId: 'JE-Q2-204', date: '2025-06-28', periodLabel: 'Q2 2025', accountCode: '6300', accountName: 'Sales & Marketing Campaigns', debit: 15.2, credit: 0, description: 'Q2 S&M' },
  { id: 's-47', entryId: 'JE-Q2-204', date: '2025-06-28', periodLabel: 'Q2 2025', accountCode: '6600', accountName: 'General & Admin Salaries', debit: 8.3, credit: 0, description: 'Q2 G&A' },
  { id: 's-48', entryId: 'JE-Q2-204', date: '2025-06-28', periodLabel: 'Q2 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 33.5, description: 'Q2 OpEx cash' },
  { id: 's-49', entryId: 'JE-Q2-204', date: '2025-06-28', periodLabel: 'Q2 2025', accountCode: '2200', accountName: 'Accrued Payroll & Liabilities', debit: 0, credit: 0.5, description: 'Q2 accrual' },
  { id: 's-50', entryId: 'JE-Q2-205', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '6900', accountName: 'Depreciation & Amortization Expense', debit: 4.7, credit: 0, description: 'Q2 D&A' },
  { id: 's-51', entryId: 'JE-Q2-205', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '1590', accountName: 'Accumulated Depreciation - PP&E', debit: 0, credit: 4.2, description: 'PP&E depreciation' },
  { id: 's-52', entryId: 'JE-Q2-205', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '1700', accountName: 'Patents & Software Intangibles', debit: 0, credit: 0.5, description: 'Intangible amortization' },
  { id: 's-53', entryId: 'JE-Q2-206', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '1500', accountName: 'Machinery & Plant PP&E', debit: 7.0, credit: 0, description: 'Q2 CapEx purchase' },
  { id: 's-54', entryId: 'JE-Q2-206', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 7.0, description: 'CapEx paid' },
  { id: 's-55', entryId: 'JE-Q2-207', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '2500', accountName: 'Long-Term Senior Term Loan', debit: 3.5, credit: 0, description: 'Debt principal repaid' },
  { id: 's-56', entryId: 'JE-Q2-207', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '7100', accountName: 'Interest Expense on Debt', debit: 1.7, credit: 0, description: 'Q2 interest' },
  { id: 's-57', entryId: 'JE-Q2-207', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '8100', accountName: 'Corporate Income Tax Expense', debit: 5.1, credit: 0, description: 'Q2 taxes' },
  { id: 's-58', entryId: 'JE-Q2-207', date: '2025-06-30', periodLabel: 'Q2 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 10.3, description: 'Cash paid for debt, interest & tax' },

  // Q3 2025 Operations
  { id: 's-59', entryId: 'JE-Q3-301', date: '2025-09-14', periodLabel: 'Q3 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 142.5, credit: 0, description: 'Q3 cash collections' },
  { id: 's-60', entryId: 'JE-Q3-301', date: '2025-09-14', periodLabel: 'Q3 2025', accountCode: '1100', accountName: 'Trade Accounts Receivable', debit: 2.5, credit: 0, description: 'Q3 AR growth' },
  { id: 's-61', entryId: 'JE-Q3-301', date: '2025-09-14', periodLabel: 'Q3 2025', accountCode: '4000', accountName: 'Product & Service Revenue', debit: 0, credit: 145.0, description: 'Q3 recognized revenue' },
  { id: 's-62', entryId: 'JE-Q3-302', date: '2025-09-21', periodLabel: 'Q3 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 74.0, credit: 0, description: 'Q3 inventory build' },
  { id: 's-63', entryId: 'JE-Q3-302', date: '2025-09-21', periodLabel: 'Q3 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 72.7, description: 'Supplier cash payments' },
  { id: 's-64', entryId: 'JE-Q3-302', date: '2025-09-21', periodLabel: 'Q3 2025', accountCode: '2000', accountName: 'Trade Accounts Payable', debit: 0, credit: 1.3, description: 'Vendor payable growth' },
  { id: 's-65', entryId: 'JE-Q3-303', date: '2025-09-26', periodLabel: 'Q3 2025', accountCode: '5000', accountName: 'Cost of Goods Sold', debit: 72.5, credit: 0, description: 'Q3 cost of goods sold' },
  { id: 's-66', entryId: 'JE-Q3-303', date: '2025-09-26', periodLabel: 'Q3 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 0, credit: 72.5, description: 'Inventory relief' },
  { id: 's-67', entryId: 'JE-Q3-304', date: '2025-09-29', periodLabel: 'Q3 2025', accountCode: '6100', accountName: 'R&D Engineering Payroll', debit: 11.2, credit: 0, description: 'Q3 R&D' },
  { id: 's-68', entryId: 'JE-Q3-304', date: '2025-09-29', periodLabel: 'Q3 2025', accountCode: '6300', accountName: 'Sales & Marketing Campaigns', debit: 16.0, credit: 0, description: 'Q3 S&M' },
  { id: 's-69', entryId: 'JE-Q3-304', date: '2025-09-29', periodLabel: 'Q3 2025', accountCode: '6600', accountName: 'General & Admin Salaries', debit: 8.5, credit: 0, description: 'Q3 G&A' },
  { id: 's-70', entryId: 'JE-Q3-304', date: '2025-09-29', periodLabel: 'Q3 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 35.2, description: 'Q3 OpEx cash' },
  { id: 's-71', entryId: 'JE-Q3-304', date: '2025-09-29', periodLabel: 'Q3 2025', accountCode: '2200', accountName: 'Accrued Payroll & Liabilities', debit: 0, credit: 0.5, description: 'Q3 accrual' },
  { id: 's-72', entryId: 'JE-Q3-305', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '6900', accountName: 'Depreciation & Amortization Expense', debit: 4.9, credit: 0, description: 'Q3 D&A' },
  { id: 's-73', entryId: 'JE-Q3-305', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '1590', accountName: 'Accumulated Depreciation - PP&E', debit: 0, credit: 4.4, description: 'PP&E depreciation' },
  { id: 's-74', entryId: 'JE-Q3-305', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '1700', accountName: 'Patents & Software Intangibles', debit: 0, credit: 0.5, description: 'Intangible amortization' },
  { id: 's-75', entryId: 'JE-Q3-306', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '1500', accountName: 'Machinery & Plant PP&E', debit: 7.2, credit: 0, description: 'Q3 CapEx addition' },
  { id: 's-76', entryId: 'JE-Q3-306', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 7.2, description: 'CapEx cash outflow' },
  { id: 's-77', entryId: 'JE-Q3-307', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '2500', accountName: 'Long-Term Senior Term Loan', debit: 3.5, credit: 0, description: 'Debt repayment' },
  { id: 's-78', entryId: 'JE-Q3-307', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '7100', accountName: 'Interest Expense on Debt', debit: 1.6, credit: 0, description: 'Q3 interest' },
  { id: 's-79', entryId: 'JE-Q3-307', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '8100', accountName: 'Corporate Income Tax Expense', debit: 6.2, credit: 0, description: 'Q3 taxes' },
  { id: 's-80', entryId: 'JE-Q3-307', date: '2025-09-30', periodLabel: 'Q3 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 11.3, description: 'Debt, interest & tax cash' },

  // Q4 2025 Operations
  { id: 's-81', entryId: 'JE-Q4-401', date: '2025-12-15', periodLabel: 'Q4 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 157.5, credit: 0, description: 'Q4 cash receipts' },
  { id: 's-82', entryId: 'JE-Q4-401', date: '2025-12-15', periodLabel: 'Q4 2025', accountCode: '1100', accountName: 'Trade Accounts Receivable', debit: 2.5, credit: 0, description: 'Q4 AR growth' },
  { id: 's-83', entryId: 'JE-Q4-401', date: '2025-12-15', periodLabel: 'Q4 2025', accountCode: '4000', accountName: 'Product & Service Revenue', debit: 0, credit: 160.0, description: 'Q4 recognized revenue' },
  { id: 's-84', entryId: 'JE-Q4-402', date: '2025-12-20', periodLabel: 'Q4 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 79.0, credit: 0, description: 'Q4 inventory purchase' },
  { id: 's-85', entryId: 'JE-Q4-402', date: '2025-12-20', periodLabel: 'Q4 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 77.8, description: 'Vendor cash payments' },
  { id: 's-86', entryId: 'JE-Q4-402', date: '2025-12-20', periodLabel: 'Q4 2025', accountCode: '2000', accountName: 'Trade Accounts Payable', debit: 0, credit: 1.2, description: 'Payable accrual' },
  { id: 's-87', entryId: 'JE-Q4-403', date: '2025-12-27', periodLabel: 'Q4 2025', accountCode: '5000', accountName: 'Cost of Goods Sold', debit: 78.0, credit: 0, description: 'Q4 COGS recognized' },
  { id: 's-88', entryId: 'JE-Q4-403', date: '2025-12-27', periodLabel: 'Q4 2025', accountCode: '1200', accountName: 'Finished Goods Inventory', debit: 0, credit: 78.0, description: 'Inventory relief' },
  { id: 's-89', entryId: 'JE-Q4-404', date: '2025-12-29', periodLabel: 'Q4 2025', accountCode: '6100', accountName: 'R&D Engineering Payroll', debit: 12.0, credit: 0, description: 'Q4 R&D' },
  { id: 's-90', entryId: 'JE-Q4-404', date: '2025-12-29', periodLabel: 'Q4 2025', accountCode: '6300', accountName: 'Sales & Marketing Campaigns', debit: 17.5, credit: 0, description: 'Q4 S&M' },
  { id: 's-91', entryId: 'JE-Q4-404', date: '2025-12-29', periodLabel: 'Q4 2025', accountCode: '6600', accountName: 'General & Admin Salaries', debit: 9.0, credit: 0, description: 'Q4 G&A' },
  { id: 's-92', entryId: 'JE-Q4-404', date: '2025-12-29', periodLabel: 'Q4 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 38.0, description: 'Q4 OpEx cash' },
  { id: 's-93', entryId: 'JE-Q4-404', date: '2025-12-29', periodLabel: 'Q4 2025', accountCode: '2200', accountName: 'Accrued Payroll & Liabilities', debit: 0, credit: 0.5, description: 'Q4 accrual' },
  { id: 's-94', entryId: 'JE-Q4-405', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '6900', accountName: 'Depreciation & Amortization Expense', debit: 5.1, credit: 0, description: 'Q4 D&A' },
  { id: 's-95', entryId: 'JE-Q4-405', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '1590', accountName: 'Accumulated Depreciation - PP&E', debit: 0, credit: 4.6, description: 'PP&E depreciation' },
  { id: 's-96', entryId: 'JE-Q4-405', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '1700', accountName: 'Patents & Software Intangibles', debit: 0, credit: 0.5, description: 'Intangible amortization' },
  { id: 's-97', entryId: 'JE-Q4-406', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '1500', accountName: 'Machinery & Plant PP&E', debit: 7.8, credit: 0, description: 'Q4 CapEx addition' },
  { id: 's-98', entryId: 'JE-Q4-406', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 7.8, description: 'CapEx paid' },
  { id: 's-99', entryId: 'JE-Q4-407', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '2500', accountName: 'Long-Term Senior Term Loan', debit: 3.5, credit: 0, description: 'Debt principal repaid' },
  { id: 's-100', entryId: 'JE-Q4-407', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '7100', accountName: 'Interest Expense on Debt', debit: 1.5, credit: 0, description: 'Q4 interest' },
  { id: 's-101', entryId: 'JE-Q4-407', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '8100', accountName: 'Corporate Income Tax Expense', debit: 7.6, credit: 0, description: 'Q4 taxes' },
  { id: 's-102', entryId: 'JE-Q4-407', date: '2025-12-31', periodLabel: 'Q4 2025', accountCode: '1010', accountName: 'Cash & Bank Checking', debit: 0, credit: 12.6, description: 'Debt, interest & tax cash' },
];

export function downloadJournalDumpTemplate(): void {
  const wb = XLSX.utils.book_new();
  const rows: (string | number)[][] = [
    [
      'Entry ID',
      'Posting Date',
      'Period',
      'Account Code',
      'Account Name',
      'Account Class',
      'Debit',
      'Credit',
      'Description',
    ],
    ...SAMPLE_JOURNAL_ENTRIES.map((e) => {
      const cls = inferAccountClass(e.accountCode, e.accountName);
      return [
        e.entryId,
        e.date,
        e.periodLabel,
        e.accountCode,
        e.accountName,
        cls.charAt(0).toUpperCase() + cls.slice(1),
        e.debit,
        e.credit,
        e.description,
      ];
    }),
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 14 },
    { wch: 13 },
    { wch: 11 },
    { wch: 13 },
    { wch: 32 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 34 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Journal Entry Dump');

  const guideRows = [
    ['Corp Sight — Journal Entry Dump Guide'],
    ['Column', 'Required?', 'Notes'],
    ['Entry ID', 'Recommended', 'Voucher / JE reference number used to validate Debit = Credit per transaction'],
    ['Posting Date', 'Optional', 'YYYY-MM-DD format. Used to auto-derive Quarter if Period column is blank'],
    ['Period', 'Recommended', 'Fiscal period label (e.g., Q1 2025, FY 2025)'],
    ['Account Code', 'Recommended', '4-digit GL code (1xxx Asset, 2xxx Liability, 3xxx Equity, 4xxx Revenue, 5xxx COGS, 6xxx OpEx, 7xxx Interest, 8xxx Tax)'],
    ['Account Name', 'Required', 'GL account title — used by the automated keyword mapping engine'],
    ['Debit / Credit', 'Required', 'Enter positive numeric values in Debit or Credit columns'],
  ];
  const guideWs = XLSX.utils.aoa_to_sheet(guideRows);
  guideWs['!cols'] = [{ wch: 20 }, { wch: 14 }, { wch: 76 }];
  XLSX.utils.book_append_sheet(wb, guideWs, 'Instructions');

  XLSX.writeFile(wb, 'CorpSight_Journal_Entry_Dump_Template.xlsx');
}

export function downloadTrialBalanceTemplate(
  existingAccounts?: TrialBalanceAccount[],
  periodLabels?: string[]
): void {
  const wb = XLSX.utils.book_new();

  const source =
    existingAccounts && existingAccounts.length > 0 && periodLabels && periodLabels.length > 0
      ? { accounts: existingAccounts, periodLabels }
      : journalEntriesToTrialBalance(SAMPLE_JOURNAL_ENTRIES, { cumulativeBalanceSheet: true });

  const header = [
    'Account Code',
    'Account Name',
    'Account Class',
    'Normal Balance',
    'Mapped To',
    ...source.periodLabels,
  ];

  const tbRows: (string | number)[][] = [
    header,
    ...source.accounts.map((acc) => [
      acc.accountCode,
      acc.accountName,
      acc.accountClass.charAt(0).toUpperCase() + acc.accountClass.slice(1),
      acc.normalBalance.charAt(0).toUpperCase() + acc.normalBalance.slice(1),
      acc.mappedTarget || '',
      ...source.periodLabels.map((p) => acc.netByPeriod[p] ?? 0),
    ]),
  ];

  const tbWs = XLSX.utils.aoa_to_sheet(tbRows);
  tbWs['!cols'] = [
    { wch: 14 },
    { wch: 32 },
    { wch: 14 },
    { wch: 15 },
    { wch: 26 },
    ...source.periodLabels.map(() => ({ wch: 14 })),
  ];
  XLSX.utils.book_append_sheet(wb, tbWs, 'Trial Balance');

  const refRows = [
    ['Mapping Target Key', 'Statement Line Item', 'Group', 'Normal Balance'],
    ...STATEMENT_TARGET_OPTIONS.map((opt) => [
      opt.key,
      opt.label,
      opt.group,
      opt.normalBalance.toUpperCase(),
    ]),
  ];
  const refWs = XLSX.utils.aoa_to_sheet(refRows);
  refWs['!cols'] = [{ wch: 28 }, { wch: 34 }, { wch: 28 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, refWs, 'Mapping Reference');

  XLSX.writeFile(wb, 'CorpSight_Trial_Balance_Mapping_Template.xlsx');
}
