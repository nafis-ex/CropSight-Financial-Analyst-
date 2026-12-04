import * as XLSX from 'xlsx';
import {
  BalanceSheetInput,
  CashFlowInput,
  CompanyProfile,
  FinancialPeriod,
  IncomeStatementInput,
} from '../types/financial';

export interface ParseResult {
  periods: FinancialPeriod[];
  matchedFieldsCount: number;
  unmatchedRows: string[];
  warnings: string[];
  profilePatch?: Partial<CompanyProfile>;
}

type FieldTarget =
  | { section: 'incomeStatement'; key: keyof IncomeStatementInput }
  | { section: 'balanceSheet'; key: keyof BalanceSheetInput }
  | { section: 'cashFlow'; key: keyof CashFlowInput };

const LABEL_MATCHERS: { patterns: RegExp[]; target: FieldTarget }[] = [
  // Income Statement
  {
    patterns: [/^(total\s*)?(net\s*)?revenues?$/i, /^sales$/i, /^turnover$/i, /^top\s*line$/i],
    target: { section: 'incomeStatement', key: 'revenue' },
  },
  {
    patterns: [/^cogs$/i, /^cost\s*of\s*(goods\s*sold|revenue|sales)$/i],
    target: { section: 'incomeStatement', key: 'cogs' },
  },
  {
    patterns: [/^r\s*&?\s*d/i, /^research\s*(and|&)\s*development/i],
    target: { section: 'incomeStatement', key: 'rdExpense' },
  },
  {
    patterns: [/^s\s*&?\s*m/i, /^sales\s*(and|&)\s*marketing/i, /^marketing/i],
    target: { section: 'incomeStatement', key: 'smExpense' },
  },
  {
    patterns: [/^g\s*&?\s*a/i, /^general\s*(and|&)\s*admin/i, /^sg&a$/i, /^operating\s*expenses?$/i],
    target: { section: 'incomeStatement', key: 'gaExpense' },
  },
  {
    patterns: [/^depreciation/i, /^d\s*&?\s*a$/i, /^amortization/i],
    target: { section: 'incomeStatement', key: 'depreciationAmortization' },
  },
  {
    patterns: [/^interest\s*(expense|paid|cost)?$/i],
    target: { section: 'incomeStatement', key: 'interestExpense' },
  },
  {
    patterns: [/^(income\s*)?tax(es)?(\s*expense)?$/i, /^provision\s*for\s*income\s*tax/i],
    target: { section: 'incomeStatement', key: 'taxExpense' },
  },

  // Balance Sheet - Assets
  {
    patterns: [/^cash(\s*(and|&)\s*(cash\s*)?equivalents)?$/i, /^cash\s*balance$/i],
    target: { section: 'balanceSheet', key: 'cashAndEquivalents' },
  },
  {
    patterns: [/^accounts?\s*receivable/i, /^trade\s*receivables?/i, /^receivables$/i],
    target: { section: 'balanceSheet', key: 'accountsReceivable' },
  },
  {
    patterns: [/^inventor(y|ies)$/i, /^stock$/i],
    target: { section: 'balanceSheet', key: 'inventory' },
  },
  {
    patterns: [/^other\s*current\s*assets?$/i, /^prepaid/i],
    target: { section: 'balanceSheet', key: 'otherCurrentAssets' },
  },
  {
    patterns: [/^pp&e/i, /^property,?\s*plant/i, /^fixed\s*assets?$/i],
    target: { section: 'balanceSheet', key: 'ppeNet' },
  },
  {
    patterns: [/^intangibles?/i, /^goodwill/i, /^other\s*(non-?current|long-?term)\s*assets?$/i],
    target: { section: 'balanceSheet', key: 'intangibleAssets' },
  },

  // Balance Sheet - Liabilities & Equity
  {
    patterns: [/^accounts?\s*payable/i, /^trade\s*payables?/i, /^payables$/i],
    target: { section: 'balanceSheet', key: 'accountsPayable' },
  },
  {
    patterns: [/^short-?\s*term\s*debt/i, /^current\s*(portion\s*of\s*)?debt/i, /^notes\s*payable/i],
    target: { section: 'balanceSheet', key: 'shortTermDebt' },
  },
  {
    patterns: [/^other\s*current\s*liabilities$/i, /^accrued\s*liabilities$/i, /^deferred\s*revenue/i],
    target: { section: 'balanceSheet', key: 'otherCurrentLiabilities' },
  },
  {
    patterns: [/^long-?\s*term\s*debt/i, /^non-?current\s*debt/i, /^bonds\s*payable/i],
    target: { section: 'balanceSheet', key: 'longTermDebt' },
  },
  {
    patterns: [/^other\s*(non-?current|long-?term)\s*liabilities$/i],
    target: { section: 'balanceSheet', key: 'otherNonCurrentLiabilities' },
  },
  {
    patterns: [/^common\s*stock/i, /^paid-?\s*in\s*capital/i, /^share\s*capital/i],
    target: { section: 'balanceSheet', key: 'commonStock' },
  },
  {
    patterns: [/^retained\s*earnings$/i, /^accumulated\s*(deficit|earnings)$/i],
    target: { section: 'balanceSheet', key: 'retainedEarnings' },
  },

  // Cash Flow Statement
  {
    patterns: [/working\s*capital/i, /^change\s*in\s*working\s*capital/i],
    target: { section: 'cashFlow', key: 'workingCapitalChange' },
  },
  {
    patterns: [/^other\s*operating\s*(cash\s*flow|items|adjustments)?$/i, /^stock-?\s*based\s*comp/i],
    target: { section: 'cashFlow', key: 'otherOperatingCashFlow' },
  },
  {
    patterns: [/^capex$/i, /^capital\s*expenditures?$/i, /^additions\s*to\s*pp&e/i],
    target: { section: 'cashFlow', key: 'capex' },
  },
  {
    patterns: [/^acquisitions?/i, /^investments?\s*purchased/i],
    target: { section: 'cashFlow', key: 'acquisitionsAndInvestments' },
  },
  {
    patterns: [/^asset\s*sales?$/i, /^proceeds\s*from\s*(sale|disposal)/i],
    target: { section: 'cashFlow', key: 'assetSales' },
  },
  {
    patterns: [/^debt\s*(issued|repaid)/i, /^net\s*borrowing/i],
    target: { section: 'cashFlow', key: 'debtIssuedRepaid' },
  },
  {
    patterns: [/^equity\s*(issued|buyback)/i, /^share\s*repurchase/i],
    target: { section: 'cashFlow', key: 'equityIssuedBuybacks' },
  },
  {
    patterns: [/^dividends?\s*(paid)?$/i],
    target: { section: 'cashFlow', key: 'dividendsPaid' },
  },
  {
    patterns: [/^beginning\s*cash/i, /^opening\s*cash/i],
    target: { section: 'cashFlow', key: 'beginningCash' },
  },
];

