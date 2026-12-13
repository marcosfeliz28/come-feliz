#!/usr/bin/env node
// B5: Palabras prohibidas en textos de producto

import { execSync } from 'child_process';
import fs from 'fs';

// Palabras prohibidas y sus variantes
const prohibitedWords = [
  { word: 'garantiz', label: 'garantiz*' },
  { word: 'cura', label: 'cura' },
  { word: 'curar', label: 'curar' },
  { word: 'milagro', label: 'milagro' },
  { word: 'médico', label: 'médico/medico' },
  { word: 'nutricionista', label: 'nutricionista' },
  { word: 'diagnóstic', label: 'diagnóstic*/diagnostic*' },
  { word: 'sin esfuerzo', label: 'sin esfuerzo' },
  { word: 'adelgaz', label: 'adelgaz*' },
];

// Directorios a buscar
const searchDirs = ['locales', 'docs/store', 'src'];

const allResults = [];

for (const dir of searchDirs) {
  try {
    const files = execSync(`git ls-files "${dir}/**/*.ts" "${dir}/**/*.tsx" "${dir}/**/*.md" "${dir}/**/*.txt"`, { encoding: 'utf-8' })
      .trim().split('\n')
      .filter(f => f && !f.includes('__tests__'));
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const lines = content.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const lineNum = i + 1;
          
          for (const { word, label } of prohibitedWords) {
            const regex = new RegExp(word, 'i');
            if (regex.test(line)) {
              allResults.push({
                archivo: file,
                linea: lineNum,
                palabra: label,
                texto: line.trim().substring(0, 200),
                contexto: line.trim().substring(0, 200).includes('promesa') || line.trim().substring(0, 200).includes('promise') ? 'promesa' : 'descargo_legal'
              });
            }
          }
        }
      } catch {}
    }
  } catch {}
}

// Deduplicar
const unique = [];
const seen = new Set();
for (const r of allResults) {
  const key = `${r.archivo}:${r.linea}:${r.palabra}`;
  if (!seen.has(key)) {
    seen.add(key);
    unique.push(r);
  }
}

// Escribir CSV
const csv = ['"archivo","linea","palabra","texto","contexto"', ...unique.map(r => 
  `"${r.archivo}",${r.linea},"${r.palabra}","${r.texto.replace(/"/g, '""')}","${r.contexto}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/B5-PALABRAS.csv', csv);
console.log(`B5: ${unique.length} ocurrencias de palabras prohibidas`);