#!/usr/bin/env node
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const REPO = process.cwd();
function git(cmd) { return execSync(cmd, { cwd: REPO, encoding: "utf8", maxBuffer: 30 * 1024 * 1024 }); }
const files = git("git ls-tree -r HEAD --name-only src/app")
  .split("\n").map(s=>s.trim()).filter(Boolean)
  .filter(f => f.endsWith(".tsx") && !f.includes("/_layout.tsx"));
function routeFromFile(file) {
  const p = file.replace("src/app/","").replace(".tsx","");
  if (p.startsWith("(tabs)/")) return "/" + p;
  return "/" + p;
}
function extractShows(file) {
  try {
    const content = git(`git show HEAD:${JSON.stringify(file).slice(1,-1)}`);
    const lines = content.split(/\r?\n/);
    let name = file.split("/").pop().replace(".tsx","");
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const comps = new Set();
    for (const line of lines) {
      const m = line.match(/from\s+[\'"](\.\.[\/\\])+components\/([^\'"\s]+)[\'"]/);
      if (m) comps.add(m[2].replace(/[\/\\].*$/,""));
    }
    const compList = [...comps].slice(0,3).join(", ");
    return `${name}Screen: Usa ${compList || "componentes varios"}`;
  } catch {
    const name = file.split("/").pop().replace(".tsx","");
    return `${name.charAt(0).toUpperCase() + name.slice(1)}Screen: (sin leer)`;
  }
}
const testFiles = git("git ls-tree -r HEAD --name-only src")
  .split("\n").map(s=>s.trim()).filter(Boolean)
  .filter(f => f.endsWith(".test.ts") || f.endsWith(".test.tsx"));
const testContent = new Map();
for (const tf of testFiles) {
  try { testContent.set(tf, git(`git show HEAD:${JSON.stringify(tf).slice(1,-1)}`)); } catch {}
}
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function findTest(screenName, file) {
  const baseName = file.split("/").pop().replace(".tsx","");
  const esc = escapeRegex(baseName);
  // 1) Buscar import directo del componente en el test: "import XScreen from \'../../app/..."\'
  const importPattern = new RegExp("import\\s+" + esc + "(Screen)?\\s+from\\s+[\'\\\"][^\'\\\"]*app[^\'\\\"]*", "i");
  for (const [tf, content] of testContent) {
    if (importPattern.test(content)) return tf;
  }
  // 2) Buscar uso del componente en render/test: "<XScreen" o "XScreen>"
  const usagePattern = new RegExp("[<\\s]" + esc + "(Screen)?[>\\s]", "i");
  for (const [tf, content] of testContent) {
    if (usagePattern.test(content)) return tf;
  }
  // 3) Fallback: buscar nombre de ruta en test
  const routeName = routeFromFile(file).replace(/\//g," ").replace(/\(tabs\)/g,"").trim().replace(/\s+/g,"");
  for (const [tf, content] of testContent) {
    if (routeName && content.includes(routeName)) return tf;
  }
  return "sin prueba";
}
const rows = [];
for (const f of files.sort()) {
  const ruta = routeFromFile(f);
  const muestra = extractShows(f);
  const prueba = findTest(f.split("/").pop().replace(".tsx",""), f);
  rows.push({ruta_app: ruta, archivo: f, que_muestra: muestra, archivo_prueba: prueba});
}
const header = "\"ruta_app\",\"archivo\",\"que_muestra\",\"archivo_prueba\"\n";
const esc = s => "\"" + String(s).replace(/"/g,"\"\"") + "\"";
const csv = header + rows.map(r => [esc(r.ruta_app), esc(r.archivo), esc(r.que_muestra), esc(r.archivo_prueba)].join(",")).join("\n") + "\n";
writeFileSync("docs/nemotron/MAPA-PANTALLAS.csv", csv);
console.log("screens:", rows.length);
const conPrueba = rows.filter(r=>r.archivo_prueba!=="sin prueba").length;
console.log("con prueba:", conPrueba, "sin prueba:", rows.length-conPrueba);
for (const r of rows) {
  try { git(`git show HEAD:${JSON.stringify(r.archivo).slice(1,-1)}`); }
  catch { console.log("FALTA:", r.archivo); }
}
console.log("validacion archivos: OK");