function createEmptyPeriod(id: string, label: string): FinancialPeriod {
  return {
    id,
    label,
    incomeStatement: {
      revenue: 0,
      cogs: 0,
      rdExpense: 0,
      smExpense: 0,
      gaExpense: 0,
      depreciationAmortization: 0,
      interestExpense: 0,
      taxExpense: 0,
    },
    balanceSheet: {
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
    },
    cashFlow: {
      workingCapitalChange: 0,
      otherOperatingCashFlow: 0,
      capex: 0,
      acquisitionsAndInvestments: 0,
      assetSales: 0,
      debtIssuedRepaid: 0,
      equityIssuedBuybacks: 0,
      dividendsPaid: 0,
      beginningCash: 0,
    },
  };
}

function parseNumericCell(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '-' || trimmed === '—') return 0;
  // Handle accounting negatives like (123.45)
  const isParenNegative = /^\(.*\)$/.test(trimmed);
  const cleaned = trimmed.replace(/[$,€£¥%\s,()]/g, '');
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return isParenNegative ? -Math.abs(parsed) : parsed;
}

function matchLabel(rawLabel: string): FieldTarget | null {
  const normalized = rawLabel
    .replace(/\[.*?\]/g, '')
    .replace(/[:*]/g, '')
    .trim();
  if (!normalized) return null;

  // Skip calculated subtotal rows so we don't overwrite raw components
  if (
    /^(gross\s*profit|total\s*(opex|operating|current|non-current|assets|liabilities|equity)|ebitda|ebit|ebt|net\s*income|operating\s*cash\s*flow|investing\s*cash\s*flow|financing\s*cash\s*flow|free\s*cash\s*flow|ending\s*cash|net\s*change\s*in\s*cash)$/i.test(
      normalized
    )
  ) {
    return null;
  }

  for (const matcher of LABEL_MATCHERS) {
    if (matcher.patterns.some((re) => re.test(normalized))) {
      return matcher.target;
    }
  }
  return null;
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

function processMatrix(
  rows: unknown[][],
  existingPeriods: FinancialPeriod[] | null
): {
  periods: FinancialPeriod[];
  matchedFieldsCount: number;
  unmatchedRows: string[];
  warnings: string[];
} {
  const nonEmptyRows = rows.filter(
    (r) => Array.isArray(r) && r.some((cell) => String(cell ?? '').trim() !== '')
  );

  if (nonEmptyRows.length < 2) {
    return {
      periods: existingPeriods ?? [],
      matchedFieldsCount: 0,
      unmatchedRows: [],
      warnings: ['Sheet does not contain enough rows to detect headers and line items.'],
    };
  }

  // Find header row (first row with >= 2 columns where at least column 1+ looks like a period label)
  let headerIdx = 0;
  for (let i = 0; i < Math.min(nonEmptyRows.length, 6); i++) {
    const row = nonEmptyRows[i];
    const nonNullCols = row.slice(1).filter((c) => String(c ?? '').trim() !== '');
    if (nonNullCols.length >= 1) {
      // Check if next row has numeric values or if this row has period-like strings
      const looksLikePeriod = nonNullCols.some((c) =>
        /(q[1-4]|fy|20\d{2}|period|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|p\d)/i.test(
          String(c)
        )
      );
      if (looksLikePeriod || i === 0) {
        headerIdx = i;
        if (looksLikePeriod) break;
      }
    }
  }

  const headerRow = nonEmptyRows[headerIdx];
  const periodIndices: { colIdx: number; label: string }[] = [];
  for (let col = 1; col < headerRow.length; col++) {
    const rawCol = String(headerRow[col] ?? '').trim();
    if (
      rawCol &&
      !/^(notes?|formula|unit|category|section|benchmark|status)$/i.test(rawCol)
    ) {
      periodIndices.push({ colIdx: col, label: rawCol });
    }
  }

  if (periodIndices.length === 0) {
    return {
      periods: existingPeriods ?? [],
      matchedFieldsCount: 0,
      unmatchedRows: [],
      warnings: ['No fiscal period columns detected in header row.'],
    };
  }

  const periods: FinancialPeriod[] =
    existingPeriods && existingPeriods.length === periodIndices.length
      ? existingPeriods
      : periodIndices.map((p, idx) =>
          createEmptyPeriod(`imp-${idx}-${Date.now()}`, p.label)
        );

  let matchedFieldsCount = 0;
  const unmatchedRows: string[] = [];

  for (let r = headerIdx + 1; r < nonEmptyRows.length; r++) {
    const row = nonEmptyRows[r];
    const rawLabel = String(row[0] ?? '').trim();
    if (!rawLabel) continue;

    // Check if there is a label in column 1 (in case col 0 is Section name like "Income Statement")
    let labelToMatch = rawLabel;
    let valueOffset = 0;
    let target = matchLabel(labelToMatch);
    if (!target && row[1] && typeof row[1] === 'string' && parseNumericCell(row[1]) === null) {
      const secondTry = matchLabel(String(row[1]));
      if (secondTry) {
        target = secondTry;
        labelToMatch = String(row[1]);
        valueOffset = 1;
      }
    }

    if (!target) {
      // Only flag as unmatched if row actually contains numbers
      const hasNumbers = periodIndices.some(
        (p) => parseNumericCell(row[p.colIdx + valueOffset]) !== null
      );
      if (hasNumbers) {
        unmatchedRows.push(rawLabel);
      }
      continue;
    }

    let rowUpdated = false;
    periodIndices.forEach((p, pIdx) => {
      const num = parseNumericCell(row[p.colIdx + valueOffset]);
      if (num !== null && periods[pIdx]) {
        if (target!.section === 'incomeStatement') {
          periods[pIdx].incomeStatement[target!.key] = num;
        } else if (target!.section === 'balanceSheet') {
          periods[pIdx].balanceSheet[target!.key] = num;
        } else {
          // For outflows like CapEx or Dividends, store positive magnitude if user entered negative
          const key = target!.key;
          if (key === 'capex' || key === 'dividendsPaid' || key === 'acquisitionsAndInvestments') {
            periods[pIdx].cashFlow[key] = Math.abs(num);
          } else {
            periods[pIdx].cashFlow[key] = num;
          }
        }
        rowUpdated = true;
      }
    });

    if (rowUpdated) {
      matchedFieldsCount++;
    }
  }

  return {
    periods,
    matchedFieldsCount,
    unmatchedRows,
    warnings: [],
  };
}

export function parseDelimitedStatements(text: string): ParseResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      periods: [],
      matchedFieldsCount: 0,
      unmatchedRows: [],
      warnings: ['Please paste or upload at least a header row and one data row.'],
    };
  }

  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';
  const matrix = lines.map((line) => splitDelimitedLine(line, delimiter));
  return processMatrix(matrix, null);
}

