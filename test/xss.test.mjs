// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderPreview } from '../skills/timesheet-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/timesheet-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/timesheet-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <u onmouseover=alert(1)>list item</u>',
  '&lt;script&gt; already escaped &amp; stays text',
];
// Every free-text field of a timesheet, as a function that puts one string in place.
const BASE = {
  title: 'T', worker: { name: 'W', role: 'R', id: 'I' }, client: { name: 'C', reference: 'F' },
  period: { kind: 'week', start: '2026-03-02' }, currency: 'GBP', rate: '10.00', notes: 'N',
  entries: [{ date: '2026-03-02', start: '09:00', end: '10:00', project: 'P', task: 'K' }], labels: { worker: 'L' },
};
const PUT = {
  title: (v) => ({ ...BASE, title: v }),
  'worker.name': (v) => ({ ...BASE, worker: { ...BASE.worker, name: v } }),
  'worker.role': (v) => ({ ...BASE, worker: { ...BASE.worker, role: v } }),
  'worker.id': (v) => ({ ...BASE, worker: { ...BASE.worker, id: v } }),
  'client.name': (v) => ({ ...BASE, client: { ...BASE.client, name: v } }),
  'client.reference': (v) => ({ ...BASE, client: { ...BASE.client, reference: v } }),
  project: (v) => ({ ...BASE, entries: [{ ...BASE.entries[0], project: v }] }),
  task: (v) => ({ ...BASE, entries: [{ ...BASE.entries[0], task: v }] }),
  notes: (v) => ({ ...BASE, notes: v }),
  'labels.worker': (v) => ({ ...BASE, labels: { worker: v, project: v, amountDue: v, otDaily: v, notes: v } }),
  blankWorker: (v) => ({ blank: true, worker: { name: v }, client: { name: v } }),
};
const FIELDS = Object.keys(PUT);

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|u)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      const doc = PUT[field](attack);
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderSheet(doc, { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet({ ...BASE, lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ ...BASE, title: ATTACKS[0], worker: { name: ATTACKS[1], role: ATTACKS[2] }, notes: ATTACKS[3] }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = { ...BASE, title: text(12), notes: text(40), worker: { name: text(6), role: text(6), id: text(3) }, client: { name: text(6), reference: text(4) },
      entries: [{ date: '2026-03-02', start: '09:00', end: '10:00', project: text(6), task: text(6) }], labels: { worker: text(5), notes: text(5) } };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSheet(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
