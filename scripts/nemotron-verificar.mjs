#!/usr/bin/env node
// Verifica un CSV de informe contra el repositorio (solo lectura).
// Uso: node scripts/nemotron-verificar.mjs <archivo.csv> [--col-ruta=archivo] [--col-linea=linea] [--col-texto=texto]
// Por cada fila comprueba: que la ruta exista; que la línea exista; y, si hay columna de texto,
// que ese texto aparezca (sin importar mayúsculas) en esa línea o a ±2 líneas.
// Sale con código 1 si hay una sola fila mala: la tarea NO se entrega hasta que sea 0.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split("=")[1];
if (!file) { console.error("Falta el CSV"); process.exit(2); }
const cRuta = opt("col-ruta", "archivo"), cLinea = opt("col-linea", "linea"), cTexto = opt("col-texto", "");

function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}
const rows = parseCsv(fs.readFileSync(file, "utf8"));
const head = rows[0]; const w = head.length;
const iR = head.indexOf(cRuta), iL = head.indexOf(cLinea), iT = cTexto ? head.indexOf(cTexto) : -1;
if (iR < 0) { console.error(`No hay columna «${cRuta}». Columnas: ${head.join(" | ")}`); process.exit(2); }
let ok = 0, mal = 0; const malas = [];
for (let n = 1; n < rows.length; n++) {
  const r = rows[n];
  if (r.length !== w) { mal++; malas.push(`fila ${n + 1}: ${r.length} columnas, se esperaban ${w}`); continue; }
  const p = r[iR].replace(/:\d+$/, "");
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { mal++; malas.push(`fila ${n + 1}: no existe ${p}`); continue; }
  if (iL >= 0 && r[iL] !== "") {
    const lines = fs.readFileSync(p, "utf8").split("\n"); const ln = Number(r[iL]);
    if (!Number.isInteger(ln) || ln < 1 || ln > lines.length) { mal++; malas.push(`fila ${n + 1}: línea ${r[iL]} fuera de ${p} (${lines.length})`); continue; }
    if (iT >= 0 && r[iT]) {
      const win = lines.slice(Math.max(0, ln - 3), ln + 2).join("\n").toLowerCase();
      if (!win.includes(r[iT].toLowerCase())) { mal++; malas.push(`fila ${n + 1}: «${r[iT].slice(0, 40)}» no aparece cerca de ${p}:${ln}`); continue; }
    }
  }
  ok++;
}
console.log(`filas ${rows.length - 1}: OK ${ok}  MALAS ${mal}`);
for (const m of malas.slice(0, 30)) console.log("  " + m);
process.exit(mal ? 1 : 0);