export async function parseStatementFile(file: File): Promise<ParseResult> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed.periods) && parsed.periods.length > 0) {
      return {
        periods: parsed.periods,
        matchedFieldsCount: parsed.periods.length * 20,
        unmatchedRows: [],
        warnings: [],
        profilePatch: parsed.profile,
      };
    }
    if (Array.isArray(parsed) && parsed[0]?.incomeStatement) {
      return {
        periods: parsed,
        matchedFieldsCount: parsed.length * 20,
        unmatchedRows: [],
        warnings: [],
      };
    }
    throw new Error('JSON file does not match LedgerSight financial periods schema.');
  }

  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
    const text = await file.text();
    return parseDelimitedStatements(text);
  }

  // Excel (.xlsx / .xls)
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  let mergedPeriods: FinancialPeriod[] | null = null;
  let totalMatched = 0;
  const allUnmatched: string[] = [];
  const allWarnings: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    if (/ratio|summary/i.test(sheetName)) continue;
    const sheet = workbook.Sheets[sheetName];
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
    const res = processMatrix(matrix, mergedPeriods);
    if (res.matchedFieldsCount > 0) {
      mergedPeriods = res.periods;
      totalMatched += res.matchedFieldsCount;
    }
    allUnmatched.push(...res.unmatchedRows);
    allWarnings.push(...res.warnings);
  }

  if (!mergedPeriods || totalMatched === 0) {
    return {
      periods: [],
      matchedFieldsCount: 0,
      unmatchedRows: allUnmatched,
      warnings:
        allWarnings.length > 0
          ? allWarnings
          : ['Could not match standard financial line items in the uploaded workbook. Download the Excel template for exact formatting.'],
    };
  }

  return {
    periods: mergedPeriods,
    matchedFieldsCount: totalMatched,
    unmatchedRows: allUnmatched,
    warnings: [],
  };
}

