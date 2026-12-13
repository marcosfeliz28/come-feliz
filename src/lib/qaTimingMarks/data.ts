// QA timing: closes the «data» import group of src/app/supplements.tsx (see ../qaTiming.ts). Empty unless the QA flag is on.
if (process.env.EXPO_PUBLIC_QA_TIMINGS === '1') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- guarded so store bundles leave qaTiming out
  (require('../qaTiming') as typeof import('../qaTiming')).markImport('data');
}
export {};
