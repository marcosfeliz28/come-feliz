#!/usr/bin/env node
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const REPO = process.cwd();
function git(cmd) { return execSync(cmd, { cwd: REPO, encoding: "utf8", maxBuffer: 20*1024*1024 }); }

const PATTERNS = [
  { es: "garantiz", en: "guarantee" },
  { es: "curar", en: "cure" },
  { es: "tratamiento", en: "treatment" },
  { es: "médico", en: "medical" },
  { es: "nutricionista", en: "nutritionist" },
  { es: "diagnóstic", en: "diagnos" },
  { es: "resultados asegurados", en: "guaranteed results" },
];

const SEARCH_PATHS = [
  "src/i18n",
  "assets/web-comefeliz",
];

function searchInFile(file, content) {
  const lines = content.split("\n");
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const p of PATTERNS) {
      const reEs = new RegExp(p.es, "i");
      const reEn = new RegExp(p.en, "i");
      if (reEs.test(line) || reEn.test(line)) {
        hits.push({ file, line: i + 1, text: line.trim(), pattern: p });
      }
    }
  }
  return hits;
}

const allHits = [];
for (const basePath of SEARCH_PATHS) {
  try {
    const files = git(`git ls-tree -r HEAD --name-only ${basePath}`).split("\n").filter(Boolean);
    for (const file of files) {
      try {
        const content = git(`git show HEAD:${file}`);
        const hits = searchInFile(file, content);
        allHits.push(...hits);
      } catch {}
    }
  } catch {}
}

const csv = "archivo,linea,texto,patron_es,patron_en,tipo\n" +
  allHits.map(h => {
    const isNegation = /no\s+(somos|es|puede|debe|garantiz|curar|tratamiento|médico|nutricionista|diagnóstic)/i.test(h.text) ||
                       /not\s+(a|an)?\s*(doctor|medical|nutritionist|guarantee|cure|treatment|diagnos)/i.test(h.text);
    return `"${h.file}",${h.line},"${h.text.replace(/"/g,'""')}","${h.pattern.es}","${h.pattern.en}","${isNegation ? "negación" : "uso_real"}"`;
  }).join("\n") + "\n";

writeFileSync("docs/nemotron/T3-TEXTOS-PROHIBIDOS.csv", csv);
console.log("Total hallazgos:", allHits.length);
for (const h of allHits) {
  const isNeg = /no\s+(somos|es|puede|debe|garantiz|curar|tratamiento|médico|nutricionista|diagnóstic)/i.test(h.text) ||
                /not\s+(a|an)?\s*(doctor|medical|nutritionist|guarantee|cure|treatment|diagnos)/i.test(h.text);
  console.log(`${h.file}:${h.line} [${isNeg ? "NEGACIÓN" : "USO_REAL"}] ${h.text.slice(0,120)}`);
}