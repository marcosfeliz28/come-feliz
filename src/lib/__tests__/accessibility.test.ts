/// <reference types="jest" />
/*
 * Improvement 29 (accessibility), checked on the source of every screen and component:
 *   - every pressable element tells screen readers what it is (accessibilityRole);
 *   - every text field has a name a screen reader can read (label or accessibilityLabel);
 *   - a button with no visible text has a name, every image says what it shows (or is decorative),
 *     and what screen readers say comes from the translations;
 *   - nothing turns off the phone's text size (allowFontScaling={false});
 * and the app's own text size setting scales every font size.
 * Static checks: they don't replace trying the app with TalkBack and VoiceOver (pending on phones).
 */
import { applyTextSize, BASE_FONT, font, TEXT_SCALES } from '../../theme';
import { sanitizeMode, sanitizeTextSize } from '../validate';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as {
  readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(p: string, enc: string): string;
};
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

// Jest runs from the project root.
const ROOT = path.join(process.cwd(), 'src');

function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : sources(full);
    return entry.name.endsWith('.tsx') ? [full] : [];
  });
}

/** The opening tags of `element` in a file (up to the `>` that closes it, skipping `{…}` and `=>`). */
function openingTags(text: string, element: string): { tag: string; line: number }[] {
  const out: { tag: string; line: number }[] = [];
  const re = new RegExp(`<${element}\\b`, 'g');
  for (let m = re.exec(text); m; m = re.exec(text)) {
    let depth = 0;
    let j = m.index + 1;
    for (; j < text.length; j++) {
      const ch = text[j];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      else if (ch === '>' && depth === 0 && text[j - 1] !== '=') break;
    }
    out.push({ tag: text.slice(m.index, j + 1), line: text.slice(0, m.index).split('\n').length });
  }
  return out;
}

const files = [...sources(path.join(ROOT, 'app')), ...sources(path.join(ROOT, 'components'))];

describe('accessibility of every screen and component (improvement 29)', () => {
  it('reads the app sources', () => {
    expect(files.length).toBeGreaterThan(30);
  });

  it('every pressable element has an accessibility role', () => {
    const missing: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const element of ['Pressable', 'TouchableOpacity', 'TouchableHighlight']) {
        for (const { tag, line } of openingTags(text, element)) {
          if (!tag.includes('accessibilityRole') && !tag.includes('accessible={false}')) missing.push(`${file}:${line}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('every text field has a name for screen readers', () => {
    const missing: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const { tag, line } of openingTags(text, 'Field')) {
        // A blank label (`label=" "`, used to line up two fields) is no name.
        if (!/\blabel=(?!" ")/.test(tag) && !tag.includes('accessibilityLabel')) missing.push(`${file}:${line}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('a button with no visible text has a name', () => {
    const missing: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const { tag, line } of openingTags(text, 'Pressable')) {
        if (tag.includes('accessibilityLabel') || tag.includes('accessible={false}')) continue;
        const start = text.indexOf(tag) + tag.length;
        // The body up to the matching </Pressable> (pressables can be nested).
        const re = /<Pressable\b|<\/Pressable>/g;
        re.lastIndex = start;
        let depth = 1;
        let end = start;
        for (let m = re.exec(text); m; m = re.exec(text)) {
          depth += m[0] === '</Pressable>' ? -1 : 1;
          if (depth === 0) {
            end = m.index;
            break;
          }
        }
        if (!tag.endsWith('/>') && !/<Text\b|<Small\b|\btitle=|\blabel=/.test(text.slice(start, end))) missing.push(`${file}:${line}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every image says what it shows, or is marked as decorative', () => {
    const missing: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      // ScreenImage (src/components/ScreenImage.tsx) is the same Image, drawn only while visible; its own forwarding
      // <Image {...props} /> passes the caller's props, which are checked here at each <ScreenImage>.
      for (const { tag, line } of [...openingTags(text, 'Image'), ...openingTags(text, 'ScreenImage')]) {
        if (file.endsWith('ScreenImage.tsx') && tag === '<Image {...props} />') continue;
        const named = /\baccessible\b(?!=\{false\})/.test(tag) && tag.includes('accessibilityLabel');
        if (!named && !tag.includes('accessible={false}')) missing.push(`${file}:${line}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('what screen readers say is translated, not written in the code', () => {
    const literal: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const m of text.matchAll(/accessibility(?:Label|Hint)="[^"]*"/g)) literal.push(`${file}: ${m[0]}`);
      for (const { tag, line } of openingTags(text, 'IconButton')) if (/\blabel="/.test(tag)) literal.push(`${file}:${line}`);
    }
    expect(literal).toEqual([]);
  });

  it('nothing turns off the phone’s text size', () => {
    const offenders = files.filter((file) => /allowFontScaling=\{false\}/.test(fs.readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});

describe('the app’s text size setting', () => {
  afterEach(() => applyTextSize('normal'));

  it('scales every font size and goes back to normal', () => {
    applyTextSize('normal');
    const normal = { ...font };
    // `display` is the serif of the editorial titles (a font name, not a size): the scale never touches it.
    const { display, ...sizes } = normal;
    expect(typeof display).toBe('string');
    // Typography system approved by the owner (Dec 2026, docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.3): factors of «Normal», each
    // `font.*` key an alias of a role (caption 12, body-small 12, body 13, subtitle 14, title 18, h2 21, num-lg 25), with floors.
    expect(TEXT_SCALES).toEqual({ small: 0.93, normal: 1, large: 1.2, xlarge: 1.35 });
    expect(BASE_FONT).toEqual({ meta: 12, small: 12, body: 13, large: 14, title: 18, page: 21, hero: 25 });
    expect(sizes).toEqual(BASE_FONT);
    const floors: Record<keyof typeof sizes, number> = { meta: 12, small: 12, body: 12, large: 13, title: 0, page: 0, hero: 0 };
    for (const scale of ['small', 'large', 'xlarge'] as const) {
      applyTextSize(scale);
      for (const key of Object.keys(sizes) as (keyof typeof sizes)[]) expect(font[key]).toBe(Math.max(floors[key], Math.round(BASE_FONT[key] * TEXT_SCALES[scale])));
    }
    applyTextSize('small');
    expect(font.meta).toBe(12);
    expect(font.small).toBe(12);
    applyTextSize('small');
    expect(font.body).toBe(12);
    applyTextSize('large');
    expect(font.body).toBe(16);
    applyTextSize('xlarge');
    expect(font.body).toBe(18);
    expect(font.display).toBe(display);
    applyTextSize('normal');
    expect(font).toEqual(normal);
  });

  it('the fonts start at Normal before the setting is applied', () => {
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const fresh = require('../../theme') as typeof import('../../theme');
      expect(fresh.font.body).toBe(13);
      expect(fresh.TEXT_SCALES.normal).toBe(1);
    });
  });

  it('stored values are checked: anything unknown is the default', () => {
    expect(sanitizeTextSize('small')).toBe('small');
    expect(sanitizeTextSize('large')).toBe('large');
    expect(sanitizeTextSize('huge')).toBe('normal');
    expect(sanitizeMode('advanced')).toBe('advanced');
    expect(sanitizeMode('pro')).toBe('simple');
    expect(sanitizeMode(undefined)).toBe('simple');
  });
});
