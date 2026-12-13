/*
 * Import this FIRST in src/app/supplements.tsx: ES imports run in order, so the clock starts before the other imports are
 * evaluated. Nothing happens unless the QA flag is on (see qaTiming.ts); in other builds this module is empty.
 */
if (process.env.EXPO_PUBLIC_QA_TIMINGS === '1') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- guarded so store bundles leave qaTiming out
  (require('./qaTiming') as typeof import('./qaTiming')).start();
}
export {};
