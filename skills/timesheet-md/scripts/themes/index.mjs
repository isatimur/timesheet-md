// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import office from './office.mjs';
import payroll from './payroll.mjs';
import studio from './studio.mjs';
import shift from './shift.mjs';
import ledger from './ledger.mjs';

export const THEMES = Object.fromEntries([office, payroll, studio, shift, ledger].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'office';
