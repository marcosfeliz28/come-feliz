#!/usr/bin/env node
// L3-42 (decision of 8 Dec 2026): is the Central's Electron still up to date? docs/CENTRAL-ELECTRON-ACTUALIZAR.md.
// Compares the installed version (node_modules, else package-lock.json) with the newest stable on npm.
// Electron supports the three newest major versions; an older major gets no security fixes.
// Exit 0: up to date or only a patch/minor behind (a warning). Exit 1: the major is out of support. Exit 2: could not check.
// It is a warning tool, never part of the tests: the answer changes with time, not with the code.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const SUPPORTED_MAJORS = 3;

function installed() {
  try {
    return JSON.parse(readFileSync(join(here, 'node_modules/electron/package.json'), 'utf8')).version;
  } catch {
    const lock = JSON.parse(readFileSync(join(here, 'package-lock.json'), 'utf8'));
    return lock.packages?.['node_modules/electron']?.version ?? null;
  }
}

function latest() {
  if (process.argv[2]) return process.argv[2]; // a version given by hand (offline check)
  try {
    return execFileSync('npm', ['view', 'electron', 'dist-tags.latest'], { encoding: 'utf8', shell: process.platform === 'win32' }).trim();
  } catch {
    return null;
  }
}

const parse = (v) => (v ?? '').split('.').map((n) => Number.parseInt(n, 10));
const have = installed();
const newest = latest();
if (!have || !newest) {
  console.log(`No se pudo comprobar Electron (instalado: ${have ?? '?'}, más nuevo: ${newest ?? '?'}). ¿Hay red? Prueba: node scripts/check-electron.mjs <versión>`);
  process.exit(2);
}
const [hMajor, hMinor, hPatch] = parse(have);
const [lMajor, lMinor, lPatch] = parse(newest);
if (lMajor - hMajor >= SUPPORTED_MAJORS) {
  console.log(`AVISO: Electron ${have} ya no recibe arreglos de seguridad (el más nuevo es ${newest}; solo se mantienen las ${SUPPORTED_MAJORS} últimas versiones mayores). Actualiza ya: docs/CENTRAL-ELECTRON-ACTUALIZAR.md.`);
  process.exit(1);
}
if (hMajor < lMajor) console.log(`Aviso: Electron ${have}; ya salió la ${lMajor} (${newest}). Planea el cambio de versión mayor este mes.`);
else if (hMinor < lMinor || hPatch < lPatch) console.log(`Aviso: Electron ${have}; hay ${newest} con arreglos. Actualiza en la revisión de este mes.`);
else console.log(`Electron ${have} está al día.`);
