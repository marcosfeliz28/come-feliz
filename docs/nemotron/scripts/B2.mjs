#!/usr/bin/env node
// B2: Objetivos táctiles < 44dp en componentes PULSABLES con style INLINE
// Busca Pressable, TouchableOpacity, etc. con style={{ width/height/minWidth/minHeight: <44 }}

import fs from 'fs';
import path from 'path';

const SRC_DIR = 'src';
const OUTPUT_CSV = 'docs/nemotron/B2-TACTIL.csv';

const TAPPABLE_COMPONENTS = [
  'Pressable',
  'TouchableOpacity', 
  'TouchableWithoutFeedback',
  'TouchableNativeFeedback',
  'Button',
  'Switch',
];

function getAllFiles(dir, exts = ['.ts', '.tsx']) {
  const files = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules') walk(full);
      } else if (exts.some(e => entry.name.endsWith(e))) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function extractInlineStyles(props) {
  // Extract style={{...}} from props string
  const styles = [];
  let depth = 0;
  let start = -1;
  
  for (let i = 0; i < props.length; i++) {
    const c = props[i];
    if (c === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        styles.push(props.substring(start, i + 1));
        start = -1;
      }
    }
  }
  return styles;
}

function main() {
  const files = getAllFiles(SRC_DIR);
  console.log(`Analizando ${files.length} archivos en ${SRC_DIR}/`);
  
  const results = [];
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    const relFile = path.relative(process.cwd(), file).replace(/\\/g, '/');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      // Buscar componentes pulsables
      for (const comp of TAPPABLE_COMPONENTS) {
        const compRegex = new RegExp(`<${comp}\\b([^>]*)/?>`, 'g');
        let match;
        while ((match = compRegex.exec(line)) !== null) {
          const allProps = match[1];
          
          // Find style= prop
          const styleMatch = allProps.match(/style\s*=\s*(\{[\s\S]*?\})/);
          if (styleMatch) {
            const styleObj = styleMatch[1];
            
            // Check for width/height/minWidth/minHeight < 44
            const dimRegex = /(width|height|minWidth|minHeight)\s*:\s*(\d+(?:\.\d+)?)/g;
            let dimMatch;
            while ((dimMatch = dimRegex.exec(styleObj)) !== null) {
              const prop = dimMatch[1];
              const value = parseFloat(dimMatch[2]);
              if (value < 44) {
                results.push({
                  archivo: relFile,
                  linea: lineNum,
                  componente: comp,
                  propiedad: prop,
                  valor: value,
                  contexto: line.trim()
                });
              }
            }
          }
          
          // Also check for style={[styles.a, styles.b]} - array of styles
          const styleArrayMatch = allProps.match(/style\s*=\s*(\[[\s\S]*?\])/);
          if (styleArrayMatch) {
            results.push({
              archivo: relFile,
              linea: lineNum,
              componente: comp,
              propiedad: 'style array',
              valor: styleArrayMatch[1].substring(0, 50),
              contexto: line.trim()
            });
          }
        }
      }
    }
  }
  
  console.log(`Total hallazgos: ${results.length}`);
  
  // Deduplicar
  const unique = [];
  const seen = new Set();
  for (const r of results) {
    const key = `${r.archivo}:${r.linea}:${r.componente}:${r.propiedad}:${r.valor}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(r);
    }
  }
  
  console.log(`Únicos: ${unique.length}`);
  
  // Escribir CSV
  const csvLines = ['"archivo","linea","componente","propiedad","valor","contexto"'];
  for (const r of unique) {
    csvLines.push(`"${r.archivo}",${r.linea},"${r.componente}","${r.propiedad}",${r.valor},"${r.contexto.replace(/"/g, '""')}"`);
  }
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV escrito en ${OUTPUT_CSV}`);
}

main();