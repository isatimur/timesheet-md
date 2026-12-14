// Engine tests: time and money maths, overtime, rounding, validation, rendering, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, FIELDS } from '../skills/timesheet-md/scripts/lib/validate.mjs';
import { renderSheet, renderPreview } from '../skills/timesheet-md/scripts/lib/render.mjs';
import { compute, entrySpan, periodRange } from '../skills/timesheet-md/scripts/lib/calc.mjs';
import { LABEL_KEYS } from '../skills/timesheet-md/scripts/lib/labels.mjs';
import {
  parseTime, hm, clock, decimalHours, parseBreak, divRound, roundMinutes, dayNumber, isoFromDay, weekday, weekStartOf, monthEnd,
  currencyDigits, parseMoney, amountFor, formatMoney,
} from '../skills/timesheet-md/scripts/lib/time.mjs';
import { textDir, langDir, esc } from '../skills/timesheet-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/timesheet-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/timesheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const e = (date, start, end, brk = 0, extra = {}) => ({ date, start, end, break: brk, ...extra });
const base = { worker: { name: 'Ada' }, period: { kind: 'week', start: '2026-03-02' }, entries: [e('2026-03-02', '09:00', '17:00', 30)] };
const errs = (doc) => validate(doc).errors.join('\n');

test('there are at least five examples, and every example is valid and renders in every theme', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    assert.deepEqual(validate(load(f)).errors, [], f);
    for (const theme of THEME_IDS) for (const paper of PAPER_IDS) assert.match(renderSheet(load(f), { theme, paper }), /<article class="card /);
  }
});

test('time: parse, format, decimal hours', () => {
  assert.equal(parseTime('08:30'), 510);
  assert.equal(parseTime('8:05'), 485);
  assert.equal(parseTime('24:00'), null);
  assert.equal(parseTime('12:60'), null);
  assert.equal(parseTime('noon'), null);
  assert.equal(hm(510), '8:30');
  assert.equal(hm(5), '0:05');
  assert.equal(clock(1500), '01:00');
  assert.equal(decimalHours(450), '7.50');
  assert.equal(decimalHours(20), '0.33');
  assert.equal(decimalHours(40), '0.67');
  assert.equal(parseBreak(30), 30);
  assert.equal(parseBreak('0:45'), 45);
  assert.equal(parseBreak(undefined), 0);
  assert.equal(parseBreak(-1), null);
  assert.equal(parseBreak(1.5), null);
});

test('rounding: nearest (halves up), up and down at every increment', () => {
  assert.equal(roundMinutes(7, 15), 0);
  assert.equal(roundMinutes(8, 15), 15);
  assert.equal(roundMinutes(22, 15), 15);
  assert.equal(roundMinutes(23, 15), 30);
  assert.equal(roundMinutes(15, 15), 15);
  assert.equal(roundMinutes(1, 15, 'up'), 15);
  assert.equal(roundMinutes(15, 15, 'up'), 15);
  assert.equal(roundMinutes(16, 15, 'up'), 30);
  assert.equal(roundMinutes(29, 15, 'down'), 15);
  assert.equal(roundMinutes(14, 15, 'down'), 0);
  assert.equal(roundMinutes(452, 6), 450);
  assert.equal(roundMinutes(453, 6), 456);
  assert.equal(roundMinutes(452, 0), 452);
  assert.equal(roundMinutes(452, 1, 'up'), 452);
  assert.equal(roundMinutes(32, 60), 60);
  assert.equal(roundMinutes(29, 60), 0);
});

test('dates: day numbers, weekdays, week starts, month ends, real dates only', () => {
  assert.equal(dayNumber('1970-01-01'), 0);
  assert.equal(dayNumber('2026-02-30'), null);
  assert.equal(dayNumber('2026-13-01'), null);
  assert.equal(dayNumber('2028-02-29') - dayNumber('2028-02-28'), 1);
  assert.equal(isoFromDay(dayNumber('2026-03-02')), '2026-03-02');
  assert.equal(weekday(dayNumber('2026-03-02')), 0, 'Monday');
  assert.equal(weekday(dayNumber('2026-03-08')), 6, 'Sunday');
  assert.equal(isoFromDay(weekStartOf(dayNumber('2026-03-05'))), '2026-03-02');
  assert.equal(isoFromDay(weekStartOf(dayNumber('2026-03-08'))), '2026-03-02');
  assert.equal(isoFromDay(weekStartOf(dayNumber('2026-03-08'), 'sun')), '2026-03-08');
  assert.equal(isoFromDay(weekStartOf(dayNumber('2026-03-07'), 'sun')), '2026-03-01');
  assert.equal(isoFromDay(monthEnd(dayNumber('2026-02-10'))), '2026-02-28');
  assert.equal(isoFromDay(monthEnd(dayNumber('2028-02-10'))), '2028-02-29');
  const r = periodRange({ kind: 'fortnight', start: '2026-03-02' });
  assert.equal(r.end - r.start, 13);
  assert.equal(isoFromDay(periodRange({ kind: 'month', start: '2026-03-01' }).end), '2026-03-31');
  assert.equal(periodRange({ kind: 'week' }), null);
});

