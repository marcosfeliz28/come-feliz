// Builds Central de Marcos into dist/ (docs/CENTRAL_COACH.md): main and preload for Node/Electron, the window for the browser.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';

const common = { bundle: true, sourcemap: false, minify: false, logLevel: 'warning' };
await build({ ...common, entryPoints: ['src/main.ts'], outfile: 'dist/main.js', platform: 'node', format: 'cjs', external: ['electron'], target: 'node20' });
await build({ ...common, entryPoints: ['src/preload.ts'], outfile: 'dist/preload.js', platform: 'node', format: 'cjs', external: ['electron'], target: 'node20' });
await build({ ...common, entryPoints: ['src/renderer/app.ts'], outfile: 'dist/renderer/app.js', platform: 'browser', format: 'iife', target: 'chrome120' });
mkdirSync('dist/renderer', { recursive: true });
copyFileSync('src/renderer/index.html', 'dist/renderer/index.html');
copyFileSync('src/renderer/style.css', 'dist/renderer/style.css');
// The plan's PDF (audit point 53): the brand typefaces and logo, embedded by the main process when it prints.
mkdirSync('dist/brand', { recursive: true });
copyFileSync('../assets/fonts/DMSerifDisplay-Regular.ttf', 'dist/brand/DMSerifDisplay-Regular.ttf');
copyFileSync('../assets/fonts/IBMPlexSans-Variable.ttf', 'dist/brand/IBMPlexSans-Variable.ttf');
copyFileSync('../assets/brand-c/favicon-192.png', 'dist/brand/logo.png');
console.log('Central Come Feliz: dist/ listo');
