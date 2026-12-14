// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x paper must print on one page, and nothing may spill sideways.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet } from '../skills/timesheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/timesheet-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/timesheet-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/timesheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        yield { name: `${path.basename(file, '.json')}-${theme}-${paper}`, html: renderSheet(doc, { theme, paper }), pages: 1 };
      }
    }
  }
}

// The table, the totals and the signature lines must sit inside the page.
export async function measure(page) {
  const bad = await page.evaluate(() => {
    const card = document.querySelector('.card').getBoundingClientRect();
    const out = [];
    for (const el of document.querySelectorAll('.ts td, .ts th, .sig .line, .tot dd, .meta dd')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > card.right + 1 || r.left < card.left - 1 || r.bottom > card.bottom + 1)) out.push(el.className || el.tagName);
    }
    const body = document.querySelector('.card-body');
    return { out: out.length, spill: body.scrollWidth > body.clientWidth + 1 };
  });
  return { ok: bad.out === 0 && !bad.spill, note: 'table, totals and signatures inside the page' };
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.7;
