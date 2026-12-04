export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  zeroDecimal: boolean;
}

const POPULAR_CODES = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'CAD',
  'AUD',
  'CHF',
  'CNY',
  'INR',
  'BDT',
  'SGD',
  'AED',
  'SAR',
];

const ZERO_DECIMAL_CURRENCIES = new Set([
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'ISK',
  'JPY',
  'KMF',
  'KRW',
  'PYG',
  'RWF',
  'UGX',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
]);

const SYMBOL_OVERRIDES: Record<string, string> = {
  AED: 'د.إ',
  AFN: '؋',
  ALL: 'L',
  AMD: '֏',
  ARS: '$',
  AUD: 'A$',
  AZN: '₼',
  BDT: '৳',
  BGN: 'лв',
  BHD: '.د.ب',
  BRL: 'R$',
  CAD: 'C$',
  CHF: 'CHF',
  CLP: 'CLP$',
  CNY: '¥',
  COP: 'COL$',
  CRC: '₡',
  CZK: 'Kč',
  DKK: 'kr',
  DZD: 'د.ج',
  EGP: 'E£',
  EUR: '€',
  GBP: '£',
  GEL: '₾',
  GHS: '₵',
  HKD: 'HK$',
  HUF: 'Ft',
  IDR: 'Rp',
  ILS: '₪',
  INR: '₹',
  IQD: 'ع.د',
  IRR: '﷼',
  ISK: 'kr',
  JMD: 'J$',
  JOD: 'JD',
  JPY: '¥',
  KES: 'KSh',
  KHR: '៛',
  KRW: '₩',
  KWD: 'KD',
  KZT: '₸',
  LAK: '₭',
  LBP: 'L£',
  LKR: 'Rs',
  MAD: 'MAD',
  MDL: 'L',
  MMK: 'K',
  MNT: '₮',
  MXN: 'MX$',
  MYR: 'RM',
  NGN: '₦',
  NOK: 'kr',
  NPR: 'Rs',
  NZD: 'NZ$',
  OMR: 'ر.ع.',
  PEN: 'S/',
  PHP: '₱',
  PKR: 'Rs',
  PLN: 'zł',
  PYG: '₲',
  QAR: 'QR',
  RON: 'lei',
  RSD: 'din',
  RUB: '₽',
  SAR: 'SR',
  SEK: 'kr',
  SGD: 'S$',
  THB: '฿',
  TRY: '₺',
  TWD: 'NT$',
  TZS: 'TSh',
  UAH: '₴',
  UGX: 'USh',
  USD: '$',
  UYU: '$U',
  VND: '₫',
  ZAR: 'R',
};

const FALLBACK_ISO_CURRENCIES = [
  'AED', 'AFN', 'ALL', 'AMD', 'ANG', 'AOA', 'ARS', 'AUD', 'AWG', 'AZN',
  'BAM', 'BBD', 'BDT', 'BGN', 'BHD', 'BIF', 'BMD', 'BND', 'BOB', 'BRL',
  'BSD', 'BTN', 'BWP', 'BYN', 'BZD', 'CAD', 'CDF', 'CHF', 'CLP', 'CNY',
  'COP', 'CRC', 'CUP', 'CVE', 'CZK', 'DJF', 'DKK', 'DOP', 'DZD', 'EGP',
  'ERN', 'ETB', 'EUR', 'FJD', 'FKP', 'GBP', 'GEL', 'GHS', 'GIP', 'GMD',
  'GNF', 'GTQ', 'GYD', 'HKD', 'HNL', 'HTG', 'HUF', 'IDR', 'ILS', 'INR',
  'IQD', 'IRR', 'ISK', 'JMD', 'JOD', 'JPY', 'KES', 'KGS', 'KHR', 'KMF',
  'KPW', 'KRW', 'KWD', 'KYD', 'KZT', 'LAK', 'LBP', 'LKR', 'LRD', 'LSL',
  'LYD', 'MAD', 'MDL', 'MGA', 'MKD', 'MMK', 'MNT', 'MOP', 'MRU', 'MUR',
  'MVR', 'MWK', 'MXN', 'MYR', 'MZN', 'NAD', 'NGN', 'NIO', 'NOK', 'NPR',
  'NZD', 'OMR', 'PAB', 'PEN', 'PGK', 'PHP', 'PKR', 'PLN', 'PYG', 'QAR',
  'RON', 'RSD', 'RUB', 'RWF', 'SAR', 'SBD', 'SCR', 'SDG', 'SEK', 'SGD',
  'SHP', 'SLE', 'SOS', 'SRD', 'SSP', 'STN', 'SYP', 'SZL', 'THB', 'TJS',
  'TMT', 'TND', 'TOP', 'TRY', 'TTD', 'TWD', 'TZS', 'UAH', 'UGX', 'USD',
  'UYU', 'UZS', 'VES', 'VND', 'VUV', 'WST', 'XAF', 'XCD', 'XOF', 'XPF',
  'YER', 'ZAR', 'ZMW', 'ZWL',
];

