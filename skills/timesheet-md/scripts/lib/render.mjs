// Render a timesheet document to one self-contained, print-ready HTML file.
// @page matches the paper, and a small inline script shrinks the text until
// the sheet fits one page (data-fit="ok" on <html>).

import { esc, langDir, notesToHtml } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { compute, periodRange } from './calc.mjs';
import { labelsFor } from './labels.mjs';
import { hm, clock, decimalHours, formatMoney, weekday } from './time.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#e6e6e1;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.card{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--k) * var(--scale, 1) * 9pt);box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.14);overflow-wrap:anywhere}
.card-head{flex:none}
.card-body{flex:1 1 auto;min-height:0;overflow:hidden}
.card-foot{flex:none}
.meta{display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:.6em 1.6em}
.meta dt{font-size:.78em;text-transform:uppercase;letter-spacing:.08em}
.meta dd{min-height:1.5em;overflow-wrap:anywhere}
.meta dd small{display:block;font-size:.85em;opacity:.7}
.meta .fill dd{border-bottom:.3mm solid currentColor;opacity:.55;height:1.6em}
table{width:100%;border-collapse:collapse;table-layout:fixed}
th,td{text-align:start;vertical-align:middle;overflow-wrap:anywhere}
th{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.num{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}
.ts .c-day{width:15%}.ts .c-time{width:9%}.ts .c-break{width:8%}.ts .c-hours{width:9%}.ts .c-ot{width:11%}.ts .c-rate{width:10%}.ts .c-amt{width:12%}
.ts td.proj small{display:block;opacity:.7;font-size:.88em}
.ts td.proj{padding-inline-end:1em}
.ts .again .c-day{opacity:0}
.ts td small.next{font-size:.7em;opacity:.7;white-space:nowrap}
.card.roomy .ts td{padding-block:.95em}
.card.roomy .ts .blank td{height:4.1em}
.card.roomy .sums{margin-top:2.4em}
.card.roomy .card-head .meta{margin-block:1.6em 1.8em}
.card.dense .ts td{padding-block:.26em}
.card.dense .ts th{padding-block:.35em}
.card.dense .ts .c-day{width:12%}
.card.dense .ts td.proj small{display:inline;margin-inline-start:.6em}
.card.dense .ts .blank td{height:1.9em}
.card.dense .sums{margin-top:1.1em}
.card.dense .card-title{font-size:2.4em}
.card.dense .meta{margin-block:.7em .8em}
.card.dense .sig .line{height:2.4em}
.sums{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:1.6em;margin-top:1.6em;align-items:start}
.sums h2{font-size:.82em;text-transform:uppercase;letter-spacing:.09em;margin-bottom:.5em}
.sums table td,.sums table th{padding:.22em 0}
.sums .num{padding-inline-start:.6em}
.tot div{display:flex;justify-content:space-between;gap:1em;padding:.22em 0}
.tot dd{font-variant-numeric:tabular-nums;text-align:end;white-space:nowrap}
.tot div{flex-wrap:wrap}
.tot dd{margin-inline-start:auto}
.tot .due{margin-top:.4em;padding-top:.5em;font-weight:700}
.tot .blankline dt{white-space:nowrap}
.tot .blankline dd{flex:1 0 50%;margin-inline-start:1em;height:1.8em;border-bottom:.3mm solid currentColor;opacity:.55}
.card .ts .blank td{border-bottom:.25mm solid rgba(0,0,0,.5)}
.card .ts .blank td+td{border-inline-start:.2mm solid rgba(0,0,0,.22)}
.scribble{margin-top:1.8em}
.scribble b{font-size:.82em;text-transform:uppercase;letter-spacing:.09em}
.scribble div{height:13em;margin-top:.4em;background:repeating-linear-gradient(to bottom,transparent 0,transparent 2.4em,rgba(0,0,0,.3) 2.4em,rgba(0,0,0,.3) calc(2.4em + .25mm))}
.rules{margin-top:1.2em;font-size:.82em;opacity:.8}
.notes{margin-top:.8em;font-size:.9em}
.notes p+p{margin-top:.4em}
.card-foot .sigs{display:grid;grid-template-columns:2fr 1fr 2fr 1fr;gap:1.6em;align-items:end}
.sig .line{display:block;height:3.4em;border-bottom:.3mm solid currentColor}
.sig .cap{display:block;margin-top:.35em;font-size:.78em;text-transform:uppercase;letter-spacing:.08em}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w);height:var(--page-h)}
  body{background:none;padding:0;display:block;min-height:0}
  .card{box-shadow:none}
}`;

// Shrink the sheet text in small steps until the body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.card').forEach(function(c){var b=c.querySelector('.card-body');var s=1;c.style.setProperty('--scale','1');while(b&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)&&s>0.5){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

// ---- formatting helpers ----

function makeFormat(doc) {
  const locale = doc.locale || doc.lang || 'en';
  const safe = (fn, fallback) => {
    try {
      return fn();
    } catch {
      return fallback();
    }
  };
  const fmt = (opts) => safe(() => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }), () => new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...opts }));
  const wd = fmt({ weekday: 'short' });
  const dm = fmt({ day: 'numeric', month: 'short' });
  const dmy = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
  const at = (f, n) => f.format(new Date(n * 86400000));
  return {
    locale,
    weekdayName: (n) => at(wd, n),
    dayMonth: (n) => at(dm, n),
    full: (n) => at(dmy, n),
    /** "2 Mar to 8 Mar 2026" */
    range: (a, b) => `${at(dm, a)} – ${at(dmy, b)}`,
    /** Weekday names Monday to Sunday, from a known Monday (2024-01-01 = day 19723). */
    weekdayNames: () => Array.from({ length: 7 }, (_, i) => at(wd, 19723 + i)),
    money: (minor) => formatMoney(minor, doc.currency || 'USD', digitsOf(doc), locale),
  };
}
const digitsOf = (doc) => compute({ currency: doc.currency }).digits;

const dur = (m) => hm(m);
const durDec = (m) => `${hm(m)} <small class="dec">(${decimalHours(m)})</small>`;

// ---- sheet pieces ----

function head(doc, c, L, F, blank) {
  const kind = doc.period?.kind || 'week';
  const title = doc.title || L[kind === 'month' ? 'titleMonth' : kind === 'fortnight' ? 'titleFortnight' : 'titleWeek'];
  const range = c.range;
  const party = (k, v, sub) => `<div${v ? '' : ' class="fill"'}><dt>${esc(L[k])}</dt><dd dir="auto">${v ? esc(v) : ''}${sub ? `<small>${esc(sub)}</small>` : ''}</dd></div>`;
  const w = doc.worker || {};
  const cl = doc.client || {};
  const items = [
    party('worker', w.name, w.role),
    party('client', cl.name, cl.reference ? `${L.reference}: ${cl.reference}` : ''),
    `<div${range ? '' : ' class="fill"'}><dt>${esc(L.period)}</dt><dd>${range ? esc(F.range(range.start, range.end)) : ''}</dd></div>`,
  ];
  if (w.id || blank) items.push(party('workerId', w.id));
  return `<header class="card-head">
