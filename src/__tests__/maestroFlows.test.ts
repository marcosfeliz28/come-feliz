/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
import { inspectBackup } from '../lib/backup';
import { es } from '../i18n/es';

/*
 * Maestro flows 7, 8 and 9 (decision of 8 Dec 2026, L2-15) run only on the PC's phone. Here: each targets the QA app and
 * every text it taps or waits for still exists in the Spanish UI (or is Android's / the synthetic data's), and the
 * synthetic backup of flow 8 is a valid Come Feliz backup with no real person's data.
 */
const fs = require('node:fs') as { readFileSync(p: string, e: string): string; readdirSync(p: string): string[] };
const path = require('node:path') as { join(...p: string[]): string };
declare const __dirname: string;

const dir = path.join(__dirname, '../../.maestro');
const NEW_FLOWS = ['7-registrar-letra-muy-grande.yaml', '8-restaurar-respaldo.yaml', '9-lo-comi.yaml'];

/** Every Spanish UI string, with the interpolations these flows use filled in. */
function uiTexts(): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.push(v.replace('{{meal}}', 'Desayuno').replace('{{day}}', '1').replace('{{total}}', '28'));
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(es);
  // The eligibility answers' accessibility labels: «<question> No» (src/app/plan-eligibility.tsx).
  for (const q of Object.values(es.plans.eligibility.questions)) out.push(`${q} ${es.plans.eligibility.no}`);
  return out;
}

/** Not app strings: Inicio's question (src/app/index.tsx), Android's file picker and alert, and the synthetic data. */
const OUTSIDE = ['¿Qué quieres hacer?', 'Mostrar raíces', 'Descargas', 'OK', 'respaldo-sintetico-maestro.json', 'Arroz blanco hervido', 'Batida sintética Maestro'];

/** The texts a flow taps, waits for or scrolls to (quoted values of those keys). */
function selectors(yaml: string): string[] {
  const keys = /^\s*-?\s*(?:tapOn|assertVisible|assertNotVisible|visible|notVisible|element|text):\s*"((?:[^"\\]|\\.)*)"\s*$/;
  return yaml
    .split('\n')
    .map((line) => keys.exec(line)?.[1])
    .filter((s): s is string => !!s)
    .map((s) => s.replace(/\\\\/g, '\\'));
}

/** Maestro matches a full regex, or the literal text. */
const matches = (selector: string, text: string) => {
  if (selector === text) return true;
  try {
    return new RegExp(`^(?:${selector})$`).test(text);
  } catch {
    return false;
  }
};

describe('Maestro flows 7–9 (L2-15)', () => {
  const texts = [...uiTexts(), ...OUTSIDE];

  it('are in .maestro/ next to flows 1–6, for the QA app', () => {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.yaml'));
    for (const f of NEW_FLOWS) expect(files).toContain(f);
    for (const f of files) expect(fs.readFileSync(path.join(dir, f), 'utf8')).toMatch(/^appId: com\.marcosfeliz\.comefeliz\.qa$/m);
  });

  it.each(NEW_FLOWS)('%s: every text it looks for exists in the current UI', (file) => {
    const found = selectors(fs.readFileSync(path.join(dir, file), 'utf8'));
    expect(found.length).toBeGreaterThan(5);
    const missing = found.filter((sel) => sel.split('|').every((alt) => !texts.some((t) => matches(alt, t))) && !texts.some((t) => matches(sel, t)));
    expect(missing).toEqual([]);
  });

  it('flow 7 puts the text size back to «Normal» even when it fails', () => {
    const yaml = fs.readFileSync(path.join(dir, NEW_FLOWS[0]!), 'utf8');
    expect(yaml).toMatch(/onFlowComplete:[\s\S]*text: "Normal"[\s\S]*---/);
    expect(es.settings.textNormal).toBe('Normal');
    expect(es.settings.textXLarge).toBe('Muy grande');
  });

  it('flow 8 restores a valid synthetic backup and ends by undoing it', () => {
    const raw = fs.readFileSync(path.join(dir, 'datos/respaldo-sintetico-maestro.json'), 'utf8');
    const inspection = inspectBackup(JSON.parse(raw));
    expect(inspection.ok).toBe(true);
    if (inspection.ok) expect(inspection.counts).toMatchObject({ entries: 1, custom_foods: 1, weights: 1, water: 1 });
    expect(raw).toContain('Batida sintética Maestro');
    const yaml = fs.readFileSync(path.join(dir, NEW_FLOWS[1]!), 'utf8');
    expect(yaml.lastIndexOf('Deshacer la restauración')).toBeGreaterThan(yaml.indexOf('Datos restaurados.'));
  });

  it('flow 9 logs with «Lo comí» and undoes it', () => {
    const yaml = fs.readFileSync(path.join(dir, NEW_FLOWS[2]!), 'utf8');
    expect(yaml.lastIndexOf('tapOn: "Deshacer: Desayuno"')).toBeGreaterThan(yaml.indexOf('tapOn: "Anotar en mi diario"'));
  });
});