let cachedCurrencies: CurrencyInfo[] | null = null;
let cachedMap: Map<string, CurrencyInfo> | null = null;

function resolveSymbol(code: string): string {
  if (SYMBOL_OVERRIDES[code]) return SYMBOL_OVERRIDES[code];
  try {
    const parts = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === 'currency')?.value;
    if (sym) return sym;
  } catch {
    // Ignore unsupported currency
  }
  return code;
}

function buildCurrencyList(): CurrencyInfo[] {
  if (cachedCurrencies) return cachedCurrencies;

  let codes: string[] = FALLBACK_ISO_CURRENCIES;
  try {
    const intlAny = Intl as unknown as {
      supportedValuesOf?: (key: string) => string[];
    };
    const runtimeCodes = intlAny.supportedValuesOf?.('currency');
    if (Array.isArray(runtimeCodes) && runtimeCodes.length > 0) {
      const merged = new Set([...runtimeCodes, ...FALLBACK_ISO_CURRENCIES]);
      codes = Array.from(merged).sort();
    }
  } catch {
    codes = [...FALLBACK_ISO_CURRENCIES];
  }

  let displayNames: Intl.DisplayNames | null = null;
  try {
    displayNames = new Intl.DisplayNames(['en'], { type: 'currency' });
  } catch {
    displayNames = null;
  }

  cachedCurrencies = codes.map((code) => ({
    code,
    name: displayNames?.of(code) || code,
    symbol: resolveSymbol(code),
    zeroDecimal: ZERO_DECIMAL_CURRENCIES.has(code),
  }));

  cachedMap = new Map(cachedCurrencies.map((c) => [c.code, c]));
  return cachedCurrencies;
}

export function getAllWorldCurrencies(): CurrencyInfo[] {
  return buildCurrencyList();
}

export function getPopularCurrencies(): CurrencyInfo[] {
  const all = buildCurrencyList();
  const byCode = cachedMap!;
  return POPULAR_CODES.map((c) => byCode.get(c)).filter(
    (item): item is CurrencyInfo => Boolean(item)
  );
}

export function getCurrencySymbol(code: string): string {
  buildCurrencyList();
  return cachedMap?.get(code.toUpperCase())?.symbol || resolveSymbol(code);
}

export function isZeroDecimalCurrency(code: string): boolean {
  return ZERO_DECIMAL_CURRENCIES.has(code.toUpperCase());
}

export function getPdfSafeCurrencyPrefix(code: string): string {
  const sym = getCurrencySymbol(code);
  // Built-in jsPDF Helvetica only supports Latin-1 (code points <= 255)
  const isLatin1 = Array.from(sym).every((ch) => ch.charCodeAt(0) <= 255);
  return isLatin1 ? sym : `${code} `;
}