<h1 class="card-title" dir="auto">${esc(title)}</h1>
<dl class="meta" style="--cols:${items.length === 4 ? 4 : 3}">${items.join('')}</dl>
</header>`;
}

function dayCell(n, F) {
  return `<b>${esc(F.weekdayName(n))}</b> ${esc(F.dayMonth(n))}`;
}

function tableHead(c, L, cols) {
  const h = (cls, key, num) => `<th class="${cls}${num ? ' num' : ''}" scope="col">${esc(L[key])}</th>`;
  return `<thead><tr>${h('c-day', 'day')}<th class="c-proj" scope="col">${esc(L.project)}</th>${h('c-time', 'start', 1)}${h('c-time', 'end', 1)}${h('c-break', 'break', 1)}${h('c-hours', 'hours', 1)}${cols.ot ? h('c-ot', 'overtime', 1) : ''}${cols.money ? h('c-rate', 'rate', 1) + h('c-amt', 'amount', 1) : ''}</tr></thead>`;
}

function filledRows(c, L, F, cols) {
  const money = (m) => F.money(m);
  const showEmpty = c.range && c.range.end - c.range.start <= 13;
  const byDay = new Map(c.days.map((d) => [d.day, d]));
  const dayList = showEmpty ? Array.from({ length: c.range.end - c.range.start + 1 }, (_, i) => c.range.start + i) : c.days.map((d) => d.day);
  const out = [];
  for (const n of dayList) {
    const d = byDay.get(n);
    if (!d) {
      out.push(`<tr class="empty${weekday(n) >= 5 ? ' off' : ''}"><td class="c-day">${dayCell(n, F)}</td><td></td><td></td><td></td><td></td><td></td>${cols.ot ? '<td></td>' : ''}${cols.money ? '<td></td><td></td>' : ''}</tr>`);
      continue;
    }
    d.rows.forEach((r, i) => {
      const proj = r.project || r.task
        ? `<td class="proj" dir="auto">${esc(r.project || r.task)}${r.project && r.task ? `<small>${esc(r.task)}</small>` : ''}</td>`
        : '<td class="proj"></td>';
      out.push(`<tr class="${i ? 'again' : 'first'}"><td class="c-day">${dayCell(n, F)}</td>${proj}<td class="num">${clock(r.start)}</td><td class="num">${clock(r.end)}${r.overnight ? ` <small class="next">+1</small>` : ''}</td><td class="num">${r.breakMin ? dur(r.breakMin) : '–'}</td><td class="num">${dur(r.minutes)}</td>${cols.ot ? `<td class="num">${r.otMin ? dur(r.otMin) : '–'}</td>` : ''}${cols.money ? `<td class="num">${money(r.rateMinor)}</td><td class="num">${money(r.amount)}</td>` : ''}</tr>`);
    });
    if (d.rows.length > 1) {
      out.push(`<tr class="daytotal"><td class="c-day"></td><td class="proj">${esc(L.dayTotal)}</td><td></td><td></td><td></td><td class="num">${dur(d.minutes)}</td>${cols.ot ? `<td class="num">${d.otMin ? dur(d.otMin) : '–'}</td>` : ''}${cols.money ? `<td></td><td class="num">${money(d.amount)}</td>` : ''}</tr>`);
    }
  }
  return out;
}

function blankRows(range, F) {
  const names = F.weekdayNames();
  const days = range ? Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start + i) : null;
  const rows = [];
  const count = days ? days.length : 7;
  for (let i = 0; i < count; i++) {
    const label = days ? dayCell(days[i], F) : `<b>${esc(names[i])}</b>`;
    rows.push(`<tr class="blank"><td class="c-day">${label}</td><td></td><td></td><td></td><td></td><td></td></tr>`);
  }
  return rows;
}

function summaries(c, L, F, blank) {
  const t = c.totals;
  const ot = c.percent !== 100 || t.otMin > 0;
  const lines = [];
  const row = (label, value, cls = '') => `<div class="${cls}"><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  if (blank) {
    const b = (k, cls = '') => `<div class="blankline ${cls}"><dt>${esc(L[k])}</dt><dd></dd></div>`;
    return `<section class="sums blank-sums"><dl class="tot" style="grid-column:1/-1;width:55%;margin-inline-start:auto">${b('regular')}${b('overtime')}${b('total')}${b('amountDue', 'due')}</dl></section>`;
  }
  lines.push(row(L.regular, durDec(t.regMin)));
  if (ot) lines.push(row(L.overtime, durDec(t.otMin)));
  lines.push(row(L.total, durDec(t.minutes), 'sub'));
  if (c.money) {
    if (ot) {
      lines.push(row(L.regularPay, F.money(t.regAmount)));
      lines.push(row(L.overtimePay, F.money(t.otAmount)));
    }
    lines.push(row(L.amountDue, F.money(t.amount), 'due'));
  }
  const pRows = c.projects.map((p) => `<tr><td dir="auto">${esc(p.project || L.noProject)}</td><td class="num">${dur(p.minutes)}</td>${c.money ? `<td class="num">${F.money(p.amount)}</td>` : ''}</tr>`).join('');
  const wRows = c.weeks.map((w) => `<tr><td>${esc(F.dayMonth(w.week))}</td><td class="num">${dur(w.minutes)}</td>${ot ? `<td class="num">${w.otMin ? dur(w.otMin) : '–'}</td>` : ''}${c.money ? `<td class="num">${F.money(w.amount)}</td>` : ''}</tr>`).join('');
  return `<section class="sums">
<div class="sum-project"><h2>${esc(L.byProject)}</h2><table><tbody>${pRows}</tbody></table></div>
<div class="sum-week"><h2>${esc(L.byWeek)}</h2><table><tbody>${wRows}</tbody></table></div>
<dl class="tot">${lines.join('')}</dl>
</section>`;
}

