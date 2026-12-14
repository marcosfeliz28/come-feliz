#!/usr/bin/env node
/**
 * A3 - Verificación personalizada para CSV de exports sin uso
 * Usa git show para verificar archivos en el árbol (no en disco)
 */

import { execSync } from 'node:child_process';

const REPO_ROOT = 'C:\\Users\\marco\\cf-claude';
const BRANCH = 'HEAD';

function gitShow(path) {
  try {
    return execSync(`git show ${BRANCH}:${path}`, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  } catch {
    return null;
  }
}

function gitLsTree(path) {
  try {
    const output = execSync(`git ls-tree -r ${BRANCH} --name-only ${path}`, { cwd: REPO_ROOT, encoding: 'utf8' });
    return output.trim().length > 0;
  } catch {
    return false;
  }
}

function parseCsv(text) {
  const rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}

import fs from 'node:fs';
const file = 'C:\\Users\\marco\\cf-claude\\docs\\nemotron\\A3-EXPORTS-SIN-USO.csv';
const content = fs.readFileSync(file, 'utf8');
const rows = parseCsv(content);

if (rows.length === 0) {
  console.log("CSV vacío");
  process.exit(1);
}

const head = rows[0];
const iR = head.indexOf('archivo');
const iL = head.indexOf('linea');
const iT = head.indexOf('nombre');

if (iR < 0 || iL < 0 || iT < 0) {
  console.error(`Columnas no encontradas. Disponibles: ${head.join(" | ")}`);
  process.exit(2);
}

let ok = 0, mal = 0;
const malas = [];

for (let n = 1; n < rows.length; n++) {
  const r = rows[n];
  if (r.length !== head.length) {
    mal++; malas.push(`fila ${n + 1}: ${r.length} columnas, se esperaban ${head.length}`); continue;
  }
  const p = r[iR].replace(/:\d+$/, "");
  
  // Verificar que la ruta existe en el árbol git
  if (!gitLsTree(p)) {
    mal++; malas.push(`fila ${n + 1}: no existe ${p} en el árbol git`); continue;
  }
  
  const ln = Number(r[iL]);
  if (!Number.isInteger(ln) || ln < 1) {
    mal++; malas.push(`fila ${n + 1}: línea ${r[iL]} no válida`); continue;
  }
  
  // Leer archivo del árbol git
  const fileContent = gitShow(p);
  if (!fileContent) {
    mal++; malas.push(`fila ${n + 1}: no se pudo leer ${p}`); continue;
  }
  
  const lines = fileContent.split('\n');
  if (ln < 1 || ln > lines.length) {
    mal++; malas.push(`fila ${n + 1}: línea ${ln} fuera de rango (${p} tiene ${lines.length} líneas)`); continue;
  }
  
  const texto = r[iT];
  if (texto) {
    const win = lines.slice(Math.max(0, ln - 3), ln + 2).join('\n').toLowerCase();
    if (!win.includes(texto.toLowerCase())) {
      mal++; malas.push(`fila ${n + 1}: «${texto.slice(0, 40)}» no aparece cerca de ${p}:${ln}`); continue;
    }
  }
  
  ok++;
}

console.log(`filas ${rows.length - 1}: OK ${ok}  MALAS ${mal}`);
for (const m of malas.slice(0, 30)) console.log("  " + m);
process.exit(mal ? 1 : 0);