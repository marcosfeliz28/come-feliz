#!/usr/bin/env node
// D2: Tablas de las migraciones que NO están en BACKUP_TABLES

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener archivos de migración
const migrationFiles = execSync('git ls-files "server/migrations/*.sql"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f);

const tableToFile = new Map();
const allTables = new Set();

for (const file of migrationFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  
  // Buscar CREATE TABLE statements con número de línea
  const createTableRegex = /CREATE TABLE\s+(?:IF NOT EXISTS\s+)?["'`]?(\w+)["'`]?/gi;
  let match;
  
  while ((match = createTableRegex.exec(content)) !== null) {
    const table = match[1].toLowerCase();
    // Calcular número de línea
    const beforeMatch = content.substring(0, match.index);
    const lineNumber = beforeMatch.split('\n').length;
    allTables.add(table);
    if (!tableToFile.has(table)) {
      tableToFile.set(table, { file, line: lineNumber });
    }
  }
}

// Buscar BACKUP_TABLES en el código (si existe)
let backupTables = new Set();
const backupFiles = execSync('git ls-files "server/src/**/*.ts"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f);

for (const file of backupFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  if (content.includes('BACKUP_TABLES')) {
    const match = content.match(/BACKUP_TABLES\s*=\s*\[([\s\S]*?)\]/);
    if (match) {
      const tablesStr = match[1];
      const tableMatches = tablesStr.match(/['"`](\w+)['"`]/g);
      if (tableMatches) {
        for (const tm of tableMatches) {
          backupTables.add(tm.replace(/['"`]/g, '').toLowerCase());
        }
      }
    }
  }
}

const allResults = [];

if (backupTables.size === 0) {
  allResults.push({
    archivo: 'server/src/lib/backup.ts',
    linea: 0,
    tabla: 'N/A',
    problema: 'archivo_no_existe',
    valor: '',
    detalle: 'BACKUP_TABLES no encontrado en el código (server/src/lib/backup.ts no existe)'
  });
  
  // Listar todas las tablas encontradas en migraciones con su archivo
  for (const table of Array.from(allTables).sort()) {
    const fileInfo = tableToFile.get(table);
    allResults.push({
      archivo: fileInfo ? fileInfo.file : 'server/migrations/*.sql',
      linea: fileInfo ? fileInfo.line : 0,
      tabla: table,
      problema: 'tabla_en_migracion',
      valor: '',
      detalle: `Tabla encontrada en migraciones (BACKUP_TABLES no existe)`
    });
  }
} else {
  // Comparar tablas
  for (const table of allTables) {
    if (!backupTables.has(table)) {
      allResults.push({
        archivo: tableToFile.get(table) || 'server/migrations/*.sql',
        linea: 0,
        tabla: table,
        problema: 'falta_en_backup',
        valor: '',
        detalle: `Tabla "${table}" no está en BACKUP_TABLES`
      });
    }
  }
}

// Escribir CSV
const csv = ['"archivo","linea","tabla","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.linea},"${r.tabla}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/D2-TABLAS-VS-RESPALDO.csv', csv);
console.log(`D2: ${allTables.size} tablas en migraciones`);
console.log(`BACKUP_TABLES: ${backupTables.size} tablas`);
console.log(`Tablas no en backup: ${allResults.length - (backupTables.size === 0 ? 1 : 0)}`);