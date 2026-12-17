#!/usr/bin/env node
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const REPO = process.cwd();
function git(cmd) { return execSync(cmd, { cwd: REPO, encoding: "utf8", maxBuffer: 50*1024*1024 }); }

function loadLocale(file) {
  try {
    const content = git(`git show HEAD:${file}`);
    // Parse TypeScript: export const en: Translation = { ... }
    // Find the object literal
    const match = content.match(/export\s+const\s+\w+\s*:\s*\w+\s*=\s*(\{[\s\S]*\})\s*;?\s*$/m);
    if (match) {
      return eval("(" + match[1] + ")");
    }
    // Alternative: export const en = { ... }
    const match2 = content.match(/export\s+const\s+\w+\s*=\s*(\{[\s\S]*\})\s*;?\s*$/m);
    if (match2) {
      return eval("(" + match2[1] + ")");
    }
    return null;
  } catch (e) {
    return null;
  }
}

function flatten(obj, prefix = "") {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "object" && v !== null && !Array.isArray(v)) {
      Object.assign(out, flatten(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

const esFile = "src/i18n/es.ts";
const enFile = "src/i18n/en.ts";

const es = loadLocale(esFile);
const en = loadLocale(enFile);

if (!es || !en) {
  console.error("NO VERIFICADO: no se pudieron cargar ambos archivos de locales");
  process.exit(1);
}

const esFlat = flatten(es);
const enFlat = flatten(en);

const esKeys = new Set(Object.keys(esFlat));
const enKeys = new Set(Object.keys(enFlat));

const faltanEnEs = [...enKeys].filter(k => !esKeys.has(k));
const faltanEnEn = [...esKeys].filter(k => !enKeys.has(k));
const comunes = [...esKeys].filter(k => enKeys.has(k));

const identicos = comunes.filter(k => esFlat[k] === enFlat[k]);

const csv = "tipo,clave,valor_es,valor_en\n" +
  [
    ...faltanEnEs.map(k => `falta_en_es,"${k}","",${JSON.stringify(enFlat[k])}`),
    ...faltanEnEn.map(k => `falta_en_en,"${k}",${JSON.stringify(esFlat[k])},""`),
    ...identicos.map(k => `idéntico,"${k}",${JSON.stringify(esFlat[k])},${JSON.stringify(enFlat[k])}`),
  ].join("\n") + "\n";

writeFileSync("docs/nemotron/T4-PARIDAD-IDIOMAS.csv", csv);

console.log("Claves ES:", esKeys.size);
console.log("Claves EN:", enKeys.size);
console.log("Faltan en ES:", faltanEnEs.length);
console.log("Faltan en EN:", faltanEnEn.length);
console.log("Idénticos (posibles sin traducir):", identicos.length);
if (identicos.length > 0) {
  console.log("Ejemplos idénticos:");
  identicos.slice(0,10).forEach(k => console.log(`  ${k}: "${esFlat[k]}"`));
}