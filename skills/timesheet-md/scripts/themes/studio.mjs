// Studio: for freelancers. A warm serif headline, quiet rules and no boxes.
// Deep navy ink with one ochre accent. It reads like an invoice from a good studio.

const INK = '#1b2a49';
const OCHRE = '#c98a14';
const MUTE = '#5f6b85';
const RULE = '#cfd5e2';

export default {
  id: 'studio',
  label: 'Studio rules',
  mood: 'Warm serif headline, hairline rules, navy ink and a single ochre accent.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600', 'Figtree:wght@400;500;600;700'],
  css: `
.theme-studio{background:#fffefb;color:${INK};font-family:"Figtree","Avenir Next","Segoe UI",system-ui,"Noto Sans Arabic","Noto Sans JP",sans-serif;padding:calc(var(--k)*17mm) calc(var(--k)*17mm) calc(var(--k)*12mm);border-top:calc(var(--k)*5mm) solid ${INK}}
.theme-studio .card-title{font-family:"Fraunces","Iowan Old Style",Georgia,"Noto Serif JP",serif;font-weight:400;font-style:italic;font-size:3em;line-height:1;letter-spacing:-.015em;color:${INK}}
.theme-studio .card-title::after{content:"";display:block;width:3.2em;height:.5mm;background:${OCHRE};margin-top:.4em}
.theme-studio .meta{margin:1.4em 0 1.6em;gap:.7em 2em}
.theme-studio .meta dt{color:${MUTE};font-weight:600;letter-spacing:.12em}
.theme-studio .meta dd{font-family:"Fraunces",Georgia,serif;font-size:1.2em;font-weight:500}
.theme-studio .meta dd small{font-family:"Figtree",system-ui,sans-serif;color:${MUTE};opacity:1}
.theme-studio .meta .fill dd{border-bottom:.25mm solid ${RULE};opacity:1}
.theme-studio .ts th{color:${MUTE};font-weight:600;text-transform:uppercase;font-size:.76em;letter-spacing:.12em;padding:.6em .4em;border-bottom:.35mm solid ${INK}}
.theme-studio .ts td{padding:.62em .4em;border-bottom:.2mm solid ${RULE}}
.theme-studio .ts td.c-day{color:${MUTE}}
.theme-studio .ts td.c-day b{color:${INK};font-weight:600;margin-inline-end:.3em}
.theme-studio .ts .off td{color:#a3abbd}
.theme-studio .ts .blank td{height:2.8em}
.theme-studio .ts .daytotal td{font-style:italic;color:${MUTE};border-bottom-style:dashed}
.theme-studio .ts .grand td{font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:1.15em;padding:.7em .4em;border-top:.35mm solid ${INK};border-bottom:none}
.theme-studio .sums h2{font-family:"Fraunces",Georgia,serif;font-style:italic;font-weight:400;font-size:1.2em;text-transform:none;letter-spacing:0;color:${INK};margin-bottom:.4em}
.theme-studio .sums table td{border-bottom:.2mm solid ${RULE}}
.theme-studio .tot .due{border-top:.35mm solid ${INK};font-family:"Fraunces",Georgia,serif;font-size:1.3em;font-weight:600;color:${INK}}
.theme-studio .tot .due dd{color:${OCHRE}}
.theme-studio .dec{color:${MUTE}}
.theme-studio .rules{color:${MUTE};font-style:italic}
.theme-studio .sig .line{border-bottom-color:${INK}}
.theme-studio .sig .cap{color:${MUTE};font-weight:600}
`,
};
