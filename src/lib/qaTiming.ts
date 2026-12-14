/*
 * QA-only timing meter for the Suplementos opening (L1-15). The release build prints no ReactNativeJS logs, so the tester
 * reads these numbers from the screen («qa-supl-tiempos», uiautomator dump). This module is reached ONLY through
 * `process.env.EXPO_PUBLIC_QA_TIMINGS === '1'` guards (qaTimingStart.ts, qaTimingMarks/*, src/app/supplements.tsx,
 * supplementCatalog.ts); the qa profile of eas.json sets it, no other profile does, so Metro folds the guards and leaves this
 * file out of store bundles (verify:store looks for QA_TIMING_MARKER).
 *
 * Line format (ms): `name=12` is a duration, `@name=12` a milestone counted from `nav` (first render of the screen).
 *   t0   performance.now() when qaTimingStart ran (the first import of supplements.tsx; if expo-router loads routes eagerly
 *        this is app start, not the tap)
 *   imp[core,i18n,ui,data]  cost of the import groups of supplements.tsx, in order (0 when the module was already loaded)
 *   nav0 ms from t0 to the first render of the screen
 *   @spin spinner committed; @cat catalog read (batches + readCatalog) done; @lr first render of the full list; @lp painted
 *   cat = req + read; req = the 13 require()s; b = each batch; read = readCatalog; idx = search keys + sort of the other locale (proxy,
 *   measured after the list shows so it does not move the real cost); (the old cmp probe, 512 localeCompare sorts, is gone: it measured 8.4 s on the ZTE); list/feat/cnt = the three big useMemo; top5 = slowest steps.
 */
export const QA_TIMING_MARKER = 'qa-supl-tiempos';

type Listener = () => void;
const now = (): number => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());

const state = {
  t0: 0,
  started: false,
  navAt: null as number | null,
  imports: [] as { name: string; ms: number }[],
  lastImportAt: 0,
  marks: new Map<string, number>(),
  steps: new Map<string, number>(),
  batches: [] as number[],
  version: 0,
};
const listeners = new Set<Listener>();
let cachedVersion = -1;
let cachedText = '';

let notifyScheduled = false;
/** Marks can happen while React renders (a useMemo, the first render): listeners are told afterwards, once per burst. */
function bump(): void {
  state.version += 1;
  if (notifyScheduled) return;
  notifyScheduled = true;
  setTimeout(() => {
    notifyScheduled = false;
    listeners.forEach((l) => l());
  }, 0);
}

/** Starts the clock once (first call wins). */
export function start(): void {
  if (state.started) return;
  state.started = true;
  state.t0 = now();
  state.lastImportAt = state.t0;
}

/** Records the cost of an import group since the previous mark (or since start). */
export function markImport(name: string): void {
  start();
  const t = now();
  state.imports.push({ name, ms: t - state.lastImportAt });
  state.lastImportAt = t;
}

/** First render of the screen: the origin of the milestones. */
export function markNav(): void {
  start();
  if (state.navAt === null) state.navAt = now();
}

/** A milestone counted from the first render (first call per name wins). */
export function mark(name: string): void {
  markNav();
  if (state.marks.has(name)) return;
  state.marks.set(name, now() - (state.navAt as number));
  bump();
}

/** Runs `fn`, records its duration under `name` (first call per name wins) and returns its result. */
export function span<T>(name: string, fn: () => T): T {
  start();
  const t = now();
  try {
    return fn();
  } finally {
    const ms = now() - t;
    if (!state.steps.has(name)) {
      state.steps.set(name, ms);
      if (/^b\d\d$/.test(name)) state.batches.push(ms);
      bump();
    }
  }
}

const r = (n: number): number => Math.round(n);

/** The plain-text line the tester reads. Deterministic order, no punctuation that uiautomator would mangle. */
export function qaTimingText(): string {
  if (cachedVersion === state.version && cachedText) return cachedText;
  const parts: string[] = ['qa', `t0=${r(state.t0)}`];
  if (state.imports.length > 0) parts.push(`imp[${state.imports.map((i) => `${i.name}=${r(i.ms)}`).join(' ')}]`);
  if (state.navAt !== null) parts.push(`nav0=${r(state.navAt - state.t0)}`);
  const at = (k: string) => (state.marks.has(k) ? `@${k}=${r(state.marks.get(k) as number)}` : null);
  const dur = (k: string) => (state.steps.has(k) ? `${k}=${r(state.steps.get(k) as number)}` : null);
  for (const k of ['spin', 'cat', 'lr', 'lp']) { const v = at(k); if (v) parts.push(v); }
  for (const k of ['cat', 'req', 'read', 'idx', 'cmp', 'list', 'feat', 'cnt']) { const v = dur(k); if (v) parts.push(v); }
  if (state.batches.length > 0) parts.push(`b[${state.batches.map(r).join(',')}]`);
  const top = [...state.steps.entries()].filter(([k]) => k !== 'cat').sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (top.length > 0) parts.push(`top5=${top.map(([k, v]) => `${k}:${r(v)}`).join(',')}`);
  cachedText = parts.join(' ');
  cachedVersion = state.version;
  return cachedText;
}

export function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Test helper: forgets everything. */
export function resetQaTiming(): void {
  state.t0 = 0;
  state.started = false;
  state.navAt = null;
  state.imports = [];
  state.lastImportAt = 0;
  state.marks.clear();
  state.steps.clear();
  state.batches = [];
  cachedVersion = -1;
  bump();
}
