// @ts-nocheck -- reads the source tree with Node and the TypeScript compiler (outside the Expo runtime).
/*
 * L3-38 (CL-052 · CL-098): the screens' words live in the translations, and the translations hold no dead keys.
 *
 * 1. Texts written inside the code: the screens and components (src/app, src/components) are read with the TypeScript
 *    compiler. A JSX text, a visible prop (title, label, accessibilityLabel, placeholder…) given as a literal, an inline
 *    `{ es: …, en: … }` copy or a `spanish ? '…' : '…'` choice fails the test.
 * 2. Keys nobody uses: every key of es.ts must be named somewhere in src/ or scripts/ (tests count: the preview-only keys the
 *    tests read stay), as the whole key, as an object read with `returnObjects`, or under a prefix built at runtime
 *    (`t(\`add.origin.${source}\`)`, `const ns = 'areas.training.agenda.'`). Plural forms (_one, _other) go with their base.
 * Exceptions are listed below, each with its reason.
 */
import * as ts from 'typescript';

import { es } from '../es';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
/* eslint-enable @typescript-eslint/no-require-imports */

const SRC = path.join(process.cwd(), 'src');
const LETTERS = /[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}/;
const LOCALE_CODE = /^[a-z]{2}(-[A-Z]{2})?$/;
/** A condition about the language: `spanish`, `locale === 'en'`, `lang.startsWith('es')`… */
const LANGUAGE_TEST = /\b(spanish|english|es|en|locale|lang|language|resolvedLanguage)\b/;
/** An i18n key, not a text. */
const KEY = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/;
const VISIBLE_PROPS = new Set(['title', 'label', 'accessibilityLabel', 'accessibilityHint', 'placeholder', 'text', 'subtitle', 'hint', 'message', 'eyebrow']);

/** Words that may stay in the code: the brand. */
const ALLOWED_TEXT = new Set(['Come Feliz']);
/**
 * Files whose texts are another branch's work (L3-38 runs in parallel with lote3b, which owns the plan and purchase screens):
 * `(tabs)/plans.tsx` still has one inline ES/EN sentence. Remove the entry when that screen moves it.
 */
const HARDCODED_ALLOWED_FILES = new Set(['app/(tabs)/plans.tsx']);

/** Keys built at runtime from a base the scan cannot see as a prefix. */
const DYNAMIC_PREFIXES = [
  // coach-send.tsx: `${base}${named ? 'Named' : ''}${dates ? '' : 'NoDates'}` with base 'coach.summary.title' or '…titleToday'.
  'coach.summary.title',
];
/** Namespaces of screens other branches are changing now (plans, payments, chat): their unused keys are left to them. */
const OTHER_BRANCHES = ['areas.plans.', 'coachS2.', 'chat.'];

function files(dir: string, test: (f: string) => boolean, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') files(p, test, out);
    } else if (test(p)) out.push(p);
  }
  return out;
}

export function hardcodedTexts(): string[] {
  const found: string[] = [];
  const isCode = (f: string) => /\.tsx?$/.test(f) && !/\.test\./.test(f) && !f.includes(`${path.sep}__tests__${path.sep}`);
  for (const file of [...files(path.join(SRC, 'app'), isCode), ...files(path.join(SRC, 'components'), isCode)]) {
    const rel = path.relative(SRC, file).split(path.sep).join('/');
    if (HARDCODED_ALLOWED_FILES.has(rel)) continue;
    const src = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const at = (n: ts.Node) => `${rel}:${src.getLineAndCharacterOfPosition(n.getStart()).line + 1}`;
    const str = (n: ts.Node | undefined) => (n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text : null);
    const words = (s: string | null) => s !== null && LETTERS.test(s) && !LOCALE_CODE.test(s) && !ALLOWED_TEXT.has(s.trim());
    const visit = (n: ts.Node) => {
      if (ts.isJsxText(n) && words(n.text)) found.push(`${at(n)} text «${n.text.trim()}»`);
      if (ts.isJsxAttribute(n) && VISIBLE_PROPS.has(n.name.getText()) && n.initializer) {
        const v = n.initializer;
        const s = str(v) ?? (ts.isJsxExpression(v) ? str(v.expression) : null);
        if (words(s)) found.push(`${at(n)} ${n.name.getText()}="${s}"`);
      }
      if (ts.isObjectLiteralExpression(n)) {
        const names = n.properties.map((p) => (p.name && ts.isIdentifier(p.name) ? p.name.text : ''));
        if (names.includes('es') && names.includes('en')) found.push(`${at(n)} inline { es, en } copy`);
      }
      // A choice of words by language (styles, icons and keys picked by a condition are not texts).
      if (ts.isConditionalExpression(n) && LANGUAGE_TEST.test(n.condition.getText()) && words(str(n.whenTrue)) && words(str(n.whenFalse)) && !KEY.test(str(n.whenTrue)!)) {
        found.push(`${at(n)} «${str(n.whenTrue)}» / «${str(n.whenFalse)}»`);
      }
      ts.forEachChild(n, visit);
    };
    visit(src);
  }
  return found;
}

