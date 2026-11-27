/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readdirSync, readFileSync, statSync } = require('node:fs') as {
  readdirSync(p: string): string[];
  readFileSync(p: string, enc: string): string;
  statSync(p: string): { isDirectory(): boolean };
};
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const APP_DIR = join(process.cwd(), 'src', 'app');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name: string) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === '__tests__' ? [] : files(p);
    return p.endsWith('.tsx') ? [p] : [];
  });
}

const hasExact = (tree: unknown, key: string) =>
  key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), tree) !== undefined;

// i18next plurals live under key_one / key_other.
const has = (tree: unknown, key: string) => hasExact(tree, key) || hasExact(tree, `${key}_one`) || hasExact(tree, `${key}_other`);

describe('screens: every literal t() key exists in es and en', () => {
  const missing: string[] = [];
  for (const file of files(APP_DIR)) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/\bt\(\s*'([A-Za-z0-9_.]+)'/g)) {
      if (!has(es, m[1]) || !has(en, m[1])) missing.push(`${file.slice(APP_DIR.length + 1)}: ${m[1]}`);
    }
  }
  it('has no missing keys', () => {
    expect(missing).toEqual([]);
  });
});