test('money: minor units are exact, with no float drift', () => {
  assert.equal(currencyDigits('GBP'), 2);
  assert.equal(currencyDigits('JPY'), 0);
  assert.equal(currencyDigits('KWD'), 3);
  assert.equal(currencyDigits('ZZZZ'), null);
  assert.equal(parseMoney('48.50', 2), 4850);
  assert.equal(parseMoney(48.5, 2), 4850);
  assert.equal(parseMoney('0.1', 2), 10);
  assert.equal(parseMoney('19.99', 2), 1999);
  assert.equal(parseMoney('3200', 0), 3200);
  assert.equal(parseMoney('48.505', 2), null, 'no silent rounding of a rate');
  assert.equal(parseMoney('48.500', 2), 4850, 'trailing zeros are fine');
  assert.equal(parseMoney('3200.5', 0), null);
  assert.equal(parseMoney('-5', 2), null);
  assert.equal(parseMoney('abc', 2), null);
  // 7 h 20 min at 48.00 = 352.00 exactly; 20 min at 0.07 per hour rounds half up.
  assert.equal(amountFor(440, 4800), 35200);
  assert.equal(amountFor(60, 4800, 150), 7200);
  assert.equal(amountFor(20, 7), 2, '2.33 minor units rounds to 2');
  assert.equal(amountFor(30, 5), 3, '2.5 rounds half up');
  assert.equal(divRound(5, 2), 3);
  assert.equal(formatMoney(170900, 'GBP', 2, 'en-GB'), '£1,709.00');
  assert.equal(formatMoney(107200, 'JPY', 0, 'ja-JP').replace(/\D/g, ''), '107200');
});

test('overnight shifts run across midnight and count on the day they start', () => {
  const s = entrySpan(e('2026-03-02', '22:00', '06:30'));
  assert.equal(s.gross, 510);
  assert.equal(s.overnight, true);
  assert.equal(s.endAbs - s.startAbs, 510);
  const c = compute({ ...base, entries: [e('2026-03-02', '22:00', '06:30', 30)] });
  assert.equal(c.rows[0].minutes, 480);
  assert.equal(isoFromDay(c.days[0].day), '2026-03-02');
  assert.equal(c.days.length, 1);
  assert.equal(entrySpan(e('2026-03-02', '09:00', '09:00')).gross, 1440);
});

test('overtime: daily threshold splits hours and money exactly', () => {
  const doc = {
    ...base, currency: 'USD', rate: '20.00', overtime: { dailyAfter: 8, multiplier: 1.5 },
    entries: [e('2026-03-02', '08:00', '12:00'), e('2026-03-02', '13:00', '19:30'), e('2026-03-03', '09:00', '17:00')],
  };
  const c = compute(doc);
  assert.equal(c.rows[0].regMin, 240);
  assert.equal(c.rows[1].regMin, 240, 'the second entry fills the day to 8 h');
  assert.equal(c.rows[1].otMin, 150, '6.5 h worked, 4 h regular room left, so 2.5 h overtime');
  assert.equal(c.rows[2].otMin, 0);
  assert.equal(c.totals.otMin, 150);
  assert.equal(c.rows[1].regAmount, 8000);
  assert.equal(c.rows[1].otAmount, 7500, '2.5 h x 20.00 x 1.5');
  assert.equal(c.totals.amount, 8000 + 8000 + 7500 + 16000);
});

test('overtime: weekly threshold uses regular minutes, in time order', () => {
  const entries = ['02', '03', '04', '05', '06'].map((d) => e(`2026-03-${d}`, '08:00', '17:00', 60)); // 5 x 8 h
  entries.push(e('2026-03-07', '09:00', '13:00')); // 4 h on Saturday, all beyond 40
  const c = compute({ ...base, currency: 'GBP', rate: '10.00', overtime: { weeklyAfter: 40, multiplier: 2 }, entries });
  assert.equal(c.totals.regMin, 2400);
  assert.equal(c.totals.otMin, 240);
  assert.equal(c.rows[5].otMin, 240);
  assert.equal(c.totals.regAmount, 40000);
  assert.equal(c.totals.otAmount, 8000, '4 h x 10.00 x 2');
  assert.equal(c.weeks.length, 1);
});

