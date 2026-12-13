// @ts-nocheck -- This process-level Node test is outside the Expo runtime; the app tsconfig intentionally omits Node types.
/*
 * Audit points 27/46: the store gate on the brand package photos. It blocks while their reuse rights are pending only if an app
 * source file references them (Metro bundles only what is required); with no reference, nothing unlicensed ships and it passes.
 * Since 7 Dec 2026 the app references them again, under the owner's cleared record (sources.json `reuse_rights_clearance`).
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

describe('points 27/46: photo-rights gate', () => {
  const script = resolve(__dirname, '../../../scripts/supplement-photo-rights.mjs');
  const run = (root: string) => {
    const code = `import { supplementPhotoRightsBlock, categoryPhotoReferences } from ${JSON.stringify(pathToFileURL(script).href)}; console.log(JSON.stringify({ block: supplementPhotoRightsBlock(${JSON.stringify(root)}), refs: categoryPhotoReferences(${JSON.stringify(root)}) }));`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
    expect(r.status).toBe(0);
    // The script returns OS-native relative paths (backslashes on Windows): compare them with forward slashes.
    const out = JSON.parse(r.stdout) as { block: string | null; refs: string[] };
    return { ...out, refs: out.refs.map((f) => f.split(sep).join('/')) };
  };
  const make = (files: Record<string, string>) => {
    const root = mkdtempSync(join(tmpdir(), 'rights-'));
    mkdirSync(join(root, 'assets/supplements/category'), { recursive: true });
    writeFileSync(join(root, 'assets/supplements/category/sources.json'), JSON.stringify({ reuse_rights_clearance: { status: 'pending' }, products: [] }));
    for (const [p, body] of Object.entries(files)) {
      mkdirSync(join(root, p, '..'), { recursive: true });
      writeFileSync(join(root, p), body);
    }
    return root;
  };

  it('passes while no app source references the brand photos, even with the rights pending', () => {
    const root = make({ 'src/components/a.ts': "export const x = require('../../assets/supplements/thumbs/spirulina.webp');", 'src/__tests__/b.test.ts': "require('../../assets/supplements/category/thumbs/proteinas.webp')" });
    try {
      expect(run(root)).toEqual({ block: null, refs: [] });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('blocks as soon as an app source references a brand photo while the rights are pending', () => {
    const root = make({ 'src/components/a.ts': "export const p = require('../../assets/supplements/category/webp/proteinas.webp');" });
    try {
      const out = run(root);
      expect(out.refs).toEqual(['src/components/a.ts']);
      expect(out.block).toMatch(/no recorded reuse-rights clearance/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('the real app references the nine packshots and its cleared record covers them, so the gate passes', () => {
    expect(run(resolve(__dirname, '../../..'))).toEqual({ block: null, refs: ['src/components/supplementImages.ts'] });
  });

  it('the real record is the owner\'s attestation of 7 Dec 2026, for app and store, on the exact 384/1024 hashes', () => {
    const manifest = require('../../../assets/supplements/category/sources.json');
    const c = manifest.reuse_rights_clearance;
    expect(c).toMatchObject({ status: 'cleared', reviewed_at: '2026-12-07' });
    expect(c.basis).toMatch(/Marcos Feliz, 7 dic\. 2026/);
    expect(c.evidence).toHaveLength(9);
    for (const p of manifest.products) {
      const e = c.evidence.find((x) => x.category === p.category);
      expect(e).toMatchObject({ permitted_uses: ['app', 'store'], evidence_uri: 'docs/SALA_CLAUDE_CHATGPT.md' });
      expect([...e.covered_sha256].sort()).toEqual(Object.values(p.display_sha256).sort());
      expect(e.covered_sha256).not.toContain(p.source_sha256);
    }
  });

  it('a cleared record that misses one file\'s exact bytes still blocks', () => {
    const real = resolve(__dirname, '../../..');
    const manifest = JSON.parse(JSON.stringify(require('../../../assets/supplements/category/sources.json')));
    manifest.reuse_rights_clearance.evidence[0].covered_sha256 = manifest.reuse_rights_clearance.evidence[0].covered_sha256.slice(1);
    const root = make({ 'src/components/a.ts': "require('../../assets/supplements/category/webp/proteinas.webp');", 'docs/SALA_CLAUDE_CHATGPT.md': 'x' });
    try {
      writeFileSync(join(root, 'assets/supplements/category/sources.json'), JSON.stringify(manifest));
      for (const folder of ['thumbs', 'webp']) {
        mkdirSync(join(root, 'assets/supplements/category', folder), { recursive: true });
        for (const p of manifest.products) {
          const name = `${p.category.replaceAll('-', '_')}.webp`;
          writeFileSync(join(root, 'assets/supplements/category', folder, name), readFileSync(join(real, 'assets/supplements/category', folder, name)));
        }
      }
      expect(run(root).block).toMatch(/does not cover proteinas/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
