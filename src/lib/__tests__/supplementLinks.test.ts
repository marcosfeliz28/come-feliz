// @ts-nocheck -- Node-process test of scripts/check-supplement-links.mjs (outside the Expo runtime; the app tsconfig omits Node types).
/*
 * Audit point 34: the link checker. The script runs in a plain Node process (it is an .mjs) with a MOCKED fetch: these tests never
 * touch the network and never write into the repository (the report goes to a temp folder).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import batch01 from '../../data/supplements/batch-01.json';
import { isDateKey, parseSupplements } from '../supplements';

const script = resolve(__dirname, '../../../scripts/check-supplement-links.mjs');

/** Runs `body` (module code) in a Node process with the script's exports in scope; returns the JSON it prints. */
function node(body: string) {
  const code = `import * as m from ${JSON.stringify(pathToFileURL(script).href)};\n${body}`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
  expect(r.stderr).toBe('');
  expect(r.status).toBe(0);
  return JSON.parse(r.stdout);
}

const res = (status: number, headers: Record<string, string> = {}) => `{ status: ${status}, headers: { get: (k) => (${JSON.stringify(headers)})[k.toLowerCase()] ?? null }, body: { cancel: async () => {} } }`;

describe('point 34: link checker (mocked fetch, no network)', () => {
  it('classifies statuses: ok, redirected (with target), broken, and unverified for bot blocks', () => {
    const out = node(`console.log(JSON.stringify([200, 301, 403, 404, 410, 429, 500].map((s) => m.classifyStatus(s, s === 301 ? 'https://x.org/new' : undefined).kind)));`);
    expect(out).toEqual(['ok', 'redirected', 'unverified', 'broken', 'broken', 'unverified', 'broken']);
  });

  it('HEAD first, GET only when HEAD is refused; reports redirects without following them and timeouts as unverified', () => {
    const out = node(`
      const calls = [];
      const fetch = async (url, init) => {
        calls.push(init.method + ' ' + url + ' ' + init.redirect);
        if (url.endsWith('/ok')) return ${res(200)};
        if (url.endsWith('/head405')) return init.method === 'HEAD' ? ${res(405)} : ${res(200)};
        if (url.endsWith('/gone')) return ${res(404)};
        if (url.endsWith('/moved')) return ${res(301, { location: '/new-place' })};
        if (url.endsWith('/netfail')) throw new Error('ECONNRESET');
        if (url.endsWith('/slow')) return new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))));
      };
      const urls = ['ok', 'head405', 'gone', 'moved', 'netfail', 'slow'].map((p) => 'https://ods.od.nih.gov/' + p);
      const results = await Promise.all(urls.map((u) => m.checkUrl(u, { fetch, timeoutMs: 30 })));
      console.log(JSON.stringify({ calls, results }));`);
    expect(out.calls.filter((c) => c.includes('/ok'))).toEqual(['HEAD https://ods.od.nih.gov/ok manual']);
    expect(out.calls.filter((c) => c.includes('/head405')).map((c) => c.split(' ')[0])).toEqual(['HEAD', 'GET']);
    const by = Object.fromEntries(out.results.map((r) => [r.url.split('/').pop(), r]));
    expect(by.ok.kind).toBe('ok');
    expect(by.head405.kind).toBe('ok');
    expect(by.gone).toMatchObject({ kind: 'broken', status: 404 });
    expect(by.moved).toMatchObject({ kind: 'redirected', status: 301, target: 'https://ods.od.nih.gov/new-place' });
    expect(by.netfail).toMatchObject({ kind: 'unverified' });
    expect(by.netfail.reason).toContain('ECONNRESET');
    expect(by.slow.kind).toBe('unverified');
    expect(by.slow.reason).toContain('sin respuesta');
  });

  it('never has more requests in flight than the concurrency limit, and keeps the order', () => {
    const out = node(`
      let now = 0, peak = 0;
      const fetch = async () => { now++; peak = Math.max(peak, now); await new Promise((r) => setTimeout(r, 5)); now--; return ${res(200)}; };
      const rows = Array.from({ length: 25 }, (_, i) => ({ url: 'https://ods.od.nih.gov/p' + i, ids: ['a'] }));
      const results = await m.checkAll(rows, { fetch, concurrency: 4, timeoutMs: 1000 });
      console.log(JSON.stringify({ peak, urls: results.map((r) => r.url), kinds: [...new Set(results.map((r) => r.kind))] }));`);
    expect(out.peak).toBeLessThanOrEqual(4);
    expect(out.peak).toBeGreaterThan(1);
    expect(out.urls).toEqual(Array.from({ length: 25 }, (_, i) => `https://ods.od.nih.gov/p${i}`));
    expect(out.kinds).toEqual(['ok']);
  });

  it('collects each URL once with the entries that cite it, and counts checkedAt', () => {
    const out = node(`console.log(JSON.stringify(m.collectSources([
      [{ id: 'a', sources: [{ url: 'https://x/1', checkedAt: '2026-12-01' }, { url: 'https://x/2' }] }],
      [{ id: 'b', sources: [{ url: 'https://x/1', checkedAt: '2026-11-01' }] }],
    ])));`);
    expect(out.urls).toEqual([{ url: 'https://x/1', ids: ['a', 'b'] }, { url: 'https://x/2', ids: ['a'] }]);
    expect(out).toMatchObject({ sourceCount: 3, withDate: 2, oldest: '2026-11-01' });
  });

  it('writes the report to docs/reportes/enlaces-suplementos-<fecha>.md, lists broken and redirected links, and edits no data', () => {
    const root = mkdtempSync(join(tmpdir(), 'links-'));
    mkdirSync(join(root, 'src/data/supplements'), { recursive: true });
    const data = JSON.stringify([
      { id: 'creatine', sources: [{ name: 'A', url: 'https://ods.od.nih.gov/good' }, { name: 'B', url: 'https://ods.od.nih.gov/gone' }] },
      { id: 'caffeine', sources: [{ name: 'B', url: 'https://ods.od.nih.gov/gone' }, { name: 'C', url: 'https://ods.od.nih.gov/moved' }] },
    ]);
    writeFileSync(join(root, 'src/data/supplements/batch-01.json'), data);
    const out = node(`
      const fetch = async (url) => url.endsWith('/gone') ? ${res(404)} : url.endsWith('/moved') ? ${res(302, { location: 'https://ods.od.nih.gov/final' })} : ${res(200)};
      const r = await m.run({ root: ${JSON.stringify(root)}, argv: ['--date=2026-12-07'], fetch, log: () => {} });
      console.log(JSON.stringify({ path: r.path, n: r.results.length }));`);
    expect(out.n).toBe(3);
    expect(normalize(out.path)).toBe(normalize(join(root, 'docs/reportes/enlaces-suplementos-2026-12-07.md')));
    const report = readFileSync(out.path, 'utf8');
    expect(report).toContain('# Enlaces de las fuentes de suplementos · 2026-12-07');
    expect(report).toContain('- Rotos (404, 410, otros 4xx, 5xx): 1');
    expect(report).toContain('| https://ods.od.nih.gov/gone | HTTP 404 | `creatine`, `caffeine` |');
    expect(report).toContain('| https://ods.od.nih.gov/moved | 302 | https://ods.od.nih.gov/final | `caffeine` |');
    expect(readFileSync(join(root, 'src/data/supplements/batch-01.json'), 'utf8')).toBe(data);
  });

  it('rejects an invalid date and honours --limit', () => {
    const root = mkdtempSync(join(tmpdir(), 'links-'));
    mkdirSync(join(root, 'src/data/supplements'), { recursive: true });
    writeFileSync(join(root, 'src/data/supplements/batch-01.json'), JSON.stringify([{ id: 'a', sources: [{ url: 'https://ods.od.nih.gov/1' }, { url: 'https://ods.od.nih.gov/2' }] }]));
    const out = node(`
      let bad = null;
      try { await m.run({ root: ${JSON.stringify(root)}, argv: ['--date=ayer'], fetch: async () => (${res(200)}), log: () => {} }); } catch (e) { bad = e.message; }
      const r = await m.run({ root: ${JSON.stringify(root)}, argv: ['--date=2026-12-07', '--limit=1'], fetch: async () => (${res(200)}), log: () => {} });
      console.log(JSON.stringify({ bad, n: r.results.length }));`);
    expect(out.bad).toContain('Fecha no válida');
    expect(out.n).toBe(1);
  });
});

describe('point 34: checkedAt in the data model', () => {
  const entry = () => JSON.parse(JSON.stringify(batch01[0]));
  it('is optional, kept when valid and refused when not a real YYYY-MM-DD day', () => {
    const plain = parseSupplements([entry()])[0];
    expect(plain.sources.every((s) => s.checkedAt === undefined)).toBe(true);
    const e = entry();
    e.sources[0].checkedAt = '2026-12-07';
    expect(parseSupplements([e])[0].sources[0].checkedAt).toBe('2026-12-07');
    for (const badDate of ['2026-02-30', '07/12/2026', '2026-12-7', 20261207, '']) {
      const x = entry();
      x.sources[0].checkedAt = badDate;
      expect(() => parseSupplements([x])).toThrow(/checkedAt/);
    }
    expect(isDateKey('2028-02-29')).toBe(true);
    expect(isDateKey('2027-02-29')).toBe(false);
  });
});
