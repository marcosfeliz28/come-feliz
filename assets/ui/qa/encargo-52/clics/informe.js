// Genera la tabla del informe desde el .jsonl del script de clics. Uso: node informe.js run.jsonl > tabla.md
const fs = require('fs');
const rows = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const esc = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const NAMES = { navega: 'navega', 'cambia-aqui': 'cambia en la pantalla', 'sin-cambio': 'SIN CAMBIO', 'sale-de-app': 'SALE DE LA APP', callejon: 'CALLEJÓN', dialogo: 'diálogo', interruptor: 'interruptor', campo: 'campo de texto', deshabilitado: 'deshabilitado', manual: 'a mano', 'no-localizado': 'no localizado', nota: 'nota', error: 'ERROR' };
const count = {};
for (const r of rows) if (r.kind !== 'pantalla') count[r.kind] = (count[r.kind] || 0) + 1;
console.log('Totales por resultado: ' + Object.entries(count).map(([k, v]) => `${NAMES[k] || k} ${v}`).join(' · ') + '\n');
let cur = '';
for (const r of rows) {
  if (r.screen !== cur) {
    cur = r.screen;
    console.log(`\n### ${cur}\n`);
    console.log('| # | Elemento | Tipo | Resultado | Detalle |\n|---|---|---|---|---|');
  }
  if (r.kind === 'pantalla') { console.log(`| – | (pantalla) | – | – | ${esc(r.detail)} |`); continue; }
  console.log(`| ${r.page ?? ''} | ${esc(r.label).slice(0, 90)} | ${esc(r.cls)} | ${NAMES[r.kind] || r.kind} | ${esc(r.detail).slice(0, 220)}${r.shot ? ' (captura ' + r.shot + ')' : ''} |`);
}
