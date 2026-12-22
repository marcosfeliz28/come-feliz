#!/usr/bin/env node
// Encargo 7: lee BLOQUE-A..J.md, comprueba que el total de cada cabecera coincide con sus secciones y que hay 100 tareas,
// y escribe la tabla del índice entre las marcas de docs/nemotron/e7/INDICE.md. Sale con 1 si algo no cuadra.
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = 'docs/nemotron/e7';
const ESPERADO = { A: 15, B: 15, C: 10, D: 10, E: 10, F: 8, G: 8, H: 8, I: 8, J: 8 };
const ESTADOS = ['HECHA', 'PARCIAL', 'NO VERIFICADO'];
const filas = [];
const totales = { HECHA: 0, PARCIAL: 0, 'NO VERIFICADO': 0 };
let error = false;

for (const [b, n] of Object.entries(ESPERADO)) {
  const t = readFileSync(`${DIR}/BLOQUE-${b}.md`, 'utf8');
  const tareas = [...t.matchAll(/^### ([A-J]\d{2}) · (.+?) — \*\*(HECHA|PARCIAL|NO VERIFICADO)[^*]*\*\*/gm)];
  const cuenta = { HECHA: 0, PARCIAL: 0, 'NO VERIFICADO': 0 };
  for (const [, id, titulo, estado] of tareas) {
    cuenta[estado]++;
    totales[estado]++;
    filas.push(`| ${id} | ${titulo} | ${estado} | BLOQUE-${b}.md |`);
  }
  const cab = t.match(/HECHA (\d+) · PARCIAL (\d+) · NO VERIFICADO (\d+)/);
  const ok = tareas.length === n && cab && ESTADOS.every((e, i) => Number(cab[i + 1]) === cuenta[e]);
  console.log(`${b}: ${tareas.length}/${n} · H ${cuenta.HECHA} · P ${cuenta.PARCIAL} · NV ${cuenta['NO VERIFICADO']} · cabecera ${ok ? 'OK' : 'NO CUADRA'}`);
  if (!ok) error = true;
}
const total = filas.length;
console.log(`TOTAL ${total} · HECHA ${totales.HECHA} · PARCIAL ${totales.PARCIAL} · NO VERIFICADO ${totales['NO VERIFICADO']}`);
if (total !== 100) error = true;

const idx = `${DIR}/INDICE.md`;
const doc = readFileSync(idx, 'utf8');
const tabla = [
  `**Total: ${total} tareas · HECHA ${totales.HECHA} · PARCIAL ${totales.PARCIAL} · NO VERIFICADO ${totales['NO VERIFICADO']}**`,
  '',
  '| Tarea | Qué | Estado | Archivo |',
  '|---|---|---|---|',
  ...filas,
].join('\n');
writeFileSync(idx, doc.replace(/<!-- tabla -->[\s\S]*<!-- \/tabla -->/, `<!-- tabla -->\n${tabla}\n<!-- /tabla -->`));
process.exit(error ? 1 : 0);
