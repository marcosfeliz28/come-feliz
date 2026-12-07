// @ts-nocheck -- This process-level Node test is outside the Expo runtime; the app tsconfig intentionally omits Node types.
/*
 * Audit points 27/46: the store gate on the brand package photos. It blocks while their reuse rights are pending only if an app
 * source file references them (Metro bundles only what is required); with no reference, nothing unlicensed ships and it passes.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

describe('points 27/46: photo-rights gate', () => {
  const script = resolve(__dirname, '../../../scripts/supplement-photo-rights.mjs');
  const run = (root: string) => {
    const code = `import { supplementPhotoRightsBlock, categoryPhotoReferences } from ${JSON.stringify(script)}; console.log(JSON.stringify({ block: supplementPhotoRightsBlock(${JSON.stringify(root)}), refs: categoryPhotoReferences(${JSON.stringify(root)}) }));`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
    expect(r.status).toBe(0);
    return JSON.parse(r.stdout) as { block: string | null; refs: string[] };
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

  it('the real app references none, so the gate passes', () => {
    expect(run(resolve(__dirname, '../../..'))).toEqual({ block: null, refs: [] });
  });
});
