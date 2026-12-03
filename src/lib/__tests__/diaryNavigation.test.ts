import { todayRoute } from '../diaryNavigation';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins inspect route source files. */
const fs = require('node:fs') as { readFileSync(path: string, encoding: string): string };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

describe('diary return contract', () => {
  test('keeps the requested diary day and rejects malformed dates', () => {
    expect(todayRoute('2026-11-28')).toEqual({ pathname: '/today', params: { date: '2026-11-28' } });
    expect(todayRoute('private?token=1').pathname).toBe('/today');
    expect(todayRoute('private?token=1').params.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test.each(['food.tsx', 'plate.tsx', 'photo.tsx', 'voice.tsx', 'copy-meal.tsx', 'saved-meals.tsx'])(
    '%s returns a saved entry to its dated Today route',
    (file) => {
      const source = fs.readFileSync(path.join(process.cwd(), 'src', 'app', file), 'utf8');
      expect(source).toContain('router.dismissTo(todayRoute(');
      expect(source).not.toContain("router.dismissTo('/')");
    },
  );

  test('the Macros Hoy selector opens the explicit private Today route', () => {
    const source = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'areaHeader.tsx'), 'utf8');
    expect(source).toContain("next === 'today' ? '/today' : '/progress'");
  });

  test.each(['photo.tsx', 'voice.tsx'])(
    '%s keeps the exact newly inserted IDs for Undo',
    (file) => {
      const source = fs.readFileSync(path.join(process.cwd(), 'src', 'app', file), 'utf8');
      expect(source).toContain('const ids = await addEntries(');
      expect(source).toContain('setUndo({');
      expect(source).toContain('ids });');
    },
  );
});
