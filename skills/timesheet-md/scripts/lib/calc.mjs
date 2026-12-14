// Compute a timesheet: rounded minutes, overtime split, amounts, and totals per day, project and week.
// Input is a validated document. Everything here is integer maths.

import {
  parseTime, parseBreak, roundMinutes, dayNumber, isoFromDay, weekday, weekStartOf, monthEnd,
  currencyDigits, parseMoney, amountFor,
} from './time.mjs';

export const PERIOD_KINDS = ['week', 'fortnight', 'month'];
export const ROUND_MODES = ['nearest', 'up', 'down'];
export const ROUND_INCREMENTS = [1, 5, 6, 10, 15, 30, 60];

/** The first and last day (day numbers) of a period. */
export function periodRange(period = {}) {
  const kind = period.kind || 'week';
  const start = dayNumber(period.start);
  if (start === null) return null;
  if (kind === 'month') return { kind, start, end: monthEnd(start) };
  return { kind, start, end: start + (kind === 'fortnight' ? 13 : 6) };
}

/** Absolute start and end (minutes since the epoch day 0) of one entry. Overnight entries end on the next day. */
export function entrySpan(entry) {
  const day = dayNumber(entry.date);
  const s = parseTime(entry.start);
  const e = parseTime(entry.end);
  if (day === null || s === null || e === null) return null;
  const startAbs = day * 1440 + s;
  const gross = e > s ? e - s : e + 1440 - s;
  return { startAbs, endAbs: startAbs + gross, gross, overnight: e <= s, day };
}

/**
 * Compute everything the sheet shows.
 * Returns { range, money, currency, digits, rows, days, projects, weeks, totals }.
 */
export function compute(doc) {
  const range = periodRange(doc.period);
  const currency = doc.currency || 'USD';
  const digits = currencyDigits(currency) ?? 2;
  const entries = Array.isArray(doc.entries) ? doc.entries : [];
  const round = doc.rounding || {};
  const ot = doc.overtime || null;
  const weekStart = doc.period?.weekStart || 'mon';
  const defaultRate = doc.rate !== undefined ? parseMoney(doc.rate, digits) : null;
  const money = defaultRate !== null || entries.some((e) => e.rate !== undefined);
  const dailyAfter = ot?.dailyAfter !== undefined ? Math.round(ot.dailyAfter * 60) : Infinity;
  const weeklyAfter = ot?.weeklyAfter !== undefined ? Math.round(ot.weeklyAfter * 60) : Infinity;
  const percent = ot ? Math.round((ot.multiplier ?? 1.5) * 100) : 100;

  // Work in time order, so overtime falls on the latest hours.
  const ordered = entries
    .map((entry, index) => ({ entry, index, span: entrySpan(entry) }))
    .sort((a, b) => a.span.startAbs - b.span.startAbs || a.index - b.index);

  const dayReg = new Map();
  const weekReg = new Map();
  const rows = ordered.map(({ entry, index, span }) => {
    const brk = parseBreak(entry.break) ?? 0;
    const net = span.gross - brk;
    const minutes = roundMinutes(net, round.increment, round.mode);
    const week = weekStartOf(span.day, weekStart);
    const dayUsed = dayReg.get(span.day) || 0;
    const weekUsed = weekReg.get(week) || 0;
    const room = Math.max(0, Math.min(dailyAfter - dayUsed, weeklyAfter - weekUsed));
    const regMin = Math.min(minutes, room);
    const otMin = minutes - regMin;
    dayReg.set(span.day, dayUsed + regMin);
    weekReg.set(week, weekUsed + regMin);
    const rateMinor = entry.rate !== undefined ? parseMoney(entry.rate, digits) : defaultRate;
    const regAmount = money ? amountFor(regMin, rateMinor, 100) : 0;
    const otAmount = money ? amountFor(otMin, rateMinor, percent) : 0;
    return {
      index, date: entry.date, day: span.day, week, start: parseTime(entry.start), end: parseTime(entry.end),
      overnight: span.overnight, breakMin: brk, netMin: net, minutes, regMin, otMin,
      project: entry.project || '', task: entry.task || '', rateMinor, regAmount, otAmount, amount: regAmount + otAmount,
    };
  });

  const sum = (list, f) => list.reduce((t, r) => t + f(r), 0);
  const roll = (list) => ({
    minutes: sum(list, (r) => r.minutes), regMin: sum(list, (r) => r.regMin), otMin: sum(list, (r) => r.otMin),
    regAmount: sum(list, (r) => r.regAmount), otAmount: sum(list, (r) => r.otAmount), amount: sum(list, (r) => r.amount),
  });
  const group = (key) => {
    const map = new Map();
    for (const r of rows) {
      const k = key(r);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(r);
    }
    return map;
  };

  const days = [...group((r) => r.day)].map(([day, list]) => ({ day, date: isoFromDay(day), weekday: weekday(day), rows: list, ...roll(list) }));
  const projects = [...group((r) => r.project || '')].map(([project, list]) => ({ project, ...roll(list) }));
  const weeks = [...group((r) => r.week)].map(([week, list]) => ({ week, date: isoFromDay(week), ...roll(list) }));
  return { range, money, currency, digits, percent, rows, days, projects, weeks, totals: roll(rows) };
}