test('overtime: daily overtime does not count twice toward the weekly threshold', () => {
  const entries = [e('2026-03-02', '08:00', '20:00'), ...['03', '04', '05', '06'].map((d) => e(`2026-03-${d}`, '09:00', '17:00'))];
  // Monday 12 h: 8 regular + 4 daily overtime. Tue to Fri 4 x 8 h regular = 32. Regular total 40, so no weekly overtime.
  const c = compute({ ...base, currency: 'GBP', rate: '10.00', overtime: { dailyAfter: 8, weeklyAfter: 40, multiplier: 1.5 }, entries });
  assert.equal(c.totals.regMin, 2400);
  assert.equal(c.totals.otMin, 240);
});

test('overtime: a new week resets the weekly count (Monday start, and Sunday start)', () => {
  const entries = [e('2026-03-08', '08:00', '18:00'), e('2026-03-09', '08:00', '18:00')]; // Sun, Mon
  const mon = compute({ ...base, period: { kind: 'fortnight', start: '2026-03-02' }, overtime: { weeklyAfter: 10 }, entries });
  assert.equal(mon.totals.otMin, 0, 'with a Monday start, Sunday ends one week and Monday opens the next');
  const sun = compute({ ...base, period: { kind: 'fortnight', start: '2026-03-02', weekStart: 'sun' }, overtime: { weeklyAfter: 10 }, entries });
  assert.equal(sun.totals.otMin, 600, 'with a Sunday start, both days are in one week');
});

test('rounding applies to each entry, before overtime and money', () => {
  const doc = { ...base, currency: 'GBP', rate: '60.00', rounding: { increment: 15, mode: 'nearest' }, entries: [e('2026-03-02', '09:00', '10:08'), e('2026-03-02', '11:00', '11:07')] };
  const c = compute(doc);
  assert.deepEqual(c.rows.map((r) => r.netMin), [68, 7]);
  assert.deepEqual(c.rows.map((r) => r.minutes), [75, 0]);
  assert.equal(c.totals.amount, 7500);
  const up = compute({ ...doc, rounding: { increment: 15, mode: 'up' } });
  assert.deepEqual(up.rows.map((r) => r.minutes), [75, 15]);
  const down = compute({ ...doc, rounding: { increment: 15, mode: 'down' } });
  assert.deepEqual(down.rows.map((r) => r.minutes), [60, 0]);
});

test('per-entry rates override the default rate', () => {
  const c = compute({ ...base, currency: 'EUR', rate: '50.00', entries: [e('2026-03-02', '09:00', '10:00'), e('2026-03-03', '09:00', '10:00', 0, { rate: '75.50' })] });
  assert.deepEqual(c.rows.map((r) => r.amount), [5000, 7550]);
});

test('JPY has no minor units: amounts stay whole', () => {
  const c = compute({ ...base, currency: 'JPY', rate: '3200', entries: [e('2026-03-02', '09:00', '10:10')] });
  assert.equal(c.digits, 0);
  assert.equal(c.totals.amount, 3733, '70 min x 3200 / 60 = 3733.33, rounded half up');
});