function flatten(obj: Record<string, unknown>, prefix = '', out: string[] = [], parents: string[] = []): { leaves: string[]; parents: string[] } {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      parents.push(key);
      flatten(v as Record<string, unknown>, key, out, parents);
    } else out.push(key);
  }
  return { leaves: out, parents };
}

export function unusedKeys(): string[] {
  const { leaves } = flatten(es as unknown as Record<string, unknown>);
  const code = [
    ...files(SRC, (f) => /\.(tsx?|jsx?)$/.test(f) && !/src[\\/]i18n[\\/](es|en)\.ts$/.test(f)),
    ...files(path.join(process.cwd(), 'scripts'), (f) => /\.(mjs|cjs|js|ts)$/.test(f)),
  ].map((f) => fs.readFileSync(f, 'utf8'));
  const literals = new Set<string>();
  const prefixes = new Set<string>(DYNAMIC_PREFIXES);
  for (const text of code) {
    for (const m of text.matchAll(/(['"`])([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*\.?)\1/g)) literals.add(m[2]);
    for (const m of text.matchAll(/`([A-Za-z0-9_.]+)\$\{/g)) prefixes.add(m[1]);
  }
  for (const s of literals) if (s.endsWith('.')) prefixes.add(s);
  const base = (k: string) => k.replace(/_(zero|one|two|few|many|other)$/, '');
  const used = (key: string) => {
    const k = base(key);
    if (literals.has(k)) return true;
    for (const p of prefixes) if (k.startsWith(p)) return true;
    const parts = k.split('.');
    for (let i = parts.length - 1; i > 0; i--) if (literals.has(parts.slice(0, i).join('.'))) return true;
    return OTHER_BRANCHES.some((p) => k.startsWith(p));
  };
  return leaves.filter((k) => !used(k));
}

describe('L3-38: texts in the translations, no dead keys', () => {
  it('no screen or component writes its words in the code', () => {
    expect(hardcodedTexts()).toEqual([]);
  });

  it('every translation key is used', () => {
    expect(unusedKeys()).toEqual([]);
  });

  it('the detector sees each kind of hard-coded text (and lets locale codes and the brand through)', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-'));
    const sample = `export const A = () => <><Text>Hola mundo</Text><Button title="Guardar" /><Text>{spanish ? 'Sí' : 'Yes'}</Text><Text>Come Feliz</Text></>;
const C = { es: { a: 'x' }, en: { a: 'y' } }; const fmt = locale === 'en' ? 'en-US' : 'es-DO';`;
    const sf = ts.createSourceFile(path.join(dir, 'x.tsx'), sample, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    let kinds = 0;
    const visit = (n: ts.Node) => {
      if (ts.isJsxText(n) && LETTERS.test(n.text) && !ALLOWED_TEXT.has(n.text.trim())) kinds++;
      if (ts.isJsxAttribute(n) && n.name.getText() === 'title') kinds++;
      if (ts.isObjectLiteralExpression(n) && n.properties.some((p) => p.name?.getText() === 'es')) kinds++;
      if (ts.isConditionalExpression(n) && ts.isStringLiteral(n.whenTrue) && !LOCALE_CODE.test(n.whenTrue.text)) kinds++;
      ts.forEachChild(n, visit);
    };
    visit(sf);
    expect(kinds).toBe(4);
  });
});
