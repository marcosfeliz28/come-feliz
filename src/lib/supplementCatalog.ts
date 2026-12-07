import batch01 from '../data/supplements/batch-01.json';
import batch02 from '../data/supplements/batch-02.json';
import batch03 from '../data/supplements/batch-03.json';
import batch04 from '../data/supplements/batch-04.json';
import batch05 from '../data/supplements/batch-05.json';
import batch06 from '../data/supplements/batch-06.json';
import batch07 from '../data/supplements/batch-07.json';
import batch08 from '../data/supplements/batch-08.json';
import batch09 from '../data/supplements/batch-09.json';
import batch10 from '../data/supplements/batch-10.json';
import batch11 from '../data/supplements/batch-11.json';
import batch12 from '../data/supplements/batch-12.json';
import batch13 from '../data/supplements/batch-13.json';
import { parseSupplements, type Supplement } from './supplements';

/**
 * The supplement catalog the app shows. Each batch is a JSON file of entries (see `supplements.ts`
 * for the rules). To add a batch, import its file and add it to BATCHES; nothing else changes.
 *
 * Validation runs at build/test time, not at app start (audit point 41): `supplementCatalog.test.ts` validates every batch
 * strictly with `loadCatalog` (none may be skipped) and checks that the stored JSON is exactly what the validator returns, so
 * the app can read the files as they are. `loadCatalog` keeps its all-or-nothing rule for tests and tools.
 */

export type SupplementBatch = { name: string; data: unknown };

export const BATCHES: readonly SupplementBatch[] = [
  { name: 'batch-01', data: batch01 },
  { name: 'batch-02', data: batch02 },
  { name: 'batch-03', data: batch03 },
  { name: 'batch-04', data: batch04 },
  { name: 'batch-05', data: batch05 },
  { name: 'batch-06', data: batch06 },
  { name: 'batch-07', data: batch07 },
  { name: 'batch-08', data: batch08 },
  { name: 'batch-09', data: batch09 },
  { name: 'batch-10', data: batch10 },
  { name: 'batch-11', data: batch11 },
  { name: 'batch-12', data: batch12 },
  { name: 'batch-13', data: batch13 },
];

export type LoadedCatalog = {
  list: readonly Supplement[];
  byId: ReadonlyMap<string, Supplement>;
  /** Names of the batches that were left out, so a test or a log can say why. */
  skipped: readonly string[];
};

/** Validates each batch on its own and keeps the valid ones, in order. Pure: no logging here. */
export function loadCatalog(batches: readonly SupplementBatch[]): LoadedCatalog {
  const list: Supplement[] = [];
  const byId = new Map<string, Supplement>();
  const skipped: string[] = [];
  for (const batch of batches) {
    let parsed: Supplement[];
    try {
      parsed = parseSupplements(batch.data);
    } catch {
      skipped.push(batch.name);
      continue;
    }
    if (parsed.some((s) => byId.has(s.id))) {
      skipped.push(batch.name);
      continue;
    }
    for (const s of parsed) {
      list.push(s);
      byId.set(s.id, s);
    }
  }
  return { list, byId, skipped };
}

/**
 * The catalog as the app reads it: the batches as stored, without re-running the validator on every start (1.9 MB of JSON and
 * thousands of regular expressions). A repeated id keeps its first entry. The test suite guarantees the data is valid.
 */
export function readCatalog(batches: readonly SupplementBatch[]): LoadedCatalog {
  const list: Supplement[] = [];
  const byId = new Map<string, Supplement>();
  for (const batch of batches) {
    for (const s of batch.data as readonly Supplement[]) {
      if (byId.has(s.id)) continue;
      list.push(s);
      byId.set(s.id, s);
    }
  }
  return { list, byId, skipped: [] };
}

const CATALOG = readCatalog(BATCHES);

/** Every valid supplement, in batch order. */
export function allSupplements(): readonly Supplement[] {
  return CATALOG.list;
}

/** One supplement by its id, or undefined when there is none. */
export function supplementById(id: string): Supplement | undefined {
  return CATALOG.byId.get(id);
}
