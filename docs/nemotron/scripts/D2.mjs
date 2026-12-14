#!/usr/bin/env node
// D2: Tablas de migraciones server/ que NO están en BACKUP_TABLES de src/lib/validate.ts

import fs from 'fs';
import path from 'path';

const OUTPUT_CSV = 'docs/nemotron/D2-TABLAS-VS-RESPALDO.csv';

// Known BACKUP_TABLES from Object.keys(BACKUP_TABLE_SCHEMAS) in src/lib/validate.ts
// These are the 15 table names from the top-level keys of BACKUP_TABLE_SCHEMAS
const BACKUP_TABLES = [
  'kv',
  'entries',
  'custom_foods',
  'recipes',
  'recipe_items',
  'favorites',
  'water',
  'weights',
  'saved_meals',
  'saved_meal_items',
  'day_status',
  'measurements',
  'custom_portions',
  'fasts',
  'workout_sets',
];

function main() {
  console.log(`BACKUP_TABLES (${BACKUP_TABLES.length}):`, BACKUP_TABLES.join(', '));
  
  // 2. Leer migraciones del servidor
  const migrationsDir = 'server/migrations';
  if (!fs.existsSync(migrationsDir)) {
    console.error('No existe server/migrations');
    process.exit(1);
  }
  
  const migrationFiles = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();
  
  const allTables = new Set();
  
  for (const file of migrationFiles) {
    const content = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    // Buscar CREATE TABLE
    const createRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["']?(\w+)["']?/gi;
    let m;
    while ((m = createRegex.exec(content)) !== null) {
      allTables.add(m[1].toLowerCase());
    }
  }
  
  console.log(`\nTablas en migraciones server (${allTables.size}):`, Array.from(allTables).sort().join(', '));
  
  // 3. Comparar
  const backupSet = new Set(BACKUP_TABLES.map(t => t.toLowerCase()));
  const missing = [];
  
  for (const table of allTables) {
    if (!backupSet.has(table)) {
      // Determinar razón probable
      let razon = 'se olvidó';
      if (table.includes('session') || table.includes('auth') || table.includes('token') || table.includes('secret') || table.includes('key') || table.includes('password') || table.includes('credential') || table.includes('nonce')) {
        razon = 'secreto';
      } else if (table.includes('cache') || table.includes('temp') || table.includes('log') || table.includes('audit') || table.includes('metric') || table.includes('event') || table.includes('revocation')) {
        razon = 'caché';
      }
      missing.push({ tabla: table, razon_probable: razon });
    }
  }
  
  console.log(`\nTablas FALTANTES en BACKUP_TABLES (${missing.length}):`);
  for (const m of missing) {
    console.log(`  ${m.tabla} -> ${m.razon_probable}`);
  }
  
  // 4. Escribir CSV
  const csvLines = ['"tabla_migracion","en_backup_tables","razon_probable"'];
  for (const table of Array.from(allTables).sort()) {
    const inBackup = backupSet.has(table) ? 'sí' : 'no';
    const razon = missing.find(m => m.tabla === table)?.razon_probable || '';
    csvLines.push(`"${table}","${inBackup}","${razon}"`);
  }
  
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`\nCSV escrito en ${OUTPUT_CSV}`);
}

main();