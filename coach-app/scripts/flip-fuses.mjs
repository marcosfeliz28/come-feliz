// Flips the Electron fuses of the packaged Central de Marcos (security audit of 7 December 2026, point 66).
//
//   npm run package:win:secure      (package, then this script)
//   node scripts/flip-fuses.mjs "out/Central de Marcos-win32-x64" [--asar-integrity]
//
// Needs the dependency `@electron/fuses`, which is NOT installed by this repository yet:
//   cd coach-app && npm install --save-dev @electron/fuses
// Without it the script stops with that instruction and changes nothing (the plain `npm run package:win` still works).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const config = JSON.parse(readFileSync(join(here, 'fuses.config.json'), 'utf8'));

const args = process.argv.slice(2);
const wantIntegrity = args.includes('--asar-integrity');
const folder = args.find((a) => !a.startsWith('--')) ?? 'out/Central de Marcos-win32-x64';
const exe = join(folder, 'Central de Marcos.exe');

let fuses;
try {
  fuses = await import('@electron/fuses');
} catch {
  console.error('Falta la dependencia @electron/fuses. Instálala una vez: cd coach-app && npm install --save-dev @electron/fuses');
  process.exit(1);
}
const { flipFuses, getCurrentFuseWireConfig, FuseVersion, FuseV1Options } = fuses;

const names = {
  runAsNode: FuseV1Options.RunAsNode,
  enableCookieEncryption: FuseV1Options.EnableCookieEncryption,
  enableNodeOptionsEnvironmentVariable: FuseV1Options.EnableNodeOptionsEnvironmentVariable,
  enableNodeCliInspectArguments: FuseV1Options.EnableNodeCliInspectArguments,
  enableEmbeddedAsarIntegrityValidation: FuseV1Options.EnableEmbeddedAsarIntegrityValidation,
  onlyLoadAppFromAsar: FuseV1Options.OnlyLoadAppFromAsar,
  loadBrowserProcessSpecificV8Snapshot: FuseV1Options.LoadBrowserProcessSpecificV8Snapshot,
  grantFileProtocolExtraPrivileges: FuseV1Options.GrantFileProtocolExtraPrivileges,
};

const wire = { version: FuseVersion.V1, strictlyRequireAllFuses: config.strictlyRequireAllFuses };
for (const [key, value] of Object.entries(config.fuses)) {
  if (!(key in names)) throw new Error(`Fuse desconocido en fuses.config.json: ${key}`);
  wire[names[key]] = key === 'enableEmbeddedAsarIntegrityValidation' ? wantIntegrity : value;
}

await flipFuses(exe, wire);
const now = await getCurrentFuseWireConfig(exe);
console.log(`Fuses de ${exe}:`, now);
