#!/usr/bin/env node
/**
 * revisar-ramas.mjs — Revisa novedades en ramas remotas y guarda estado local.
 * Uso: node scripts/revisar-ramas.mjs [--marcar]
 *   --marcar  actualiza el estado guardado (.estado-ramas.json) tras imprimir.
 */

import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const RAMAS = [
  'chatgpt/entrega-total',
  'chatgpt/visual',
  'claude/pc-android-qa-20',
  'reporte-calidad',
  'claude/pc-imagenes-letras',
  'nemotron/trabajo-1',
  'nemotron/herramientas',
  'claude/web-marcosfeliz',
  'nemotron/web-marcosfeliz',
  'claude/expo-calorie-counter-app-8ltevm',
];

const ESTADO_FILE = '.estado-ramas.json';
const MAX_LINEAS_SALIDA = 40;

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (res.error) throw new Error(`${cmd} ${args.join(' ')}: ${res.error.message}`);
  return res.stdout.trim();
}

function fetchRama(rama) {
  try {
    run('git', ['fetch', 'origin', `+refs/heads/${rama}:refs/remotes/origin/${rama}`], { stdio: 'pipe' });
    return true;
  } catch (e) {
    return false;
  }
}

function getLastLocal(rama) {
  try {
    return run('git', ['rev-parse', `refs/remotes/origin/${rama}`]);
  } catch {
    return null;
  }
}

function getRemoteHead(rama) {
  try {
    return run('git', ['ls-remote', 'origin', `refs/heads/${rama}`]);
  } catch {
    return null;
  }
}

function getLogSince(rama, desde) {
  try {
    if (!desde) return run('git', ['log', '-1', '--format=%H|%ad|%s', '--date=short', `origin/${rama}`]);
    return run('git', ['log', `${desde}..origin/${rama}`, '--format=%H|%ad|%s', '--date=short', '--reverse']);
  } catch {
    return '';
  }
}

function getChangedFiles(rama, desde) {
  try {
    if (!desde) return run('git', ['diff', '--name-only', `origin/${rama}^..origin/${rama}`]);
    return run('git', ['diff', '--name-only', `${desde}..origin/${rama}`]);
  } catch {
    return '';
  }
}

function topRelevant(files) {
  const order = [
    f => f.startsWith('docs/entregas'),
    f => f.startsWith('assets/'),
    f => f.startsWith('src/'),
    f => f.startsWith('docs/'),
    f => f.startsWith('scripts/'),
    f => f.startsWith('server/'),
    f => f.startsWith('coach-app/'),
    f => f.startsWith('base-nutricional/'),
  ];
  return files
    .filter(f => f)
    .sort((a, b) => {
      const ia = order.findIndex(fn => fn(a));
      const ib = order.findIndex(fn => fn(b));
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .slice(0, 5);
}

function loadEstado() {
  try {
    return JSON.parse(fs.readFileSync(ESTADO_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveEstado(estado) {
  fs.writeFileSync(ESTADO_FILE, JSON.stringify(estado, null, 2));
}

function main() {
  const marcar = process.argv.includes('--marcar');
  const estado = loadEstado();
  let lineas = 0;

  for (const rama of RAMAS) {
    if (lineas >= MAX_LINEAS_SALIDA) break;

    const fetchOk = fetchRama(rama);
    if (!fetchOk) {
      console.log(`${rama}: error fetch (sin red o rama inexistente)`);
      lineas++;
      continue;
    }

    const local = estado[rama] || null;
    const remoteHead = getRemoteHead(rama);
    const remoteSha = remoteHead?.split('\t')[0]?.slice(0, 8) || '?';

    if (!local) {
      // Primera vez: mostrar último commit
      const log = getLogSince(rama, null);
      if (log) {
        const [sha, date, msg] = log.split('|');
        console.log(`${rama}: ${sha} ${date} ${(msg ?? "").slice(0, 100)}`);
      } else {
        console.log(`${rama}: sin commits`);
      }
      lineas++;
      if (marcar) estado[rama] = remoteSha;
      continue;
    }

    if (local === remoteSha) {
      console.log(`${rama}: sin novedades (${local})`);
      lineas++;
      continue;
    }

    // Hay novedad
    const log = getLogSince(rama, local);
    const files = getChangedFiles(rama, local);
    const top5 = topRelevant(files.split('\n').filter(f => f));
    const changes = log.split('\n').filter(l => l).length;
    const firstLog = log.split('\n')[0];
    const [sha, date, msg] = firstLog?.split('|') || ['?', '?', ''];
    console.log(`${rama}: ${sha} ${date} ${(msg ?? "").slice(0, 100)} (+${changes} commits, ${files.split('\n').filter(f => f).length} archivos) [${top5.join(', ') || '—'}]`);
    lineas++;

    if (marcar) estado[rama] = remoteSha;
  }

  if (marcar) saveEstado(estado);
}

main();