test('totals agree: days, weeks and projects each add up to the grand total', () => {
  for (const f of examples) {
    const doc = load(f);
    if (doc.blank) continue;
    const c = compute(doc);
    for (const key of ['minutes', 'regMin', 'otMin', 'amount']) {
      for (const list of [c.days, c.weeks, c.projects]) {
        assert.equal(list.reduce((t, x) => t + x[key], 0), c.totals[key], `${f}: ${key}`);
      }
    }
    assert.equal(c.totals.regMin + c.totals.otMin, c.totals.minutes, f);
    assert.equal(c.totals.regAmount + c.totals.otAmount, c.totals.amount, f);
  }
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(errs({ ...base, worker: undefined }), /"worker" is required/);
  assert.match(errs({ ...base, period: undefined }), /"period" is required/);
  assert.match(errs({ ...base, period: { kind: 'week' } }), /"period.start" is required/);
  assert.match(errs({ ...base, period: { kind: 'year', start: '2026-03-02' } }), /"period.kind" is "year"/);
  assert.match(errs({ ...base, period: { kind: 'week', start: '2026-02-30' } }), /real date/);
  assert.match(errs({ ...base, colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base, title: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(errs({ ...base, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base, paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errs({ ...base, lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base, currency: 'pounds' }), /"currency" is "pounds"/);
  assert.match(errs({ ...base, rate: '48.505' }), /at most 2 decimal places/);
  assert.match(errs({ ...base, currency: 'JPY', rate: '3200.5' }), /at most 0 decimal places/);
  assert.match(errs({ ...base, rounding: { increment: 7 } }), /"rounding.increment" is 7/);
  assert.match(errs({ ...base, rounding: { mode: 'sideways' } }), /"rounding.mode"/);
  assert.match(errs({ ...base, overtime: {} }), /needs "dailyAfter" or "weeklyAfter"/);
  assert.match(errs({ ...base, overtime: { dailyAfter: 8, multiplier: 9 } }), /multiplier/);
  assert.match(errs({ ...base, labels: { nope: 'x' } }), /unknown label "nope"/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
  assert.match(errs({ ...base, worker: { name: '' } }), /"worker.name" is required/);
  assert.match(errs({ ...base, worker: { name: 'A', age: 3 } }), /unknown field "worker.age"/);
  assert.ok(LIMITS.entries >= 100);
  for (const k of ['worker', 'client', 'period', 'entries', 'labels', 'blank']) assert.ok(FIELDS.includes(k));
});

test('validate: entries', () => {
  const one = (entry, extra = {}) => ({ ...base, ...extra, entries: [entry] });
  assert.match(errs(one(e('2026-03-02', '9am', '17:00'))), /entries\[0\]\.start is "9am"; use 24-hour time/);
  assert.match(errs(one(e('2026-03-02', '09:00', '25:00'))), /entries\[0\]\.end/);
  assert.match(errs(one(e('2026-03-32', '09:00', '17:00'))), /entries\[0\]\.date/);
  assert.match(errs(one(e('2026-03-02', '09:00', '09:00'))), /same time/);
  assert.match(errs(one(e('2026-03-02', '09:00', '10:00', 60))), /break \(60 min\) is as long as the entry/);
  assert.match(errs(one(e('2026-03-02', '09:00', '10:00', -5))), /break/);
  assert.match(errs(one(e('2026-03-09', '09:00', '10:00'))), /outside the period \(2026-03-02 to 2026-03-08\)/);
  assert.match(errs(one({ date: '2026-03-02', start: '09:00', end: '10:00', mood: 'good' })), /unknown field "entries\[0\]\.mood"/);
  assert.match(errs(one(e('2026-03-02', '09:00', '10:00', 0, { rate: 'free' }), { rate: '10' })), /entries\[0\]\.rate/);
  assert.match(errs({ ...base, rate: '10', entries: [e('2026-03-02', '09:00', '10:00'), 5] }), /entries\[1\] must be an object/);
  assert.match(errs({ ...base, entries: 'many' }), /must be a list/);
  assert.match(errs({ ...base, entries: [e('2026-03-02', '09:00', '10:00', 0, { rate: '10' }), e('2026-03-03', '09:00', '10:00')] }), /some entries have no rate/);
  assert.match(validate({ ...base, overtime: { dailyAfter: 8 } }).warnings.join(), /no rate is set/);
});

test('validate: overlapping entries are errors, touching entries are not', () => {
  const doc = (...entries) => ({ ...base, entries });
  assert.match(errs(doc(e('2026-03-02', '09:00', '12:00'), e('2026-03-02', '11:59', '13:00'))), /entries\[0\] \(2026-03-02 09:00 to 12:00\) overlaps entries\[1\]/);
  assert.equal(errs(doc(e('2026-03-02', '09:00', '12:00'), e('2026-03-02', '12:00', '13:00'))), '');
  assert.equal(errs(doc(e('2026-03-02', '13:00', '14:00'), e('2026-03-02', '09:00', '12:00'))), '', 'order in the file does not matter');
  assert.match(errs(doc(e('2026-03-02', '13:00', '14:00'), e('2026-03-02', '09:00', '12:00'), e('2026-03-02', '13:30', '15:00'))), /entries\[0\].*overlaps entries\[2\]/);
  // An overnight shift runs into the next morning.
  assert.match(errs(doc(e('2026-03-02', '22:00', '06:00'), e('2026-03-03', '05:00', '09:00'))), /overlaps/);
  assert.equal(errs(doc(e('2026-03-02', '22:00', '06:00'), e('2026-03-03', '06:00', '09:00'))), '');
  // A long entry hides a short one inside it: compare with the furthest end, not only the neighbour.
  assert.match(errs(doc(e('2026-03-02', '08:00', '18:00'), e('2026-03-02', '09:00', '10:00'), e('2026-03-02', '17:00', '19:00'))), /overlaps/);
});

test('validate: blank mode needs no worker, period or entries', () => {
  assert.deepEqual(validate({ blank: true }), { errors: [], warnings: [] });
  assert.match(validate({ blank: true, entries: [e('2026-03-02', '09:00', '10:00')] }).warnings.join(), /not printed/);
  assert.match(errs({ blank: 'yes' }), /"blank" must be true or false/);
  const html = renderSheet({ blank: true, worker: { name: 'Ada' }, entries: [e('2026-03-02', '09:00', '10:00')] });
  assert.doesNotMatch(html, /09:00/);
  assert.equal((html.match(/<tr class="blank">/g) || []).length, 7);
  assert.match(html, /<tr class="blank"><td class="c-day"><b>Mon<\/b>/);
  const month = renderSheet({ blank: true, period: { kind: 'month', start: '2026-03-01' } });
  assert.equal((month.match(/<tr class="blank">/g) || []).length, 31);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/timesheet-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/timesheet-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/timesheet-md.schema.json to skills/timesheet-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(Object.keys(schema.properties), FIELDS);
  assert.deepEqual(Object.keys(schema.properties.labels.properties), LABEL_KEYS);
  assert.equal(schema.properties.title.maxLength, LIMITS.title);
  assert.equal(schema.properties.notes.maxLength, LIMITS.notes);
  assert.equal(schema.properties.entries.maxItems, LIMITS.entries);
});

test('render: one sheet, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderSheet(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="card /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
    }
  }
  assert.match(renderSheet(base), /<title>Timesheet · Ada<\/title>/);
});

test('render: rows, totals, signature lines and the rules line', () => {
  const html = renderSheet({
    ...base, currency: 'GBP', rate: '48.00', rounding: { increment: 15, mode: 'nearest' }, overtime: { dailyAfter: 7, multiplier: 1.5 },
    entries: [e('2026-03-02', '22:00', '06:30', 30)],
  });
  assert.match(html, /<td class="num">06:30 <small class="next">\+1<\/small><\/td>/);
  assert.match(html, /8:00<\/td><td class="num">1:00<\/td>/, 'hours and overtime');
  assert.match(html, /£408\.00/, '7 h x 48.00 + 1 h x 48.00 x 1.5 = 336 + 72');
  assert.match(html, /Worker signature/);
  assert.match(html, /Approved by/);
  assert.match(html, /Time rounded to the nearest 15 min · Overtime at ×1\.5 after 7 h a day/);
  assert.match(html, /class="due"/);
  const plain = renderSheet({ ...base });
  assert.doesNotMatch(plain, /Amount due/, 'no rate, no money');
  assert.doesNotMatch(plain, /Overtime<\/th>/);
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderSheet({ ...base, theme: 'shift' }), /theme-shift/);
  assert.match(renderSheet({ ...base, theme: 'shift' }, { theme: 'office' }), /class="card theme-office/);
  assert.throws(() => renderSheet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderSheet(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(base), /fonts\.googleapis/);
});

test('labels: a document can rename every word on the sheet', () => {
  const html = renderSheet({ ...base, labels: { titleWeek: 'Hoja de horas', worker: 'Trabajador', workerSignature: 'Firma' } });
  assert.match(html, /Hoja de horas/);
  assert.match(html, /<dt>Trabajador<\/dt>/);
  assert.match(html, /<span class="cap">Firma<\/span>/);
});

test('preview: one sheet per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['shift'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('arabic-week.json');
  const html = renderSheet(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /ليلى المنصوري/);
  assert.match(html, /جدول الساعات الأسبوعي/);
  const jp = renderSheet(load('japan-fortnight.json'));
  assert.match(jp, /斎藤 みなみ/);
  assert.match(jp, /<html lang="ja" dir="ltr"/);
  const ru = renderSheet({ ...base, worker: { name: 'Ольга Смирнова' }, client: { name: 'Café Ñandú' } });
  assert.match(ru, /Ольга Смирнова/);
  assert.match(ru, /Café Ñandú/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  const fontSets = new Set();
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    fontSets.add(t.fonts.join('|'));
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(fontSets.size, 5, 'each theme has its own type');
});
