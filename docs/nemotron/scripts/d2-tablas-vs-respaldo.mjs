#!/usr/bin/env node
/**
 * D2 - Tablas de migraciones server/migrations/*.sql que NO estan en BACKUP_TABLES de server/src/lib/backup.ts
 * Base: HEAD actual. Reporta evidencia si backup.ts/BACKUP_TABLES no existe.
 */
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO_ROOT = process.cwd();
const BRANCH = 'HEAD';
function gitShow(path) {
  try { return execSync(`git show ${BRANCH}:${path}`, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }); }
  catch { return null; }
}
function gitLs(pattern) {
  const out = execSync(`git ls-tree -r ${BRANCH} --name-only ${pattern}`, { cwd: REPO_ROOT, encoding: 'utf8' });
  return out.split('\n').map(s=>s.trim()).filter(Boolean);
}

const migrations = gitLs('server/migrations').filter(f=>f.endsWith('.sql')).sort();
// extract table names from CREATE TABLE statements
const tableHits = [];
for (const file of migrations) {
  const content = gitShow(file);
  if (!content) continue;
  const lines = content.split('\n');
  for (let i=0;i<lines.length;i++) {
    const line = lines[i];
    const m = line.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)/i);
    if (m) {
      tableHits.push({ archivo: file, linea: i+1, tabla: m[1] });
    }
  }
}
// unique by table keeping first occurrence
const seen = new Set();
const tables = [];
for (const t of tableHits) { if (seen.has(t.tabla)) continue; seen.add(t.tabla); tables.push(t); }

const backupPath = 'server/src/lib/backup.ts';
const backupContent = gitShow(backupPath);
let backupTables = new Set();
let backupNote = '';
if (backupContent == null) {
  backupNote = 'server/src/lib/backup.ts NO EXISTE en HEAD';
} else {
  // extract BACKUP_TABLES array
  const m = backupContent.match(/BACKUP_TABLES\s*(?::[^=]+)?=\s*\[([\s\S]*?)\]/m);
  if (!m) {
    backupNote = 'server/src/lib/backup.ts existe pero BACKUP_TABLES no encontrado';
  } else {
    const inner = m[1];
    const re = /['"`]([a-zA-Z0-9_]+)['"`]/g;
    let mm;
    while ((mm = re.exec(inner)) !== null) backupTables.add(mm[1]);
    backupNote = `BACKUP_TABLES encontrado (${backupTables.size} tablas)`;
  }
}

function reasonFor(table) {
  const t = table.toLowerCase();
  if (t.includes('nonce') || t.includes('token') || t.includes('secret') || t.includes('key') || t.includes('auth')) return 'secreto/auth/sesión (no respaldar o sensible)';
  if (t.includes('cache')) return 'caché/reconstruible';
  if (t.includes('attempt') || t.includes('rate')) return 'rate-limit/efímero';
  if (t.includes('event') || t.includes('log')) return 'log/evento (puede omitirse según política)';
  return 'revisar: posible olvido o excluida a propósito';
}

const rows = [];
for (const t of tables) {
  const inBackup = backupTables.has(t.tabla);
  if (backupContent == null || backupTables.size === 0) {
    rows.push({
      archivo: t.archivo, linea: t.linea, tabla: t.tabla,
      en_backup_tables: backupContent == null ? 'N/A (backup.ts no existe)' : 'N/A (BACKUP_TABLES no encontrado)',
      razon_probable: backupContent == null ? 'No verificable: falta server/src/lib/backup.ts en HEAD' : 'No verificable: BACKUP_TABLES no encontrado',
      nota: backupNote
    });
  } else if (!inBackup) {
    rows.push({
      archivo: t.archivo, linea: t.linea, tabla: t.tabla,
      en_backup_tables: 'NO',
      razon_probable: reasonFor(t.tabla),
      nota: backupNote
    });
  } else {
    rows.push({
      archivo: t.archivo, linea: t.linea, tabla: t.tabla,
      en_backup_tables: 'SI',
      razon_probable: '',
      nota: backupNote
    });
  }
}

const header = 'archivo,linea,tabla,en_backup_tables,razon_probable,nota\n';
const esc=s=>'"'+String(s).replace(/"/g,'""')+'"';
const csv = header + rows.map(r=>[esc(r.archivo),r.linea,esc(r.tabla),esc(r.en_backup_tables),esc(r.razon_probable),esc(r.nota)].join(',')).join('\n') + '\n';
writeFileSync('docs/nemotron/D2-TABLAS-VS-RESPALDO.csv', csv);
console.log('migrations:', migrations.length);
console.log('tables found:', tables.length);
console.log('backupNote:', backupNote);
console.log('rows:', rows.length);
const missing = rows.filter(r=>String(r.en_backup_tables).startsWith('NO'));
console.log('missing from BACKUP_TABLES:', missing.length);
