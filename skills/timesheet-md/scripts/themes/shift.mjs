// Shift: the site office. Condensed industrial type, a hazard-stripe band,
// a black header row with safety yellow, and a block for the total.

const BLACK = '#101010';
const YELLOW = '#ffd200';

export default {
  id: 'shift',
  label: 'Shift hazard',
  mood: 'Condensed industrial caps, a hazard-stripe band, black and safety yellow.',
  fonts: ['Barlow+Condensed:wght@400;500;600;700;800', 'Barlow:wght@400;500;600'],
  css: `
.theme-shift{background:#fff;color:${BLACK};font-family:"Barlow","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;padding:calc(var(--k)*20mm) calc(var(--k)*13mm) calc(var(--k)*11mm);font-size:calc(var(--k)*var(--scale,1)*9.4pt)}
.theme-shift::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(var(--k)*8mm);background:repeating-linear-gradient(-45deg,${BLACK} 0,${BLACK} calc(var(--k)*3.2mm),${YELLOW} calc(var(--k)*3.2mm),${YELLOW} calc(var(--k)*6.4mm))}
.theme-shift .card-title{font-family:"Barlow Condensed","Arial Narrow",Arial,sans-serif;font-weight:800;font-size:3.7em;line-height:.9;text-transform:uppercase;letter-spacing:.005em}
.theme-shift .meta{margin:1em 0 1.2em;background:${BLACK};color:#fff;padding:.8em 1em}
.theme-shift .meta dt{color:${YELLOW};font-family:"Barlow Condensed",Arial,sans-serif;font-weight:600;font-size:.9em;letter-spacing:.14em}
.theme-shift .meta dd{font-weight:600;font-size:1.1em}
.theme-shift .meta .fill dd{border-bottom-color:#fff}
.theme-shift .ts th{background:${YELLOW};color:${BLACK};font-family:"Barlow Condensed",Arial,sans-serif;font-weight:700;text-transform:uppercase;font-size:.95em;letter-spacing:.1em;padding:.45em .55em;border-bottom:.8mm solid ${BLACK}}
.theme-shift .ts td{padding:.5em .55em;border-bottom:.25mm solid ${BLACK}}
.theme-shift .ts td.c-day{font-family:"Barlow Condensed",Arial,sans-serif;font-size:1.1em;text-transform:uppercase;letter-spacing:.04em;font-weight:500}
.theme-shift .ts td.c-day b{font-weight:800}
.theme-shift .ts .off td{background:#f2f2ee;color:#6c6c68}
.theme-shift .ts .blank td{height:2.8em}
.theme-shift .ts .daytotal td{font-weight:700;background:#fff8cc}
.theme-shift .ts .grand td{background:${BLACK};color:${YELLOW};font-family:"Barlow Condensed",Arial,sans-serif;font-weight:800;text-transform:uppercase;font-size:1.25em;padding:.5em .55em;letter-spacing:.04em}
.theme-shift .sums h2{font-family:"Barlow Condensed",Arial,sans-serif;font-weight:800;font-size:1.1em;letter-spacing:.14em;background:${YELLOW};padding:.25em .5em;margin-bottom:.4em}
.theme-shift .sums table td{border-bottom:.2mm solid ${BLACK}}
.theme-shift .tot .due{background:${BLACK};color:${YELLOW};font-family:"Barlow Condensed",Arial,sans-serif;font-weight:800;font-size:1.45em;padding:.3em .5em;margin-top:.5em;text-transform:uppercase}
.theme-shift .dec{opacity:.6;font-weight:400}
.theme-shift .rules{font-weight:500;border-top:.5mm solid ${BLACK};padding-top:.6em}
.theme-shift .sig .line{border-bottom-width:.5mm}
.theme-shift .sig .cap{font-family:"Barlow Condensed",Arial,sans-serif;font-weight:700;letter-spacing:.14em;font-size:.9em}
`,
};
