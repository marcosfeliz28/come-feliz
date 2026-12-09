/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
/*
 * QA 52 (c20): React Native warned 85 times «".5" is not a valid number or percentage string». react-native-svg reads a
 * gradient stop's `offset` with /^([+-]?\d+(?:\.\d+)?…)(%?)$/, which needs a digit before the point: «.5» is refused
 * (and drawn as 0), «0.5» is fine. No source file may write an offset (JSX or SVG text) without that digit.
 */
const fs = require('node:fs') as { readFileSync(p: string, e: string): string; readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[] };
const path = require('node:path') as { join(...p: string[]): string };
declare const __dirname: string;

const SRC = path.join(__dirname, '../..');

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : sourceFiles(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

/** The same test react-native-svg applies to a stop offset (src/lib/extract/extractGradient.ts). */
const SVG_PERCENT = /^([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(%?)$/;

describe('SVG gradient offsets', () => {
  it('every offset written in the app is a number react-native-svg accepts', () => {
    const bad: string[] = [];
    for (const file of sourceFiles(SRC)) {
      const text = fs.readFileSync(file, 'utf8');
      for (const match of text.matchAll(/\boffset=["']([^"'{}$]*)["']/g)) {
        if (!SVG_PERCENT.test(match[1]!)) bad.push(`${file.slice(SRC.length + 1)}: offset="${match[1]}"`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the rule itself refuses «.5» and accepts «0.5» and «50%»', () => {
    expect(SVG_PERCENT.test('.5')).toBe(false);
    expect(SVG_PERCENT.test('0.5')).toBe(true);
    expect(SVG_PERCENT.test('50%')).toBe(true);
  });
});
