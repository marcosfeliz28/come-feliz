/// <reference types="jest" />
/* Fixture-based test of scripts/exercise-photos/plan.mjs with fake file names (manifest.csv rows only; no images needed). */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, enc?: string): string; writeFileSync(p: string, d: string): void; mkdtempSync(p: string): string; rmSync(p: string, o: { recursive: boolean; force: boolean }): void };
const path = require('node:path') as { join(...parts: string[]): string };
const os = require('node:os') as { tmpdir(): string };
const cp = require('node:child_process') as { spawnSync(c: string, a: string[], o?: { encoding: 'utf8' }): { status: number | null; stdout: string; stderr: string } };
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = process.cwd();
const HEAD = 'folder,name,width,height,bytes,sha256';
let tmp = '';
beforeAll(() => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dot-plan-')); });
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

/** Runs plan.mjs on the given manifest lines and returns the plan rows as objects. */
function plan(lines: string[], out = 'plan.csv') {
  const manifest = path.join(tmp, 'manifest.csv');
  const outFile = path.join(tmp, out);
  fs.writeFileSync(manifest, [HEAD, ...lines.map((n) => `f,${n},1,1,1,aa`)].join('\n') + '\n');
  const r = cp.spawnSync('node', [path.join(ROOT, 'scripts/exercise-photos/plan.mjs'), '--manifest', manifest, '--out', outFile], { encoding: 'utf8' });
  expect([r.status, r.stderr]).toEqual([0, '']);
  const rows = fs.readFileSync(outFile, 'utf8').trim().split('\n').map((l) => l.split(','));
  return rows.slice(1).map((r2) => Object.fromEntries(rows[0]!.map((h, i) => [h, r2[i]!])));
}

describe('plan.mjs against the app\'s real ids', () => {
  it('matches ES/EN synonyms, plurals and accents to the right exercise, with the action the current photo implies', () => {
    const rows = plan([
      '02-Gluteos-hip-thrust-con-barra-fase-baja.png', '02-Gluteos-hip-thrust-con-barra-fase-alta.png',
      '04-Espalda-jalon-al-pecho-en-maquina-fase-inicio.png', '04-Espalda-jalon-al-pecho-en-maquina-fase-final.png',
      '05-Hombros-elevaciones-laterales-con-mancuernas-fase-baja.png', '05-Hombros-elevaciones-laterales-con-mancuernas-fase-alta.png',
      '06-Cuadriceps-prensa-piernas-sentada-fase-baja.png', '06-Cuadriceps-prensa-piernas-sentada-fase-alta.png',
    ]);
    expect(rows.map((r) => [r.fase, r.id_candidato, r.confianza, r.par_completo, r.accion])).toEqual(expect.arrayContaining([
      ['baja', 'empuje-de-cadera-con-barra', 'alta', 'si', 'REEMPLAZAR'],
      ['inicio', 'jalon-al-pecho-en-maquina', 'alta', 'si', 'REEMPLAZAR'],
      ['alta', 'elevacion-lateral-con-mancuernas', 'alta', 'si', 'REEMPLAZAR'],
      ['baja', 'prensa-de-piernas', 'alta', 'si', 'REEMPLAZAR'],
    ]));
    expect(rows.every((r) => r.decision === '' && r.id_destino === '')).toBe(true);
    expect(rows.find((r) => r.fase === 'inicio')!.orden).toBe('inicio>final');
    expect(rows.find((r) => r.fase === 'baja')!.orden).toBe('baja>alta');
  });

  it('proposes AGREGAR for a library exercise with no photo, and never mixes equipment (barbell is not dumbbell)', () => {
    const rows = plan(['03-Cuadriceps-sentadilla-con-barra-fase-baja.png', '03-Cuadriceps-sentadilla-con-barra-fase-alta.png', '10-Pecho-press-plano-con-mancuernas-fase-baja.png', '10-Pecho-press-plano-con-mancuernas-fase-alta.png']);
    const sq = rows.find((r) => r.ejercicio === 'sentadilla con barra')!;
    expect([sq.id_candidato, sq.foto_actual, sq.accion]).toEqual(['sentadilla-con-barra', 'ninguna', 'AGREGAR']);
    const press = rows.find((r) => r.ejercicio.startsWith('press plano'))!;
    expect(press.id_candidato).not.toBe('press-plano-con-barra');
  });

  it('flags REVISAR: unknown exercise (needs a ficha), a single phase, a repeated phase, a bad name, and the 31 earlier approved pairs', () => {
    const rows = plan([
      '12-Cuerpo-saltos-de-cuerda-fase-baja.png', '12-Cuerpo-saltos-de-cuerda-fase-alta.png',
      '09-Biceps-curl-con-barra-fase-baja.png',
      '08-Pecho-flexion-en-el-piso-fase-baja.png', '08-Pecho-flexion-en-el-piso-fase-baja.png',
      'sin-patron.png',
      '01-Cuadriceps-sentadilla-al-aire-fase-baja.png', '01-Cuadriceps-sentadilla-al-aire-fase-alta.png',
    ]);
    const by = (f: string) => rows.filter((r) => r.archivo === f);
    expect(by('12-Cuerpo-saltos-de-cuerda-fase-baja.png')[0]).toMatchObject({ id_candidato: '', accion: 'REVISAR', par_completo: 'si' });
    expect(by('12-Cuerpo-saltos-de-cuerda-fase-baja.png')[0]!.nota).toContain('ejercicio nuevo');
    expect(by('09-Biceps-curl-con-barra-fase-baja.png')[0]).toMatchObject({ par_completo: 'no', accion: 'REVISAR' });
    expect(by('08-Pecho-flexion-en-el-piso-fase-baja.png')[0]).toMatchObject({ par_completo: 'no', accion: 'REVISAR' });
    expect(by('sin-patron.png')[0]).toMatchObject({ par_completo: 'no', accion: 'REVISAR' });
    // squat (alias sentadilla-al-aire) has an earlier approved pair that the detail screen shows first
    const squat = by('01-Cuadriceps-sentadilla-al-aire-fase-baja.png')[0]!;
    expect([squat.id_candidato, squat.foto_actual, squat.accion]).toEqual(['squat', 'previa', 'REVISAR']);
  });

  it('reads Dot\'s real file names: FIN/fin = final, any case, version suffixes (-v2, -corregida-v3, -v2-agarre), a phase word inside the exercise name; the diptych does not fit; proposes the new id without the catalogue number', () => {
    const rows = plan([
      '02-Espalda-159-remo-polea-alta-fase-inicio.webp', '02-Espalda-159-remo-polea-alta-fase-fin.webp',
      '01-Pecho-12-fondos-paralelas-no-asistidos-INICIO.webp', '01-Pecho-12-fondos-paralelas-no-asistidos-FIN.webp', '01-Pecho-12-fondos-paralelas-no-asistidos-FIN-v2.webp',
      '07-Isquiotibiales-179-elevacion-gluteo-isquiotibial-disco-fase-alta-corregida-v3.webp', '01-Pecho-press-inclinado-mancuernas-fase-baja-v2-agarre.webp',
      '01-Pecho-12-fondos-paralelas-no-asistidos-diptico-CANDIDATO.webp',
    ]);
    const by = (f: string) => rows.find((r) => r.archivo === f)!;
    expect(by('02-Espalda-159-remo-polea-alta-fase-fin.webp')).toMatchObject({ fase: 'final', ejercicio: '159 remo polea alta', id_nuevo: 'remo-polea-alta', par_completo: 'si', orden: 'inicio>final' });
    expect(by('02-Espalda-159-remo-polea-alta-fase-inicio.webp').fase).toBe('inicio');
    expect(by('01-Pecho-12-fondos-paralelas-no-asistidos-FIN.webp')).toMatchObject({ fase: 'final', id_nuevo: 'fondos-paralelas-no-asistidos', par_completo: 'no', version: '' });
    expect(by('01-Pecho-12-fondos-paralelas-no-asistidos-FIN-v2.webp')).toMatchObject({ fase: 'final', version: 'v2' });
    expect(by('07-Isquiotibiales-179-elevacion-gluteo-isquiotibial-disco-fase-alta-corregida-v3.webp')).toMatchObject({ fase: 'alta', version: 'corregida-v3', id_nuevo: 'elevacion-gluteo-isquiotibial-disco' });
    expect(by('01-Pecho-press-inclinado-mancuernas-fase-baja-v2-agarre.webp')).toMatchObject({ fase: 'baja', version: 'v2-agarre' });
    expect(by('01-Pecho-12-fondos-paralelas-no-asistidos-diptico-CANDIDATO.webp')).toMatchObject({ accion: 'REVISAR', par_completo: 'no' });
  });

  it('keeps the human columns (decision, id_destino, foco) when re-run on the same plan', () => {
    const lines = ['09-Biceps-curl-con-barra-fase-baja.png', '09-Biceps-curl-con-barra-fase-alta.png'];
    plan(lines, 'keep.csv');
    const file = path.join(tmp, 'keep.csv');
    const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => l.split(','));
    const d = rows[0]!.indexOf('decision'), t = rows[0]!.indexOf('id_destino'), f = rows[0]!.indexOf('foco');
    fs.writeFileSync(file, rows.map((r, i) => r.map((c, j) => (i > 0 && j === d ? 'reemplazar' : i > 0 && j === t ? 'curl-con-barra' : i > 0 && j === f ? 'north' : c)).join(',')).join('\n') + '\n');
    const again = plan(lines, 'keep.csv');
    expect(again.map((r) => [r.decision, r.id_destino, r.foco])).toEqual([['reemplazar', 'curl-con-barra', 'north'], ['reemplazar', 'curl-con-barra', 'north']]);
  });
});
