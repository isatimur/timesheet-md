// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 the first example in each theme
//   site/shots/example-<name>.jpg          every example in its own theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet } from '../skills/timesheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/timesheet-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/timesheet-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/timesheet-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSheet(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const first = 'design-week';
  const own = new Map(examples.map((f) => [path.basename(f, '.json'), JSON.parse(readFileSync(path.join(root, 'examples', f), 'utf8')).theme]));
  await withBrowser(async ({ page, open }) => {
    const shoot = async (p, target) => {
      await open(p.out);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
      await (await page.$('.card')).screenshot({ path: target, type: 'jpeg', quality: 86 });
      console.log(`shot ${path.relative(root, target)}`);
    };
    for (const p of pages.filter((x) => x.name === first)) await shoot(p, path.join(shotDir, `${p.theme}.jpg`));
    for (const p of pages.filter((x) => x.theme === own.get(x.name))) await shoot(p, path.join(shotDir, `example-${p.name}.jpg`));
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
}
