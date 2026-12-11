/// <reference types="jest" />
/*
 * End-to-end test of scripts/exercise-photos/apply.mjs (fed by plan.mjs; see dotPhotoPlan.test.ts for the matching) with 6 tiny synthetic WebP files made by ImageMagick (nothing
 * is written to assets/: the scripts run against a temporary copy of the few repo files they read, with --repo).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as {
  readFileSync(p: string, enc?: string): string & Uint8Array; writeFileSync(p: string, d: string): void; existsSync(p: string): boolean;
  mkdtempSync(p: string): string; mkdirSync(p: string, o?: { recursive: boolean }): void; copyFileSync(a: string, b: string): void; rmSync(p: string, o: { recursive: boolean; force: boolean }): void;
};
const path = require('node:path') as { join(...parts: string[]): string; dirname(p: string): string };
const os = require('node:os') as { tmpdir(): string };
const crypto = require('node:crypto') as { createHash(a: string): { update(d: Uint8Array): { digest(e: string): string } } };
const cp = require('node:child_process') as { spawnSync(c: string, a: string[], o?: { encoding: 'utf8'; cwd?: string }): { status: number | null; stdout: string; stderr: string } };
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = process.cwd();
const run = (cmd: string, args: string[]) => cp.spawnSync(cmd, args, { encoding: 'utf8' });
const hasConvert = run('convert', ['-version']).status === 0 && run('identify', ['-version']).status === 0;
const node = (script: string, args: string[]) => run('node', [path.join(ROOT, 'scripts/exercise-photos', script), ...args]);
const sha = (f: string) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

const NAMES = [
  '09-Biceps-curl-con-barra-fase-baja', '09-Biceps-curl-con-barra-fase-alta', // current Higgsfield pair -> REEMPLAZAR
  '03-Cuadriceps-sentadilla-con-barra-fase-inicio', '03-Cuadriceps-sentadilla-con-barra-fase-final', // no photo yet -> AGREGAR
  '12-Cuerpo-saltos-de-cuerda-fase-baja', '12-Cuerpo-saltos-de-cuerda-fase-alta', // not in the library -> REVISAR
  '01-Cuadriceps-sentadilla-al-aire-fase-baja', '01-Cuadriceps-sentadilla-al-aire-fase-alta', // earlier approved pair (squat) -> REVISAR; only decision=reemplazar may take it
];
const COPIED = ['src/data/own-exercises.json', 'src/lib/ownExercises.ts', 'src/lib/sw15ExerciseDetail.ts', 'src/data/sw15ApprovedCatalogPoses.ts', 'src/data/ownExerciseStills.ts', 'assets/exercises/higgsfield-selection/manifest.json'];
/** A temporary repo with only what the scripts read, and an EMPTY Dot manifest (the real one holds the applied lot): the TS is regenerated from the Higgsfield manifest. */
function seedRepo(dir: string) {
  for (const f of COPIED) { fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)); }
  fs.mkdirSync(path.join(dir, 'assets/exercises/dot-2026-12'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'assets/exercises/dot-2026-12/manifest.json'), '{"exercises":{}}\n');
  expect(run('node', [path.join(ROOT, 'scripts/exercise-photos/apply.mjs'), '--regen', '--repo', dir]).status).toBe(0);
}

