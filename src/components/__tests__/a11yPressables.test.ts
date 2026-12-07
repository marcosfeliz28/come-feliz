/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readdirSync, readFileSync } = require('node:fs') as { readdirSync(p: string): string[]; readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

/** Source-level guard: every Pressable has a role (or is hidden from assistive tech on purpose),
 *  every Image is labelled or hidden. */
const dir = join(process.cwd(), 'src', 'components');

function openingTags(src: string, name: string): { tag: string; line: number }[] {
  const out: { tag: string; line: number }[] = [];
  const re = new RegExp(`<${name}\\b`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length;
    let depth = 0;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      else if (ch === '>' && depth === 0 && src[i - 1] !== '=') break;
    }
    out.push({ tag: src.slice(m.index, i), line: src.slice(0, m.index).split('\n').length });
  }
  return out;
}

describe('accessibility of components', () => {
  const files = readdirSync(dir).filter((f: string) => f.endsWith('.tsx'));

  it('every Pressable has an accessibilityRole or is deliberately hidden', () => {
    const bad: string[] = [];
    for (const f of files) {
      for (const { tag, line } of openingTags(readFileSync(join(dir, f), 'utf8'), 'Pressable')) {
        if (!/accessibilityRole/.test(tag) && !/accessible=\{false\}/.test(tag)) bad.push(`${f}:${line}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every Image is labelled or hidden from assistive tech', () => {
    const bad: string[] = [];
    for (const f of files) {
      const src = readFileSync(join(dir, f), 'utf8');
      // ScreenImage forwards the caller's props to Image; the callers' <ScreenImage> tags are checked instead.
      for (const { tag, line } of [...openingTags(src, 'Image'), ...openingTags(src, 'ScreenImage')]) {
        if (f === 'ScreenImage.tsx' && tag === '<Image {...props} /') continue;
        if (!/accessible=\{false\}|accessibilityLabel|importantForAccessibility/.test(tag)) bad.push(`${f}:${line}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