function rulesLine(doc, L, c) {
  const parts = [];
  const r = doc.rounding;
  if (r?.increment > 1) parts.push(L[r.mode === 'up' ? 'roundUp' : r.mode === 'down' ? 'roundDown' : 'roundNearest'].replace('{n}', r.increment));
  const o = doc.overtime;
  const x = `×${c.percent / 100}`;
  if (o?.dailyAfter !== undefined) parts.push(L.otDaily.replace('{x}', x).replace('{h}', o.dailyAfter));
  if (o?.weeklyAfter !== undefined) parts.push(L.otWeekly.replace('{x}', x).replace('{h}', o.weeklyAfter));
  return parts.length ? `<p class="rules" dir="auto">${parts.map(esc).join(' · ')}</p>` : '';
}

/** One sheet. Every user string is escaped here or in notesToHtml. */
function sheet(doc, theme, paper) {
  const blank = doc.blank === true;
  const L = labelsFor(doc);
  const F = makeFormat(doc);
  const c = compute(blank ? { ...doc, entries: [] } : doc);
  if (!c.range && doc.period) c.range = periodRange(doc.period);
  const cols = { ot: !blank && !!doc.overtime, money: !blank && c.money };
  const rows = blank ? blankRows(c.range, F) : filledRows(c, L, F, cols);
  const t = c.totals;
  const grand = blank
    ? `<tr class="grand"><td colspan="5">${esc(L.total)}</td><td></td></tr>`
    : `<tr class="grand"><td colspan="5">${esc(L.total)}</td><td class="num">${dur(t.minutes)}</td>${cols.ot ? `<td class="num">${dur(t.otMin)}</td>` : ''}${cols.money ? `<td></td><td class="num">${F.money(t.amount)}</td>` : ''}</tr>`;
  const k = (paper.w / 210).toFixed(4);
  const sig = (cap) => `<div class="sig"><span class="line"></span><span class="cap">${esc(cap)}</span></div>`;
  const size = rows.length > 17 ? ' dense' : rows.length < 14 ? ' roomy' : '';
  return `<article class="card theme-${theme.id}${size}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k}">
${head(doc, c, L, F, blank)}
<div class="card-body">
<table class="ts">${tableHead(c, L, cols)}<tbody>${rows.join('')}</tbody><tfoot>${grand}</tfoot></table>
${summaries(c, L, F, blank)}
${blank ? `<div class="scribble"><b>${esc(L.notes)}</b><div></div></div>` : rulesLine(doc, L, c)}
${doc.notes ? `<div class="notes" dir="auto"><p class="notes-h"><b>${esc(L.notes)}</b></p>${notesToHtml(doc.notes)}</div>` : ''}
</div>
<footer class="card-foot"><div class="sigs">${sig(L.workerSignature)}${sig(L.date)}${sig(L.approvedBy)}${sig(L.date)}</div></footer>
</article>`;
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  const w = doc.worker?.name;
  const title = doc.title || (w ? `Timesheet · ${w}` : 'Timesheet');
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready timesheet. Options override the document's theme and paper. */
export function renderSheet(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return page({ doc, themes: [t], paper: p, body: sheet(doc, t, p), webfonts });
}

/** Render the same sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = list
    .map((t) => `<figure class="preview">${sheet(doc, t, p)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}