(hasConvert ? describe : describe.skip)('exercise photo tooling (plan.mjs + apply.mjs)', () => {
  let tmp = '', repo = '', webp = '', manifest = '', plan = '';
  const csvRows = () => fs.readFileSync(plan, 'utf8').trim().split('\n').map((l) => l.split(','));
  const col = (rows: string[][], name: string) => rows[0]!.indexOf(name);
  const setPlan = (edit: (r: Record<string, string>) => void) => {
    const rows = csvRows();
    const head = rows[0]!;
    fs.writeFileSync(plan, [head.join(','), ...rows.slice(1).map((r) => { const o = Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])); edit(o); return head.map((h) => o[h]).join(','); })].join('\n') + '\n');
  };
  const manifest2 = () => path.join(repo, 'assets/exercises/dot-2026-12/manifest.json');
  const apply = (...extra: string[]) => node('apply.mjs', ['--plan', plan, '--webp-dir', webp, '--repo', repo, '--date', '2026-12-10', ...extra]);

  beforeAll(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dot-photos-'));
    repo = path.join(tmp, 'repo'); webp = path.join(tmp, 'webp'); manifest = path.join(tmp, 'manifest.csv'); plan = path.join(tmp, 'plan.csv');
    seedRepo(repo);
    fs.mkdirSync(webp, { recursive: true });
    const lines = ['folder,name,width,height,bytes,sha256'];
    NAMES.forEach((n, i) => {
      const f = path.join(webp, `${n}.webp`);
      expect(run('convert', ['-size', '64x48', `gradient:rgb(${i * 40},80,200)-white`, '-quality', '60', f]).status).toBe(0);
      lines.push(`${n.split('-').slice(0, 2).join('-')},${n}.png,64,48,${fs.readFileSync(f).length},${sha(f)}`);
    });
    fs.writeFileSync(manifest, lines.join('\n') + '\n');
  });
  afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

  it('plan.mjs feeds apply.mjs: phase, zone, candidate, action and pair completeness per fixture photo', () => {
    const r = node('plan.mjs', ['--manifest', manifest, '--out', plan, '--repo', repo]);
    expect(r.status).toBe(0);
    const rows = csvRows();
    const by = (name: string) => { const row = rows.find((x) => x[0] === `${name}.png`)!; return (c: string) => row[col(rows, c)]; };
    const curl = by(NAMES[0]!);
    expect([curl('fase'), curl('zona'), curl('id_candidato'), curl('confianza'), curl('par_completo'), curl('foto_actual'), curl('accion')]).toEqual(['baja', 'arms', 'curl-con-barra', 'alta', 'si', 'higgsfield', 'REEMPLAZAR']);
    const sq = by(NAMES[2]!);
    expect([sq('fase'), sq('id_candidato'), sq('par_completo'), sq('foto_actual'), sq('accion'), sq('orden')]).toEqual(['inicio', 'sentadilla-con-barra', 'si', 'ninguna', 'AGREGAR', 'inicio>final']);
    const jump = by(NAMES[4]!);
    expect([jump('id_candidato'), jump('accion'), jump('par_completo')]).toEqual(['', 'REVISAR', 'si']);
  });

  it('apply.mjs refuses what it must, and writes nothing when it refuses', () => {
    const before = sha(path.join(repo, 'src/data/higgsfieldSelection.ts'));
    // no decision at all: nothing to do, not an error
    expect(apply().status).toBe(0);
    // agregar over a current photo
    setPlan((r) => { if (r.accion === 'REEMPLAZAR') r.decision = 'agregar'; });
    let r = apply();
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('usa decision=reemplazar')]);
    // reemplazar where there is nothing to replace
    setPlan((r2) => { r2.decision = r2.accion === 'AGREGAR' ? 'reemplazar' : ''; });
    r = apply();
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('usa decision=agregar')]);
    // an id missing from the library (no ficha yet)
    setPlan((r2) => { r2.decision = r2.ejercicio.startsWith('saltos') ? 'agregar' : ''; r2.id_destino = r2.ejercicio.startsWith('saltos') ? 'saltos-de-cuerda' : ''; });
    r = apply();
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('no esta en la biblioteca')]);
    // one half of a pair only
    setPlan((r2) => { r2.decision = r2.fase === 'baja' ? 'reemplazar' : ''; r2.id_destino = ''; });
    expect(apply().status).toBe(1);
    // an unknown decision word
    setPlan((r2) => { r2.decision = 'quizas'; });
    expect(apply().status).toBe(1);
    expect(fs.existsSync(path.join(repo, 'assets/exercises/dot-2026-12/curl-con-barra-start.webp'))).toBe(false);
    expect(sha(path.join(repo, 'src/data/higgsfieldSelection.ts'))).toBe(before);
  });

  it('apply.mjs: dry-run writes nothing; the real run copies, thumbs (256x256), records hashes and regenerates the TS; a second run changes nothing', () => {
    setPlan((r) => { r.decision = r.accion === 'REEMPLAZAR' ? 'reemplazar' : r.accion === 'AGREGAR' ? 'agregar' : 'retener'; r.id_destino = ''; });
    const dir = path.join(repo, 'assets/exercises/dot-2026-12');
    const tsFile = path.join(repo, 'src/data/higgsfieldSelection.ts');
    const tsBefore = fs.readFileSync(tsFile, 'utf8');
    const dry = apply('--dry-run');
    expect([dry.status, dry.stdout]).toEqual([0, expect.stringContaining('2 par(es) por aplicar (dry-run)')]);
    expect(fs.existsSync(path.join(dir, 'curl-con-barra-start.webp'))).toBe(false);
    expect(fs.readFileSync(tsFile, 'utf8')).toBe(tsBefore);

    const run1 = apply();
    expect([run1.status, run1.stderr]).toEqual([0, '']);
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) as { exercises: Record<string, { photos: Record<string, any> }> };
    expect(Object.keys(m.exercises)).toEqual(['curl-con-barra', 'sentadilla-con-barra']);
    const curl = m.exercises['curl-con-barra']!.photos;
    expect([curl.source, curl.decision, curl.decision_date, curl.replaces, curl.provisional]).toEqual(['Dot (ChatGPT) 2026-12', 'reemplazar', '2026-12-10', 'higgsfield', false]);
    expect(m.exercises['sentadilla-con-barra']!.photos.replaces).toBeNull();
    for (const p of Object.values(m.exercises).map((e) => e.photos)) {
      for (const k of ['start', 'end', 'thumb']) {
        const f = path.join(repo, p[k].output);
        expect([p[k].output, fs.existsSync(f), sha(f), fs.readFileSync(f).length]).toEqual([p[k].output, true, p[k].output_sha256, p[k].bytes]);
      }
      expect([p.thumb.width, p.thumb.height]).toEqual([256, 256]);
      expect([p.start.width, p.start.height]).toEqual([64, 48]);
    }
    // curl: baja is the start, alta the end (source hashes come from the incoming files)
    expect(curl.start.source_sha256).toBe(sha(path.join(webp, `${NAMES[0]}.webp`)));
    expect(curl.end.source_sha256).toBe(sha(path.join(webp, `${NAMES[1]}.webp`)));
    const ts = fs.readFileSync(tsFile, 'utf8');
    expect(ts).toContain("start: { source: require('../../assets/exercises/dot-2026-12/curl-con-barra-start.webp'), aspectRatio: 64 / 48 }");
    expect(ts).toContain("'sentadilla-con-barra': {");
    expect(ts).not.toContain('curl-con-barra-start.webp\'), aspectRatio: 1018');
    expect(node('apply.mjs', ['--check', '--repo', repo]).status).toBe(0);

    const snapshot = [path.join(dir, 'manifest.json'), tsFile, path.join(dir, 'curl-con-barra-thumb.webp')].map(sha);
    const run2 = apply();
    expect([run2.status, run2.stdout]).toEqual([0, expect.stringContaining('sin cambios (ya aplicado)')]);
    expect([path.join(dir, 'manifest.json'), tsFile, path.join(dir, 'curl-con-barra-thumb.webp')].map(sha)).toEqual(snapshot);
  });

  it('apply.mjs: never overwrites a different Dot file already applied, and rejects over-size photos', () => {
    // same exercise, new bytes: refused (it never overwrites or deletes)
    const other = path.join(tmp, 'webp2');
    fs.mkdirSync(other, { recursive: true });
    for (const n of NAMES.slice(0, 2)) expect(run('convert', ['-size', '64x48', 'plasma:fractal', '-quality', '60', path.join(other, `${n}.webp`)]).status).toBe(0);
    setPlan((r) => { r.decision = r.accion === 'REEMPLAZAR' ? 'reemplazar' : ''; r.sha256 = ''; });
    let r = node('apply.mjs', ['--plan', plan, '--webp-dir', other, '--repo', repo]);
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('otros bytes')]);
    // ...unless the plan says reemplazar and --replace-dot is passed: new files <id>-v2-*, the old ones stay on disk, the manifest says «dot»
    const before = JSON.parse(fs.readFileSync(manifest2(), 'utf8')) as { exercises: Record<string, { photos: { start: { output: string } } }> };
    const id = Object.keys(before.exercises)[0]!;
    const oldStart = before.exercises[id]!.photos.start.output;
    r = node('apply.mjs', ['--plan', plan, '--webp-dir', other, '--repo', repo, '--date', '2026-12-11', '--replace-dot']);
    expect([r.status, r.stderr]).toEqual([0, '']);
    const after = JSON.parse(fs.readFileSync(manifest2(), 'utf8')) as { exercises: Record<string, { photos: { replaces: string; replaces_files: { start: string }; start: { output: string } } }> };
    expect([after.exercises[id]!.photos.replaces, after.exercises[id]!.photos.replaces_files.start, after.exercises[id]!.photos.start.output]).toEqual(['dot', oldStart, oldStart.replace('-start.webp', '-v2-start.webp')]);
    expect(fs.existsSync(path.join(repo, oldStart))).toBe(true);
    // a 1400 px photo breaks the 1280 px rule of the new images
    const big = path.join(tmp, 'webp3');
    fs.mkdirSync(big, { recursive: true });
    for (const n of NAMES.slice(2, 4)) expect(run('convert', ['-size', '1400x100', 'xc:white', '-quality', '50', path.join(big, `${n}.webp`)]).status).toBe(0);
    const fresh = path.join(tmp, 'repo2');
    seedRepo(fresh);
    setPlan((row) => { row.decision = row.accion === 'AGREGAR' ? 'agregar' : ''; row.sha256 = ''; });
    r = node('apply.mjs', ['--plan', plan, '--webp-dir', big, '--repo', fresh]);
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('pasa de 1280 px')]);
  });

  it('apply.mjs: a Dot pair may replace an earlier approved pair (only with decision=reemplazar), new ids wait for their ficha with --allow-new-ids, the thumbnail focus is validated and recorded', () => {
    const repo3 = path.join(tmp, 'repo3');
    seedRepo(repo3);
    const apply3 = (...extra: string[]) => node('apply.mjs', ['--plan', plan, '--webp-dir', webp, '--repo', repo3, '--date', '2026-12-10', ...extra]);
    const isSquat = (r: Record<string, string>) => r.ejercicio.startsWith('sentadilla al aire');
    const isJump = (r: Record<string, string>) => r.ejercicio.startsWith('saltos');
    // the earlier pair (squat) is not replaced by a plain «agregar»
    setPlan((r) => { r.decision = isSquat(r) ? 'agregar' : ''; r.id_destino = ''; r.foco = ''; });
    let r = apply3();
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('solo se cambia con decision=reemplazar')]);
    // an invalid focus is refused
    setPlan((r2) => { r2.decision = isSquat(r2) ? 'reemplazar' : ''; r2.foco = isSquat(r2) && r2.fase === 'baja' ? 'arriba-a-la-izquierda' : ''; });
    r = apply3();
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('no valido')]);
    // replace the earlier pair + a new exercise without ficha (flag), with manual focus (gravity name and fx,fy)
    setPlan((r2) => {
      r2.decision = isSquat(r2) ? 'reemplazar' : isJump(r2) ? 'agregar' : '';
      r2.id_destino = isJump(r2) ? 'saltos-de-cuerda' : '';
      r2.foco = r2.fase === 'baja' ? (isSquat(r2) ? 'north' : '0.2:0.5') : '';
    });
    r = apply3();
    expect(r.status).toBe(1); // saltos-de-cuerda has no ficha yet
    r = apply3('--allow-new-ids');
    expect([r.status, r.stderr]).toEqual([0, '']);
    expect(r.stdout).toContain('saltos-de-cuerda: agregar [ficha pendiente]');
    expect(r.stdout).toContain('squat: reemplazar (hay foto: previa)');
    const m = JSON.parse(fs.readFileSync(path.join(repo3, 'assets/exercises/dot-2026-12/manifest.json'), 'utf8')) as { exercises: Record<string, { photos: Record<string, any> }> };
    expect(m.exercises.squat!.photos.replaces).toBe('previa');
    expect(m.exercises.squat!.photos.thumb.focus).toEqual({ gravity: 'north' });
    expect(m.exercises['saltos-de-cuerda']!.photos.thumb.focus).toEqual({ fx: 0.2, fy: 0.5 });
    expect(m.exercises['saltos-de-cuerda']!.photos.replaces).toBeNull();
    expect(node('apply.mjs', ['--check', '--repo', repo3]).status).toBe(0);
  });

  it('apply.mjs: reemplazar over an exercise that has only its mannequin stills needs --replace-stills and records «muneco»', () => {
    const repo4 = path.join(tmp, 'repo4');
    seedRepo(repo4);
    setPlan((r) => { r.decision = r.accion === 'AGREGAR' ? 'reemplazar' : ''; r.id_destino = ''; r.foco = ''; });
    const base = ['--plan', plan, '--webp-dir', webp, '--repo', repo4, '--date', '2026-12-10'];
    expect(node('apply.mjs', base).status).toBe(1);
    const r = node('apply.mjs', [...base, '--replace-stills']);
    expect([r.status, r.stderr]).toEqual([0, '']);
    const m = JSON.parse(fs.readFileSync(path.join(repo4, 'assets/exercises/dot-2026-12/manifest.json'), 'utf8')) as { exercises: Record<string, { photos: Record<string, any> }> };
    expect([m.exercises['sentadilla-con-barra']!.photos.decision, m.exercises['sentadilla-con-barra']!.photos.replaces]).toEqual(['reemplazar', 'muneco']);
  });
});
