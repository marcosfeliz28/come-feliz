/** QA 55 (D): the body map uses the shared content column (750 dp on a tablet), not a maxWidth of its own. */
import { readFileSync } from 'fs';
import { join } from 'path';

it('workout-map takes its column width from contentColumnMaxWidth', () => {
  const src = readFileSync(join(__dirname, '../app/workout-map.tsx'), 'utf8');
  expect(src).toContain('contentColumnMaxWidth(width, true)');
  expect(src).not.toMatch(/maxWidth:\s*(wide \?|\d{3})/);
});
