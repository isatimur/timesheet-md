// Ledger: the bookkeeper's page. Pale green-blue paper, ruled lines, a red
// double rule down the margin, old-style serif capitals and tabular figures.

const INK = '#1f2a2a';
const RED = '#b23a3a';
const RULE = '#b9cdc6';
const PAPER = '#eef4f0';

export default {
  id: 'ledger',
  label: 'Bookkeeper ledger',
  mood: 'Ruled ledger paper, a red margin double rule and a Baskerville headline.',
  fonts: ['Libre+Baskerville:ital,wght@0,400;0,700;1,400', 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400'],
  css: `
.theme-ledger{background-color:${PAPER};color:${INK};font-family:"Source Serif 4","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;padding:calc(var(--k)*13mm) calc(var(--k)*14mm) calc(var(--k)*10mm) calc(var(--k)*24mm);
  background-image:linear-gradient(to right,transparent calc(var(--k)*18mm),${RED} calc(var(--k)*18mm),${RED} calc(var(--k)*18.3mm),transparent calc(var(--k)*18.3mm),transparent calc(var(--k)*19.4mm),${RED} calc(var(--k)*19.4mm),${RED} calc(var(--k)*19.7mm),transparent calc(var(--k)*19.7mm))}
.theme-ledger .card-title{font-family:"Libre Baskerville",Baskerville,Georgia,serif;font-weight:700;font-size:2.35em;line-height:1.1;text-align:center;font-variant:small-caps;letter-spacing:.04em;padding:.1em 0 .4em;border-bottom:.2mm solid ${INK};box-shadow:0 .9mm 0 -.55mm ${PAPER},0 1.1mm 0 -.4mm ${INK}}
.theme-ledger .meta{margin:1.4em 0 1.3em}
.theme-ledger .meta dt{font-variant:small-caps;text-transform:none;font-size:.95em;letter-spacing:.08em;color:${RED};font-weight:600}
.theme-ledger .meta dd{font-weight:600;font-size:1.1em;border-bottom:.2mm solid ${RULE};padding-bottom:.1em}
.theme-ledger .meta .fill dd{border-bottom:.2mm solid ${INK}}
.theme-ledger .ts{border-top:.4mm solid ${INK};border-bottom:.4mm solid ${INK}}
.theme-ledger .ts th{font-family:"Libre Baskerville",Georgia,serif;font-weight:700;font-size:.78em;font-variant:small-caps;text-transform:none;letter-spacing:.06em;padding:.55em .45em;border-bottom:.3mm solid ${INK};background:#e2ece7}
.theme-ledger .ts td{padding:.5em .45em;border-bottom:.2mm solid ${RULE};border-inline-start:.2mm solid ${RULE}}
.theme-ledger .ts td:first-child{border-inline-start:none}
.theme-ledger .ts td.c-day b{font-weight:600}
.theme-ledger .ts .off td{color:#7b8a85}
.theme-ledger .ts .blank td{height:2.8em}
.theme-ledger .ts .daytotal td{font-style:italic;font-weight:600;background:#e7efeb}
.theme-ledger .ts .grand td{font-family:"Libre Baskerville",Georgia,serif;font-weight:700;font-variant:small-caps;border-top:.3mm solid ${INK};border-bottom:.9mm double ${INK};padding:.6em .45em;background:#e2ece7}
.theme-ledger .sums h2{font-family:"Libre Baskerville",Georgia,serif;font-variant:small-caps;text-transform:none;font-size:.95em;font-weight:700;letter-spacing:.06em;color:${RED};border-bottom:.2mm solid ${INK};padding-bottom:.3em}
.theme-ledger .sums table td{border-bottom:.2mm solid ${RULE}}
.theme-ledger .tot .due{font-family:"Libre Baskerville",Georgia,serif;font-weight:700;border-top:.3mm solid ${INK};border-bottom:.9mm double ${INK};padding:.5em 0;margin-top:.5em}
.theme-ledger .dec{font-style:italic;opacity:.65;font-weight:400}
.theme-ledger .rules{font-style:italic;color:#4d5d58}
.theme-ledger .sig .line{border-bottom-color:${INK}}
.theme-ledger .sig .cap{font-variant:small-caps;text-transform:none;font-size:.9em;letter-spacing:.06em}
`,
};
