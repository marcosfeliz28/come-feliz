/// <reference types="jest" />
/**
 * The store docs (docs/PAQUETE_TIENDA.md, docs/FICHA_TIENDA_BORRADOR.md) list the products to create in the stores. A
 * product id created in App Store Connect or Google Play can never be reused, so their tables must match the one
 * catalogue (serviceCatalog.ts): the same ids in the same order, the right product type, and no retired id in them.
 */
import { CATALOG, entryByStoreId, PLAN_SKUS, STORE_SKUS } from '../serviceCatalog';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, enc: string): string };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const DOCS = ['docs/PAQUETE_TIENDA.md', 'docs/FICHA_TIENDA_BORRADOR.md'];

/** The rows of the table between the catalogue markers: [id, kind label, Apple type, published]. */
function catalogRows(file: string): { id: string; kind: string; apple: string; published: string }[] {
  const text = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
  const start = text.indexOf('<!-- catalogo:inicio');
  const end = text.indexOf('<!-- catalogo:fin -->');
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const table = text.slice(start, end).split('\n');
  const header = table.find((h: string) => h.startsWith('| ID en la tienda'))!.split('|').map((c: string) => c.trim());
  return table.filter((l: string) => l.startsWith('| `')).map((l: string) => {
    const cells = l.split('|').map((c: string) => c.trim());
    const col = (name: string) => cells[header.indexOf(name)] ?? '';
    return { id: col('ID en la tienda').replace(/`/g, ''), kind: col('Tipo de producto'), apple: col('Tipo en Apple'), published: col('Publicado') };
  });
}

const KIND_LABEL: Record<string, string> = { tool: 'herramienta', photos: 'fotos', reto: 'reto', plan: 'plan', 'solo-rutina': 'plan', 'solo-dieta': 'plan' };

describe.each(DOCS)('%s matches the catalogue', (file) => {
  const rows = catalogRows(file);

  it('lists exactly the store SKUs (10 plan SKUs, 3 tools, the 30-photo pack), in catalogue order', () => {
    expect(rows.map((r) => r.id)).toEqual([...STORE_SKUS]);
    expect(PLAN_SKUS.every((id) => rows.some((r) => r.id === id))).toBe(true);
    expect(rows).toHaveLength(14);
  });

  it('gives each SKU its product type and published state', () => {
    for (const r of rows) {
      const e = entryByStoreId(r.id)!;
      expect(r.kind).toBe(KIND_LABEL[e.kind]);
      const apple = r.apple.toLowerCase();
      if (e.kind === 'tool') expect(apple).toContain('no consumible');
      else if (e.kind === 'photos') expect(apple).toMatch(/^\**consumible/);
      else expect(apple).toContain('no renovable');
      expect(r.published.replace(/\*/g, '').startsWith(e.published ? 'sí' : 'no')).toBe(true);
    }
  });

  it('never puts a retired id in the table', () => {
    const retired = CATALOG.filter((e) => e.retired).map((e) => e.storeId);
    expect(retired.length).toBeGreaterThan(0);
    expect(rows.filter((r) => retired.includes(r.id))).toEqual([]);
  });
});
