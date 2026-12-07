/// <reference types="jest" />
import batch01 from '../../data/supplements/batch-01.json';
import { allSupplements, loadCatalog, readCatalog, supplementById, supplementBatches } from '../supplementCatalog';

const BATCHES = supplementBatches();

/** Same value with object keys sorted, so key order does not matter. */
const canon = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, canon(x)])) : v;

describe('build/test-time validation (audit point 41: not at app start)', () => {
  it('every batch passes the strict validator: none is skipped, 512 entries', () => {
    const strict = loadCatalog(BATCHES);
    expect(strict.skipped).toEqual([]);
    expect(strict.list).toHaveLength(512);
  });

  it('the stored JSON is exactly what the validator returns, so the app may read it without validating', () => {
    const strict = loadCatalog(BATCHES);
    expect(canon(allSupplements())).toEqual(canon(strict.list));
    expect(allSupplements().map((s) => s.id)).toEqual(strict.list.map((s) => s.id));
  });

  it('reading the catalog is much cheaper than validating it (startup estimate)', () => {
    const time = (f: () => void) => {
      const t0 = Date.now();
      for (let i = 0; i < 3; i++) f();
      return (Date.now() - t0) / 3;
    };
    const validate = time(() => loadCatalog(BATCHES));
    const read = time(() => readCatalog(BATCHES));
    if (process.env.SUPPLEMENT_TODO === '1') console.log(`catalog: validate ${validate.toFixed(1)} ms, read ${read.toFixed(1)} ms (Node; a phone is slower)`);
    expect(read).toBeLessThan(validate);
  });

  it('readCatalog keeps the first entry of a repeated id', () => {
    const cat = readCatalog([
      { name: 'a', data: batch01 },
      { name: 'b', data: batch01.slice(0, 3) },
    ]);
    expect(cat.list).toHaveLength(50);
    expect(cat.skipped).toEqual([]);
  });
});

describe('supplementCatalog', () => {
  it('loads the 512 supplements of batches 01 to 13 with the app catalog', () => {
    expect(BATCHES.map((b) => b.name)).toEqual(['batch-01', 'batch-02', 'batch-03', 'batch-04', 'batch-05', 'batch-06', 'batch-07', 'batch-08', 'batch-09', 'batch-10', 'batch-11', 'batch-12', 'batch-13']);
    expect(allSupplements().length).toBe(512);
  });

  it('finds a supplement by id and returns undefined for an unknown id', () => {
    const first = allSupplements()[0];
    expect(supplementById(first.id)).toBe(first);
    expect(supplementById('no-existe')).toBeUndefined();
    expect(supplementById('')).toBeUndefined();
  });

  it('leaves out a batch that fails validation as a whole, and keeps the others', () => {
    const broken = JSON.parse(JSON.stringify(batch01));
    broken[3].cautions.es = ['Toma 500 mg al día.'];
    const cat = loadCatalog([
      { name: 'ok', data: batch01 },
      { name: 'broken', data: broken },
    ]);
    expect(cat.skipped).toEqual(['broken']);
    expect(cat.list.length).toBe(50);
  });

  it('never keeps part of a batch: one bad entry drops all of it', () => {
    const extra = JSON.parse(JSON.stringify(batch01.slice(0, 2)));
    extra[1].reviewed = true;
    const cat = loadCatalog([{ name: 'mixed', data: extra }]);
    expect(cat.list.length).toBe(0);
    expect(cat.skipped).toEqual(['mixed']);
  });

  it('leaves out a batch whose ids repeat an id already loaded', () => {
    const cat = loadCatalog([
      { name: 'first', data: batch01 },
      { name: 'again', data: batch01.slice(0, 5) },
    ]);
    expect(cat.skipped).toEqual(['again']);
    expect(cat.list.length).toBe(50);
    expect(cat.byId.size).toBe(50);
  });

  it('accepts a second valid batch with new ids, in order', () => {
    const second = JSON.parse(JSON.stringify(batch01.slice(0, 1)));
    second[0].id = 'prueba-lote-dos';
    const cat = loadCatalog([
      { name: 'one', data: batch01 },
      { name: 'two', data: second },
    ]);
    expect(cat.skipped).toEqual([]);
    expect(cat.list.length).toBe(51);
    expect(cat.list[50].id).toBe('prueba-lote-dos');
  });

  it('treats a batch that is not an array as invalid', () => {
    const cat = loadCatalog([{ name: 'objeto', data: { supplements: batch01 } }]);
    expect(cat.list.length).toBe(0);
    expect(cat.skipped).toEqual(['objeto']);
  });
});

describe('lazy catalog (memory, QA 39 A1)', () => {
  it('does not read any batch when the module is only imported', () => {
    jest.isolateModules(() => {
      const read = jest.fn(() => []);
      jest.doMock('../../data/supplements/batch-01.json', () => { read(); return []; });
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- a fresh module registry per test
      const mod = require('../supplementCatalog') as typeof import('../supplementCatalog');
      expect(read).not.toHaveBeenCalled();
      mod.supplementBatches();
      expect(read).toHaveBeenCalledTimes(1);
    });
  });
});
