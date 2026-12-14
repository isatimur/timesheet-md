// Exact time and money maths. Minutes are integers. Money is an integer in minor units.
// No floating point reaches a total: every division rounds half up on integers.

const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONEY = /^(\d+)(?:\.(\d+))?$/;

/** "08:30" -> 510. Returns null when the text is not a time of day. */
export function parseTime(text) {
  const m = TIME.exec(String(text ?? '').trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** 510 -> "8:30". Minutes only; no days. */
export function hm(minutes) {
  const sign = minutes < 0 ? '-' : '';
  const m = Math.abs(minutes);
  return `${sign}${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

/** 510 -> "08:30" for a clock time. */
export function clock(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** 450 -> "7.50": decimal hours, two places, from integers. */
export function decimalHours(minutes) {
  const hundredths = divRound(minutes * 100, 60);
  return `${Math.floor(hundredths / 100)}.${String(hundredths % 100).padStart(2, '0')}`;
}

/** Break: a whole number of minutes, or "H:MM". Null when invalid. */
export function parseBreak(value) {
  if (value === undefined || value === null || value === '') return 0;
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 ? value : null;
  const t = parseTime(String(value));
  if (t !== null) return t;
  return /^\d+$/.test(String(value).trim()) ? Number(value) : null;
}

/** Integer division n / d rounded half up. n >= 0, d > 0. */
export function divRound(n, d) {
  return Math.floor((2 * n + d) / (2 * d));
}

/** Round worked minutes to an increment. mode: nearest (halves go up), up or down. */
export function roundMinutes(minutes, increment, mode = 'nearest') {
  if (!increment || increment <= 1) return minutes;
  if (mode === 'up') return Math.ceil(minutes / increment) * increment;
  if (mode === 'down') return Math.floor(minutes / increment) * increment;
  return divRound(minutes, increment) * increment;
}

// ---- dates (ISO yyyy-mm-dd, UTC, no time zones) ----

/** Days since 1970-01-01 for an ISO date, or null when it is not a real date. */
export function dayNumber(iso) {
  const m = DATE.exec(String(iso ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = Date.UTC(y, mo - 1, d);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return Math.round(ms / 86400000);
}

export function isoFromDay(n) {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}

/** 0 = Monday ... 6 = Sunday. */
export function weekday(n) {
  return (((n + 3) % 7) + 7) % 7;
}

/** The first day of the week that holds day n. weekStart is "mon" or "sun". */
export function weekStartOf(n, weekStart = 'mon') {
  const wd = weekday(n);
  return n - (weekStart === 'sun' ? (wd + 1) % 7 : wd);
}

/** Last day of the calendar month that holds day n. */
export function monthEnd(n) {
  const d = new Date(n * 86400000);
  return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0) / 86400000);
}

// ---- money ----

/** Minor-unit digits of a currency code (GBP 2, JPY 0, KWD 3). Null for an unknown code. */
export function currencyDigits(code) {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits;
  } catch {
    return null;
  }
}

/** "48.50" or 48.5 -> 4850 minor units. Returns null for text that is not an exact amount. */
export function parseMoney(value, digits) {
  const m = MONEY.exec(String(value ?? '').trim());
  if (!m) return null;
  const frac = m[2] ?? '';
  if (frac.length > digits && /[1-9]/.test(frac.slice(digits))) return null;
  const minor = Number(m[1] + frac.padEnd(digits, '0').slice(0, digits));
  return Number.isSafeInteger(minor) ? minor : null;
}

/** Amount for minutes at an hourly rate in minor units; percent is the pay multiplier (150 = 1.5x). */
export function amountFor(minutes, rateMinor, percent = 100) {
  return divRound(minutes * rateMinor * percent, 6000);
}

/** Format minor units as money for a locale. */
export function formatMoney(minor, currency, digits, locale = 'en') {
  const sign = minor < 0 ? -1 : 1;
  const abs = Math.abs(minor);
  const major = Math.floor(abs / 10 ** digits);
  const frac = abs % 10 ** digits;
  // Format the whole and fraction parts as a decimal string, so no float arithmetic is involved.
  const text = digits ? `${major}.${String(frac).padStart(digits, '0')}` : String(major);
  try {
    const nf = new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
    // formatToParts on a string keeps full precision in modern ICU.
    return (sign < 0 ? '-' : '') + nf.format(text);
  } catch {
    return `${sign < 0 ? '-' : ''}${text} ${currency}`;
  }
}
