import { parseSupplements, type Supplement } from './supplements';

/**
 * The supplement catalog the app shows. Each batch is a JSON file of entries (see `supplements.ts`
 * for the rules). To add a batch, add its file to `supplementBatches()`; nothing else changes.
 *
 * Validation runs at build/test time, not at app start (audit point 41): `supplementCatalog.test.ts` validates every batch
 * strictly with `loadCatalog` (none may be skipped) and checks that the stored JSON is exactly what the validator returns, so
 * the app can read the files as they are. `loadCatalog` keeps its all-or-nothing rule for tests and tools.
 */

/** QA builds only (EXPO_PUBLIC_QA_TIMINGS=1): times each require() for the meter of Suplementos (src/lib/qaTiming.ts). */
const QT: typeof import('./qaTiming') | null =
  process.env.EXPO_PUBLIC_QA_TIMINGS === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
      (require('./qaTiming') as typeof import('./qaTiming'))
    : null;
const timed = <T,>(name: string, fn: () => T): T => (QT ? QT.span(name, fn) : fn());

export type SupplementBatch = { name: string; data: unknown };

let batches: readonly SupplementBatch[] | null = null;

/**
 * The batches, read on first use (memory note, A1 of QA 39): expo-router loads every route module at start, and static JSON
 * imports here kept the whole catalog (1.9 MB of JSON, several MB once inflated into JS objects) in the heap from the first
 * frame even for people who never open Suplementos. Same pattern as `libraryExercises()`.
 */
export function supplementBatches(): readonly SupplementBatch[] {
  if (!batches) {
    batches = [
      { name: 'batch-01', data: timed('b01', () => require('../data/supplements/batch-01.json') as unknown) },
      { name: 'batch-02', data: timed('b02', () => require('../data/supplements/batch-02.json') as unknown) },
      { name: 'batch-03', data: timed('b03', () => require('../data/supplements/batch-03.json') as unknown) },
      { name: 'batch-04', data: timed('b04', () => require('../data/supplements/batch-04.json') as unknown) },
      { name: 'batch-05', data: timed('b05', () => require('../data/supplements/batch-05.json') as unknown) },
      { name: 'batch-06', data: timed('b06', () => require('../data/supplements/batch-06.json') as unknown) },
      { name: 'batch-07', data: timed('b07', () => require('../data/supplements/batch-07.json') as unknown) },
      { name: 'batch-08', data: timed('b08', () => require('../data/supplements/batch-08.json') as unknown) },
      { name: 'batch-09', data: timed('b09', () => require('../data/supplements/batch-09.json') as unknown) },
      { name: 'batch-10', data: timed('b10', () => require('../data/supplements/batch-10.json') as unknown) },
      { name: 'batch-11', data: timed('b11', () => require('../data/supplements/batch-11.json') as unknown) },
      { name: 'batch-12', data: timed('b12', () => require('../data/supplements/batch-12.json') as unknown) },
      { name: 'batch-13', data: timed('b13', () => require('../data/supplements/batch-13.json') as unknown) },
    ];
  }
  return batches;
}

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

let catalog: LoadedCatalog | null = null;
function current(): LoadedCatalog {
  if (!catalog) catalog = readCatalog(supplementBatches());
  return catalog;
}

/** Every valid supplement, in batch order. */
export function allSupplements(): readonly Supplement[] {
  return current().list;
}

/** One supplement by its id, or undefined when there is none. */
export function supplementById(id: string): Supplement | undefined {
  return current().byId.get(id);
}

/** True once the catalog has been read (the first read parses ~1.9 MB of JSON: seconds on a 32-bit low-memory phone). */
export function isCatalogLoaded(): boolean {
  return catalog !== null;
}

/** Reads the catalog now (idempotent). Called after the first paint of Suplementos so a loading state is already on screen. */
export function preloadCatalog(): void {
  current();
}
