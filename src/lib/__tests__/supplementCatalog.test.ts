/// <reference types="jest" />
import batch01 from '../../data/supplements/batch-01.json';
import { allSupplements, BATCHES, loadCatalog, supplementById } from '../supplementCatalog';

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
