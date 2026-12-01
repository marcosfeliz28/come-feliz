#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { supplementPhotoRightsBlock } from './supplement-photo-rights.mjs';

if (process.argv.includes('--eas-production-only') && process.env.EAS_BUILD_PROFILE !== 'production') {
  console.log(`Skipping production photo-rights gate for EAS profile ${process.env.EAS_BUILD_PROFILE ?? '(unset)'}.`);
  process.exit(0);
}

const root = fileURLToPath(new URL('..', import.meta.url));
const reason = supplementPhotoRightsBlock(root);
if (reason) {
  console.error(`BLOCKED: ${reason} Obtain written permission covering the exact image files or replace them with cleared assets before a store build.`);
  process.exit(3);
}
console.log('OK: supplement photo reuse rights cover all shipped category image files.');
