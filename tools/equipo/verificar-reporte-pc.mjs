#!/usr/bin/env node
/**
 * verificar-reporte-pc.mjs
 * Verifica un reporte de QA (CSV + carpeta de evidencia) en segundos.
 *
 * Uso: node tools/equipo/verificar-reporte-pc.mjs --csv <ruta.csv> --evidencia <carpeta> [--col-resultado=resultado] [--solo-pasa]
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, extname, basename, join } from 'node:path';
import { createHash } from 'node:crypto';
import { exit } from 'node:process';

// Configuración por defecto
const DEFAULT_RESULT_COL = 'resultado';
const SHA256_REGEX = /([a-fA-F0-9]{64}|[a-fA-F0-9]{8,16})(?:\s|$|[,;])/g;
const EMAIL_REGEX = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;
const PHONE_RD_REGEX = /(?:\+?1?[\s-]?)?(?:8[0249]|[2-9]\d{2})[\s-]?\d{3}[\s-]?\d{4}\b/g;
const PHONE_US_REGEX = /(?:\+?1[\s-]?)?\(?[2-9]\d{2}\)?[\s-]?\d{3}[\s-]?\d{4}\b/g;
const TOKEN_REGEX = /\b(?:sk|pk|appl_|goog_|amzn_|ghp_|github_pat_|sk-ant-)[a-zA-Z0-9_-]{20,}\b/g;
const LONG_KEY_REGEX = /\b[a-zA-Z0-9+/=]{40,}\b/g;

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    csv: null,
    evidencia: null,
    colResultado: DEFAULT_RESULT_COL,
    soloPasa: false,
  };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--csv') opts.csv = args[++i];
    else if (arg === '--evidencia') opts.evidencia = args[++i];
    else if (arg.startsWith('--col-resultado=')) opts.colResultado = arg.split('=')[1];
    else if (arg === '--solo-pasa') opts.soloPasa = true;
    else if (arg === '--help' || arg === '-h') {
      printHelp();
      exit(0);
    }
  }
  if (!opts.csv || !opts.evidencia) {
    console.error('Error: --csv y --evidencia son obligatorios');
    printHelp();
    exit(1);
  }
  return opts;
}

function printHelp() {
  console.log(`
Uso: node verificar-reporte-pc.mjs --csv <ruta.csv> --evidencia <carpeta> [opciones]

Opciones:
  --csv <ruta>              Ruta al archivo CSV del reporte
  --evidencia <carpeta>     Carpeta con archivos de evidencia
  --col-resultado <nombre>  Nombre de la columna de resultado (default: "resultado")
  --solo-pasa               Solo mostrar filas PASA
  --help                    Mostrar esta ayuda
`);
}

function parseCSV(content, resultCol) {
  const lines = [];
  let current = '';
  let inQuotes = false;
  let row = [];
  let cols = null;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const next = content[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      row.push(current);
      current = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      row.push(current);
      current = '';
      if (row.length > 0) lines.push(row);
      row = [];
      if (ch === '\r' && next === '\n') i++;
    } else {
      current += ch;
    }
  }
  if (current || row.length > 0) {
    row.push(current);
    lines.push(row);
  }

  if (lines.length === 0) return { headers: [], rows: [] };

  cols = lines[0].map(h => h.trim());
  const resultIdx = cols.indexOf(resultCol);
  if (resultIdx === -1) {
    throw new Error(`Columna "${resultCol}" no encontrada. Columnas: ${cols.join(', ')}`);
  }

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const r = lines[i];
    if (r.length < cols.length) continue;
    rows.push({
      raw: r,
      resultado: r[resultIdx]?.trim().toUpperCase() || '',
      notas: r.slice(resultIdx + 1).join(', ').trim(),
      fila: i + 1,
    });
  }

  return { headers: cols, rows };
}

function extractCitations(notes) {
  const files = [];
  const shas = [];

  // Buscar SHA-256 (64 chars) o prefijos (8-16 chars) PRIMERO
  let shaMatch;
  while ((shaMatch = SHA256_REGEX.exec(notes)) !== null) {
    const sha = shaMatch[1].toLowerCase();
    if (!shas.includes(sha)) shas.push(sha);
  }

  // Buscar referencias a archivos con patrón "palabra: ruta" o "palabra= ruta"
  // Solo capturar la ruta después de los dos puntos/igual, hasta espacio, coma, punto y coma o fin
  const filePatterns = [
    /(?:archivo|evidencia|file|captura|screenshot)\s*[:=]\s*([^\s,;]+)/gi,
    /(?:assets\/|docs\/|evidencias\/)([^\s,;]+)/gi,
  ];

  for (const pattern of filePatterns) {
    let match;
    while ((match = pattern.exec(notes)) !== null) {
      const file = match[1].trim();
      // Filtrar SHAs que se colaron como "archivos"
      if (file && !SHA256_REGEX.test(file) && !files.includes(file)) files.push(file);
    }
  }

  // También buscar nombres de archivo sueltos con extensión conocida
  // PERO solo si no parecen parte de un SHA o ruta ya capturada
  const looseFilePattern = /\b([a-zA-Z0-9_\-]+\.(?:txt|log|xml|csv|json|md|png|jpg|jpeg|webp|mp4|b64))\b/gi;
  let looseMatch;
  while ((looseMatch = looseFilePattern.exec(notes)) !== null) {
    const file = looseMatch[1].trim();
    // Verificar que no sea un SHA y no esté ya en la lista
    if (file && !SHA256_REGEX.test(file) && !files.includes(file)) {
      // Verificar que no sea parte de una ruta ya capturada (ej. assets/... ya incluye el archivo)
      let isSubpath = false;
      for (const existing of files) {
        if (existing.endsWith('/' + file) || existing === file) {
          isSubpath = true;
          break;
        }
      }
      if (!isSubpath) files.push(file);
    }
  }

  return { files, shas };
}

function normalizeLineEndings(content) {
  return content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function computeSHA256(filePath) {
  try {
    const buffer = readFileSync(filePath);
    return createHash('sha256').update(buffer).digest('hex');
  } catch {
    return null;
  }
}

function computeSHA256Normalized(filePath) {
  try {
    const content = readFileSync(filePath, 'utf8');
    const normalized = normalizeLineEndings(content);
    return createHash('sha256').update(normalized).digest('hex');
  } catch {
    return null;
  }
}

function shaMatches(actualSHA, expectedSHA) {
  const a = actualSHA.toLowerCase();
  const e = expectedSHA.toLowerCase();
  if (a === e) return true;
  // Coincidencia por prefijo (8-16 chars)
  if (e.length >= 8 && e.length <= 16 && a.startsWith(e)) return true;
  if (a.length >= 8 && a.length <= 16 && e.startsWith(a)) return true;
  return false;
}

// Extensiones de archivos de texto que se deben escanear
const TEXT_EXTENSIONS = ['.txt', '.log', '.xml', '.csv', '.json', '.md'];
// Extensiones de archivos binarios que se deben saltar
const BINARY_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.bundle', '.b64', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.eot'];

function isTextFile(filePath) {
  const ext = extname(filePath).toLowerCase();
  return TEXT_EXTENSIONS.includes(ext);
}

function isBinaryFile(filePath) {
  const ext = extname(filePath).toLowerCase();
  return BINARY_EXTENSIONS.includes(ext);
}

function scanPersonalData(filePath) {
  const findings = [];
  // Saltar archivos binarios conocidos
  if (isBinaryFile(filePath)) {
    return findings;
  }
  try {
    const content = readFileSync(filePath, 'utf8');
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;

      // Correos (excluir dominios de prueba obvios) - deduplicar por línea
      const emails = [...new Set(line.match(EMAIL_REGEX) || [])];
      for (const email of emails) {
        if (!isTestEmail(email)) {
          findings.push({ file: filePath, line: lineNum, type: 'email', value: email });
        }
      }

      // Teléfonos RD
      const phonesRD = [...new Set(line.match(PHONE_RD_REGEX) || [])];
      for (const phone of phonesRD) {
        findings.push({ file: filePath, line: lineNum, type: 'phone-rd', value: phone });
      }

      // Teléfonos US
      const phonesUS = [...new Set(line.match(PHONE_US_REGEX) || [])];
      for (const phone of phonesUS) {
        if (!phonesRD.includes(phone)) {
          findings.push({ file: filePath, line: lineNum, type: 'phone-us', value: phone });
        }
      }

      // Tokens
      const tokens = [...new Set(line.match(TOKEN_REGEX) || [])];
      for (const token of tokens) {
        findings.push({ file: filePath, line: lineNum, type: 'token', value: token });
      }

      // Claves largas (excluir SHA-256 ya procesados)
      const longKeys = [...new Set(line.match(LONG_KEY_REGEX) || [])];
      for (const key of longKeys) {
        if (!SHA256_REGEX.test(key) && key.length >= 40) {
          findings.push({ file: filePath, line: lineNum, type: 'long-key', value: key });
        }
      }
    }
  } catch {
    // Ignorar archivos binarios o sin permisos
  }
  return findings;
}

function isTestEmail(email) {
  const testDomains = ['ejemplo.test', 'example.test', 'test.local', 'localhost', 'invalid', 'example.com', 'test.com'];
  const domain = email.split('@')[1]?.toLowerCase();
  return testDomains.includes(domain) || email.includes('prueba@') || email.includes('test@');
}

function listEvidenceFiles(evidenciaDir) {
  const files = new Map();
  try {
    const entries = readdirSync(evidenciaDir, { recursive: true });
    for (const entry of entries) {
      const fullPath = join(evidenciaDir, entry);
      const stat = statSync(fullPath);
      if (stat.isFile()) {
        const relPath = entry.replace(/\\/g, '/');
        files.set(relPath.toLowerCase(), fullPath);
      }
    }
  } catch (e) {
    console.error(`Error leyendo carpeta de evidencia: ${e.message}`);
  }
  return files;
}

function findFileInEvidence(fileName, evidenceFiles) {
  const lower = fileName.toLowerCase();
  // Búsqueda exacta
  if (evidenceFiles.has(lower)) return evidenceFiles.get(lower);
  // Búsqueda por basename
  const base = basename(fileName).toLowerCase();
  for (const [key, val] of evidenceFiles) {
    if (basename(key).toLowerCase() === base) return val;
  }
  // Búsqueda parcial
  for (const [key, val] of evidenceFiles) {
    if (key.includes(lower) || lower.includes(key)) return val;
  }
  return null;
}

function main() {
  const opts = parseArgs();
  const csvPath = resolve(opts.csv);
  const evidenciaDir = resolve(opts.evidencia);

  // Leer CSV
  let csvContent;
  try {
    csvContent = readFileSync(csvPath, 'utf8');
  } catch (e) {
    console.error(`Error leyendo CSV: ${e.message}`);
    exit(1);
  }

  let parsed;
  try {
    parsed = parseCSV(csvContent, opts.colResultado);
  } catch (e) {
    console.error(`Error parseando CSV: ${e.message}`);
    exit(1);
  }

  const evidenceFiles = listEvidenceFiles(evidenciaDir);

  // Estadísticas
  const stats = {
    total: parsed.rows.length,
    pasa: 0,
    falla: 0,
    noProbado: 0,
    citasTotal: 0,
    citasOk: 0,
    citasFaltan: 0,
    citasShaDistinto: 0,
    datosPersonales: 0,
    pasaSinEvidencia: 0,
  };

  const pasaSinEvidenciaRows = [];
  const allPersonalFindings = [];

  for (const row of parsed.rows) {
    const res = row.resultado;
    if (res === 'PASA') stats.pasa++;
    else if (res === 'FALLA') stats.falla++;
    else if (res === 'NO PROBADO') stats.noProbado++;

    const { files, shas } = extractCitations(row.notas);
    stats.citasTotal += files.length + shas.length;

    // Verificar archivos citados
    for (const file of files) {
      const foundPath = findFileInEvidence(file, evidenceFiles);
      if (!foundPath) {
        stats.citasFaltan++;
      } else {
        stats.citasOk++;
      }
    }

    // Verificar SHAs
    for (const sha of shas) {
      let matched = false;
      for (const file of files) {
        const foundPath = findFileInEvidence(file, evidenceFiles);
        if (foundPath) {
          const ext = extname(foundPath).toLowerCase();
          const isText = ['.txt', '.log', '.xml', '.csv', '.json', '.md'].includes(ext);
          const actualSHA = isText ? computeSHA256Normalized(foundPath) : computeSHA256(foundPath);
          if (actualSHA && shaMatches(actualSHA, sha)) {
            matched = true;
            break;
          }
        }
      }
      if (!matched) {
        // Buscar en todos los archivos de evidencia
        for (const [, foundPath] of evidenceFiles) {
          const ext = extname(foundPath).toLowerCase();
          const isText = ['.txt', '.log', '.xml', '.csv', '.json', '.md'].includes(ext);
          const actualSHA = isText ? computeSHA256Normalized(foundPath) : computeSHA256(foundPath);
          if (actualSHA && shaMatches(actualSHA, sha)) {
            matched = true;
            break;
          }
        }
      }
      if (matched) stats.citasOk++;
      else stats.citasShaDistinto++;
    }

    // Filas PASA sin evidencia
    if (res === 'PASA' && files.length === 0 && shas.length === 0) {
      stats.pasaSinEvidencia++;
      pasaSinEvidenciaRows.push(row.fila);
    }

    // Escanear datos personales en archivos citados
    const scannedFiles = new Set();
    for (const file of files) {
      const foundPath = findFileInEvidence(file, evidenceFiles);
      if (foundPath && !scannedFiles.has(foundPath)) {
        scannedFiles.add(foundPath);
        const findings = scanPersonalData(foundPath);
        stats.datosPersonales += findings.length;
        allPersonalFindings.push(...findings);
      }
    }
    // También escanear todos los archivos de evidencia si --solo-pasa no está activo
    if (!opts.soloPasa) {
      for (const [, foundPath] of evidenceFiles) {
        if (!scannedFiles.has(foundPath)) {
          scannedFiles.add(foundPath);
          const findings = scanPersonalData(foundPath);
          stats.datosPersonales += findings.length;
          allPersonalFindings.push(...findings);
        }
      }
    }
  }

  // Salida resumida (10 líneas)
  console.log('=== RESUMEN DE VERIFICACIÓN ===');
  console.log(`Filas totales: ${stats.total}`);
  console.log(`PASA: ${stats.pasa} | FALLA: ${stats.falla} | NO PROBADO: ${stats.noProbado}`);
  console.log(`Citas totales: ${stats.citasTotal}`);
  console.log(`Citas OK: ${stats.citasOk} | Faltan: ${stats.citasFaltan} | SHA distinto: ${stats.citasShaDistinto}`);
  console.log(`Datos personales detectados: ${stats.datosPersonales}`);
  console.log(`Filas PASA sin evidencia: ${stats.pasaSinEvidencia}`);
  if (pasaSinEvidenciaRows.length > 0) {
    console.log(`  Filas: ${pasaSinEvidenciaRows.join(', ')}`);
  }
  if (allPersonalFindings.length > 0) {
    console.log('Datos personales encontrados:');
    for (const f of allPersonalFindings) {
      console.log(`  ${f.file}:${f.line} [${f.type}]`);
    }
  }
  console.log('=== FIN ===');

  // Código de salida: 1 si hay algo malo
  const hasErrors = stats.citasFaltan > 0 || stats.citasShaDistinto > 0 || stats.datosPersonales > 0 || stats.pasaSinEvidencia > 0;
  exit(hasErrors ? 1 : 0);
}

main();