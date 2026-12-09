/** QA 55 (D): the body map uses the shared content column (750 dp on a tablet), not a maxWidth of its own. */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, e: string): string };
const path = require('node:path') as { join(...p: string[]): string };
declare const __dirname: string;

it('workout-map takes its column width from contentColumnMaxWidth', () => {
  const src = fs.readFileSync(path.join(__dirname, '../app/workout-map.tsx'), 'utf8');
  expect(src).toContain('contentColumnMaxWidth(width, true)');
  expect(src).not.toMatch(/maxWidth:\s*(wide \?|\d{3})/);
});
