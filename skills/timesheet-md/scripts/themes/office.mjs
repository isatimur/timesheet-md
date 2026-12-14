// Office: the classic weekly timesheet. Heavy grotesque caps, a boxed grid,
// grey header cells and one green rule. Plain, legible, trusted by payroll.

const INK = '#16181a';
const GREY = '#dcdcd8';
const GREEN = '#1f7a35';

export default {
  id: 'office',
  label: 'Office grid',
  mood: 'The classic boxed timesheet: heavy grotesque caps, grey header cells, one green rule.',
  fonts: ['Archivo:wdth,wght@62..125,100..900'],
  css: `
.theme-office{background:#fff;color:${INK};font-family:"Archivo","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;padding:calc(var(--k)*14mm) calc(var(--k)*14mm) calc(var(--k)*11mm)}
.theme-office .card-title{font-size:2.9em;font-weight:850;font-stretch:96%;line-height:1;text-transform:uppercase;letter-spacing:-.005em;padding-bottom:.28em;border-bottom:.6mm solid ${INK}}
.theme-office .meta{margin:1.1em 0 1.3em}
.theme-office .meta dt{font-weight:600;color:${GREEN};letter-spacing:.1em}
.theme-office .meta dd{font-weight:600;font-size:1.1em;border-bottom:.25mm solid ${INK};padding-bottom:.15em}
.theme-office .meta .fill dd{border-bottom-width:.3mm}
.theme-office .ts{border:.4mm solid ${INK}}
.theme-office .ts th{background:${GREY};font-weight:750;text-transform:uppercase;font-size:.82em;letter-spacing:.06em;padding:.5em .55em;border:.25mm solid ${INK}}
.theme-office .ts td{padding:.5em .55em;border:.25mm solid #6b6e70;font-size:1em}
.theme-office .ts td.c-day{text-transform:uppercase;font-size:.9em;letter-spacing:.03em;font-weight:500}
.theme-office .ts td.c-day b{font-weight:800}
.theme-office .ts .off td{background:#f1f1ee}
.theme-office .ts .blank td{height:2.7em}
.theme-office .ts .daytotal td{background:#efefec;font-weight:700;font-size:.92em}
.theme-office .ts .grand td{background:${GREY};font-weight:800;text-transform:uppercase;border-top:.4mm solid ${INK};font-size:1.05em}
.theme-office .sums h2{font-weight:800;color:${INK};border-bottom:.4mm solid ${GREEN};padding-bottom:.3em}
.theme-office .sums table td{border-bottom:.2mm solid #c9c9c5}
.theme-office .tot .sub{border-top:.25mm solid ${INK};font-weight:700}
.theme-office .tot .due{border-top:.5mm solid ${INK};font-size:1.25em;color:${GREEN};font-weight:850}
.theme-office .dec{font-weight:400;opacity:.65}
.theme-office .rules{font-style:normal;border-left:.8mm solid ${GREEN};padding-left:.9em}
.theme-office .card-foot{padding-top:1.2em}
.theme-office .sig .cap{font-weight:700;color:${INK}}
`,
};
