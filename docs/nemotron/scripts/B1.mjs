#!/usr/bin/env node
// B1: Pressable/TouchableOpacity/Switch/TextInput sin accessibilityLabel ni texto visible equivalente

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos .tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const results = [];

for (const file of allSrcFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      // Buscar componentes interactivos sin accessibilityLabel
      // Pressable, TouchableOpacity, Switch, TextInput
      const interactivePattern = /<(Pressable|TouchableOpacity|Switch|TextInput)\b/;
      const match = line.match(interactivePattern);
      
      if (match) {
        const component = match[1];
        
        // Verificar si tiene accessibilityLabel o accessibilityHint en la misma línea o siguientes
        let hasAccessibilityLabel = false;
        let hasVisibleText = false;
        
        // Buscar en las siguientes 10 líneas
        const blockLines = lines.slice(i, Math.min(i + 15, lines.length)).join('\n');
        
        // accessibilityLabel
        if (blockLines.includes('accessibilityLabel') || blockLines.includes('accessibilityHint')) {
          hasAccessibilityLabel = true;
        }
        
        // Para TextInput, el placeholder o value visible cuenta
        if (component === 'TextInput') {
          if (blockLines.includes('placeholder') || blockLines.includes('value=')) {
            hasVisibleText = true;
          }
        }
        
        // Para Pressable/TouchableOpacity, buscar texto hijo o title
        if (component === 'Pressable' || component === 'TouchableOpacity') {
          // Buscar texto entre tags
          if (blockLines.match(/>[\s\S]*?[^<>\s]{2,}[\s\S]*?</)) {
            hasVisibleText = true;
          }
          // O buscar children prop con texto
          if (blockLines.includes('children=')) {
            hasVisibleText = true;
          }
        }
        
        // Para Switch, el texto suele estar en label asociado
        if (component === 'Switch') {
          if (blockLines.includes('accessibilityLabel') || blockLines.includes('accessibilityHint')) {
            hasAccessibilityLabel = true;
          }
        }
        
        if (!hasAccessibilityLabel && !hasVisibleText) {
          results.push({
            archivo: file,
            linea: lineNum,
            componente: component,
            codigo: line.trim().substring(0, 200)
          });
        }
      }
    }
  } catch {}
}

// Escribir CSV
const csv = ['"archivo","linea","componente","codigo"', ...results.map(r => 
  `"${r.archivo}",${r.linea},"${r.componente}","${r.codigo.replace(/"/g, '""')}""`
)].join('\n');
fs.writeFileSync('docs/nemotron/B1-SIN-ETIQUETA.csv', csv);
console.log(`B1: ${results.length} componentes sin accessibilityLabel/texto visible`);