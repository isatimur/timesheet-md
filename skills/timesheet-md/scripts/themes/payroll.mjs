// Payroll: green-bar computer paper. Monospace type, banded rows,
// pin-feed holes down both edges, as if it came off a line printer.

const INK = '#1c2a1f';
const BAND = '#dcefd9';
const GREEN = '#2f7d4a';
const PAPER = '#fbfdf8';

export default {
  id: 'payroll',
  label: 'Green-bar payroll',
  mood: 'Line-printer green bars, pin-feed holes and monospace figures.',
  fonts: ['IBM+Plex+Mono:ital,wght@0,400;0,500;0,700;1,400'],
  css: `
.theme-payroll{background-color:${PAPER};color:${INK};font-family:"IBM Plex Mono","Courier New","Noto Sans Arabic","Noto Sans JP",ui-monospace,monospace;padding:calc(var(--k)*12mm) calc(var(--k)*20mm) calc(var(--k)*10mm);font-size:calc(var(--k)*var(--scale,1)*8.4pt);
  background-image:radial-gradient(circle at 50% 50%,#d6dcd2 0,#d6dcd2 calc(var(--k)*1.9mm),transparent calc(var(--k)*2mm)),radial-gradient(circle at 50% 50%,#d6dcd2 0,#d6dcd2 calc(var(--k)*1.9mm),transparent calc(var(--k)*2mm)),linear-gradient(to right,transparent calc(var(--k)*13mm),#e4e9e0 calc(var(--k)*13mm),#e4e9e0 calc(var(--k)*13.25mm),transparent calc(var(--k)*13.25mm)),linear-gradient(to left,transparent calc(var(--k)*13mm),#e4e9e0 calc(var(--k)*13mm),#e4e9e0 calc(var(--k)*13.25mm),transparent calc(var(--k)*13.25mm));
  background-size:calc(var(--k)*8mm) calc(var(--k)*12.7mm),calc(var(--k)*8mm) calc(var(--k)*12.7mm),100% 100%,100% 100%;
  background-position:left 0 top calc(var(--k)*4mm),right 0 top calc(var(--k)*4mm),0 0,0 0;background-repeat:repeat-y,repeat-y,no-repeat,no-repeat}
.theme-payroll .card-title{font-size:1.9em;font-weight:700;text-transform:uppercase;letter-spacing:.04em;line-height:1.1;padding:.35em 0 .45em;border-top:.5mm solid ${INK};border-bottom:.5mm solid ${INK}}
.theme-payroll .card-title::before{content:"*** ";color:${GREEN}}
.theme-payroll .card-title::after{content:" ***";color:${GREEN}}
.theme-payroll .meta{margin:1.1em 0 1.2em;padding:.8em 1em;border:.3mm dashed ${INK}}
.theme-payroll .meta dt{font-weight:500;color:${GREEN}}
.theme-payroll .meta dd{font-weight:700}
.theme-payroll .meta .fill dd{border-bottom:.3mm dotted ${INK}}
.theme-payroll .ts th{font-weight:700;text-transform:uppercase;font-size:.82em;letter-spacing:.04em;padding:.5em .5em;border-bottom:.5mm solid ${INK};border-top:.3mm solid ${INK}}
.theme-payroll .ts td{padding:.55em .5em}
.theme-payroll .ts tbody tr:nth-child(even) td{background:${BAND}}
.theme-payroll .ts .blank td{height:2.8em}
.theme-payroll .ts .off td{color:#68756a}
.theme-payroll .ts .daytotal td{font-weight:700;border-top:.2mm dotted ${INK}}
.theme-payroll .ts .grand td{font-weight:700;text-transform:uppercase;border-top:.5mm solid ${INK};border-bottom:.5mm double ${INK};padding:.6em .5em}
.theme-payroll .sums h2{font-weight:700;border-bottom:.3mm dashed ${INK};padding-bottom:.35em}
.theme-payroll .tot .due{border-top:.5mm solid ${INK};border-bottom:.5mm double ${INK};font-weight:700;padding:.5em 0}
.theme-payroll .tot .sub{border-top:.2mm dotted ${INK}}
.theme-payroll .dec{font-weight:400;color:#68756a}
.theme-payroll .rules{color:${GREEN}}
.theme-payroll .sig .line{border-bottom-style:dotted}
.theme-payroll .sig .cap{font-weight:500}
`,
};
