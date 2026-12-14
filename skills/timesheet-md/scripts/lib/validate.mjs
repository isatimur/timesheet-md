// Validate a timesheet document. Zero dependencies: this mirrors schema/timesheet-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { PERIOD_KINDS, ROUND_MODES, ROUND_INCREMENTS, periodRange, entrySpan } from './calc.mjs';
import { parseTime, parseBreak, dayNumber, currencyDigits, parseMoney, hm } from './time.mjs';

export const LIMITS = { title: 120, notes: 600, name: 80, text: 120, entries: 400 };
export const FIELDS = ['$schema', 'title', 'worker', 'client', 'period', 'currency', 'locale', 'rate', 'rounding', 'overtime', 'entries', 'notes', 'blank', 'labels', 'theme', 'paper', 'lang'];
export const REQUIRED = [];
const ENTRY_FIELDS = ['date', 'start', 'end', 'break', 'project', 'task', 'rate'];
const PARTY_FIELDS = { worker: ['name', 'id', 'role'], client: ['name', 'reference'] };
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  const text = (v, path, max) => {
    if (typeof v !== 'string') return errors.push(`"${path}" must be text`);
    if (charCount(v) > max) errors.push(`"${path}" has ${charCount(v)} characters; the limit is ${max}`);
  };
  const blank = doc.blank === true;
  if (doc.blank !== undefined && typeof doc.blank !== 'boolean') errors.push('"blank" must be true or false');
  if (doc.title !== undefined) text(doc.title, 'title', LIMITS.title);
  if (doc.notes !== undefined) text(doc.notes, 'notes', LIMITS.notes);
  for (const k of ['$schema', 'locale']) if (doc[k] !== undefined && typeof doc[k] !== 'string') errors.push(`"${k}" must be text`);

  for (const [who, fields] of Object.entries(PARTY_FIELDS)) {
    const p = doc[who];
    if (p === undefined) {
      if (!blank && who === 'worker') errors.push('"worker" is required: give { "name": "..." } (or set "blank": true)');
      continue;
    }
    if (!isObj(p)) { errors.push(`"${who}" must be an object with ${fields.join(', ')}`); continue; }
    for (const k of Object.keys(p)) if (!fields.includes(k)) errors.push(`unknown field "${who}.${k}" (allowed: ${fields.join(', ')})`);
    for (const k of fields) if (p[k] !== undefined) text(p[k], `${who}.${k}`, LIMITS.name);
    if (!blank && who === 'worker' && (typeof p.name !== 'string' || !p.name.trim())) errors.push('"worker.name" is required');
  }

  // Period.
  const per = doc.period;
  if (per === undefined) {
    if (!blank) errors.push('"period" is required: { "kind": "week", "start": "2026-03-02" }');
  } else if (!isObj(per)) {
    errors.push('"period" must be an object');
  } else {
    for (const k of Object.keys(per)) if (!['kind', 'start', 'weekStart'].includes(k)) errors.push(`unknown field "period.${k}" (allowed: kind, start, weekStart)`);
    if (per.kind !== undefined && !PERIOD_KINDS.includes(per.kind)) errors.push(`"period.kind" is "${per.kind}"; use one of: ${PERIOD_KINDS.join(', ')}`);
    if (per.weekStart !== undefined && !['mon', 'sun'].includes(per.weekStart)) errors.push('"period.weekStart" must be "mon" or "sun"');
    if (per.start === undefined) {
      if (!blank) errors.push('"period.start" is required, as YYYY-MM-DD');
    } else if (typeof per.start !== 'string' || !ISO.test(per.start) || dayNumber(per.start) === null) {
      errors.push(`"period.start" is "${per.start}"; use a real date as YYYY-MM-DD`);
    }
  }

  // Currency, rate, rounding, overtime.
  let digits = 2;
  if (doc.currency !== undefined) {
    const d = typeof doc.currency === 'string' ? currencyDigits(doc.currency) : null;
    if (!/^[A-Z]{3}$/.test(String(doc.currency)) || d === null) errors.push(`"currency" is "${doc.currency}"; use an ISO 4217 code such as "GBP" or "USD"`);
    else digits = d;
  }
  const checkRate = (v, path) => {
    if (typeof v !== 'string' && typeof v !== 'number') return errors.push(`"${path}" must be an hourly rate such as "48.50"`);
    if (parseMoney(v, digits) === null) errors.push(`"${path}" is "${v}"; use a plain amount with at most ${digits} decimal place${digits === 1 ? '' : 's'}`);
  };
  if (doc.rate !== undefined) checkRate(doc.rate, 'rate');
  if (doc.rounding !== undefined) {
    const r = doc.rounding;
    if (!isObj(r)) errors.push('"rounding" must be an object: { "increment": 15, "mode": "nearest" }');
    else {
      for (const k of Object.keys(r)) if (!['increment', 'mode'].includes(k)) errors.push(`unknown field "rounding.${k}" (allowed: increment, mode)`);
      if (r.increment !== undefined && !ROUND_INCREMENTS.includes(r.increment)) errors.push(`"rounding.increment" is ${JSON.stringify(r.increment)}; use one of: ${ROUND_INCREMENTS.join(', ')} (minutes)`);
      if (r.mode !== undefined && !ROUND_MODES.includes(r.mode)) errors.push(`"rounding.mode" is "${r.mode}"; use one of: ${ROUND_MODES.join(', ')}`);
    }
  }
  if (doc.overtime !== undefined) {
    const o = doc.overtime;
    if (!isObj(o)) errors.push('"overtime" must be an object: { "dailyAfter": 8, "weeklyAfter": 40, "multiplier": 1.5 }');
    else {
      for (const k of Object.keys(o)) if (!['dailyAfter', 'weeklyAfter', 'multiplier'].includes(k)) errors.push(`unknown field "overtime.${k}" (allowed: dailyAfter, weeklyAfter, multiplier)`);
      for (const k of ['dailyAfter', 'weeklyAfter']) {
        if (o[k] !== undefined && !(typeof o[k] === 'number' && o[k] > 0 && o[k] <= (k === 'dailyAfter' ? 24 : 168))) errors.push(`"overtime.${k}" must be a number of hours above 0`);
      }
      if (o.multiplier !== undefined && !(typeof o.multiplier === 'number' && o.multiplier >= 1 && o.multiplier <= 5)) errors.push('"overtime.multiplier" must be a number from 1 to 5, such as 1.5');
      if (o.dailyAfter === undefined && o.weeklyAfter === undefined) errors.push('"overtime" needs "dailyAfter" or "weeklyAfter" (hours)');
    }
  }

  // Labels.
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) errors.push('"labels" must be an object of text');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string') errors.push(`"labels.${k}" must be text`);
        else if (charCount(v) > LIMITS.text) errors.push(`"labels.${k}" has ${charCount(v)} characters; the limit is ${LIMITS.text}`);
      }
    }
  }

  // Entries.
  const spans = [];
  if (doc.entries !== undefined) {
    if (!Array.isArray(doc.entries)) errors.push('"entries" must be a list');
    else if (blank && doc.entries.length) warnings.push('"blank" is true, so the entries are not printed');
    else {
      if (doc.entries.length > LIMITS.entries) errors.push(`"entries" has ${doc.entries.length} items; the limit is ${LIMITS.entries}`);
      const range = isObj(per) ? periodRange(per) : null;
      let rateMissing = false;
      doc.entries.forEach((e, i) => {
        const at = `entries[${i}]`;
        if (!isObj(e)) { errors.push(`${at} must be an object`); return; }
        for (const k of Object.keys(e)) if (!ENTRY_FIELDS.includes(k)) errors.push(`unknown field "${at}.${k}" (allowed: ${ENTRY_FIELDS.join(', ')})`);
        let ok = true;
        const d = dayNumber(e.date);
        if (typeof e.date !== 'string' || d === null) { errors.push(`${at}.date is "${e.date}"; use a real date as YYYY-MM-DD`); ok = false; }
        for (const k of ['start', 'end']) {
          if (parseTime(e[k]) === null) { errors.push(`${at}.${k} is ${JSON.stringify(e[k])}; use 24-hour time as HH:MM`); ok = false; }
        }
        for (const k of ['project', 'task']) if (e[k] !== undefined) text(e[k], `${at}.${k}`, LIMITS.name);
        if (e.rate !== undefined) checkRate(e.rate, `${at}.rate`);
        else if (doc.rate === undefined) rateMissing = true;
        const brk = parseBreak(e.break);
        if (brk === null) { errors.push(`${at}.break is ${JSON.stringify(e.break)}; use whole minutes such as 30, or "0:30"`); ok = false; }
        if (!ok) return;
        const span = entrySpan(e);
        if (span.gross === 1440) { errors.push(`${at}: start and end are the same time (${e.start}); an entry is at most 23:59 long`); return; }
        if (brk >= span.gross) { errors.push(`${at}: the break (${brk} min) is as long as the entry (${hm(span.gross)}); shorten the break`); return; }
        if (range && (d < range.start || d > range.end)) errors.push(`${at}.date ${e.date} is outside the period (${isoRange(range)})`);
        spans.push({ i, span, e });
      });
      const anyRate = doc.rate !== undefined || doc.entries.some((e) => isObj(e) && e.rate !== undefined);
      if (anyRate && rateMissing) errors.push('some entries have no rate; set a top-level "rate" or give every entry its own "rate"');
      if (doc.overtime && !anyRate) warnings.push('"overtime" splits the hours, but no rate is set, so no amounts are shown');
    }
  }
  // Overlaps: sort by start and compare neighbours. An overnight entry runs into the next day.
  spans.sort((a, b) => a.span.startAbs - b.span.startAbs);
  for (let k = 1; k < spans.length; k++) {
    const prev = spans[k - 1];
    const cur = spans[k];
    // Compare with the furthest end seen so far, not only the neighbour.
    const furthest = spans.slice(0, k).reduce((a, b) => (b.span.endAbs > a.span.endAbs ? b : a));
    if (cur.span.startAbs < furthest.span.endAbs) {
      errors.push(`entries[${furthest.i}] (${furthest.e.date} ${furthest.e.start} to ${furthest.e.end}) overlaps entries[${cur.i}] (${cur.e.date} ${cur.e.start} to ${cur.e.end}); fix one of the times`);
    }
    void prev;
  }

  if (doc.theme !== undefined && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (doc.paper !== undefined && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  for (const k of ['theme', 'paper', 'lang']) if (doc[k] !== undefined && typeof doc[k] !== 'string') errors.push(`"${k}" must be text`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (!blank && Array.isArray(doc.entries) && doc.entries.length === 0) warnings.push('"entries" is empty; the sheet will have no rows. Set "blank": true for a fill-in sheet.');
  if (!blank && Array.isArray(doc.entries) && doc.entries.length > 45) warnings.push(`${doc.entries.length} entries on one page make the text small; use a shorter period or --paper a4`);
  return { errors, warnings };
}

function isoRange(r) {
  const f = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
  return `${f(r.start)} to ${f(r.end)}`;
}