export function downloadExcelTemplate(): void {
  const wb = XLSX.utils.book_new();
  const rows = [
    ['Line Item', 'Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025'],
    ['Revenue', 120.0, 132.5, 145.0, 160.0],
    ['Cost of Goods Sold', 62.0, 67.0, 72.5, 78.0],
    ['R&D Expense', 10.0, 10.5, 11.2, 12.0],
    ['Sales & Marketing', 14.0, 15.2, 16.0, 17.5],
    ['General & Administrative', 8.0, 8.3, 8.5, 9.0],
    ['Depreciation & Amortization', 4.5, 4.7, 4.9, 5.1],
    ['Interest Expense', 1.8, 1.7, 1.6, 1.5],
    ['Income Tax Expense', 4.2, 5.1, 6.2, 7.6],
    ['Cash & Equivalents', 32.0, 39.5, 48.0, 58.2],
    ['Accounts Receivable', 28.0, 31.0, 33.5, 36.0],
    ['Inventory', 22.0, 23.0, 24.5, 25.0],
    ['Other Current Assets', 5.0, 5.5, 5.8, 6.0],
    ['PP&E (Net)', 95.0, 97.5, 100.0, 103.0],
    ['Intangible Assets', 25.0, 24.5, 24.0, 23.5],
    ['Accounts Payable', 18.0, 19.5, 20.8, 22.0],
    ['Short-Term Debt', 8.0, 7.5, 7.0, 6.5],
    ['Other Current Liabilities', 9.0, 9.5, 10.0, 10.5],
    ['Long-Term Debt', 52.0, 49.0, 46.0, 43.0],
    ['Other Non-Current Liabilities', 10.0, 9.8, 9.5, 9.2],
    ['Common Stock', 55.0, 55.0, 55.0, 55.0],
    ['Retained Earnings', 55.0, 70.7, 87.5, 105.5],
    ['Changes in Working Capital', -1.5, -0.8, 0.5, 1.1],
    ['Other Operating Cash Flow', 1.2, 1.3, 1.4, 1.5],
    ['Capital Expenditures (CapEx)', 6.5, 7.0, 7.2, 7.8],
    ['Acquisitions & Investments', 0, 0, 0, 0],
    ['Asset Sales', 0, 0.5, 0, 0],
    ['Debt Issued / (Repaid)', -3.5, -3.5, -3.5, -3.5],
    ['Equity Issued / (Buybacks)', 0, 0, 0, 0],
    ['Dividends Paid', 1.5, 1.6, 1.7, 1.8],
    ['Beginning Cash', 24.3, 32.0, 39.5, 48.0],
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 32 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Financial Statements');
  XLSX.writeFile(wb, 'LedgerSight_Statements_Template.xlsx');
}
