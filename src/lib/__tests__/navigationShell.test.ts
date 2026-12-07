import { AREA_ROUTES, areaEntry, backOrHome, goHome, handleAndroidBack, rootNavigatorKey, sanitizeReturnTo } from '../navigation';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins inspect the router entry source. */
const fs = require('node:fs') as { existsSync(path: string): boolean; readFileSync(path: string, encoding: string): string };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

describe('global Home navigation contract', () => {
  test('uses one unique slash route and keeps legacy Today on an explicit private path', () => {
    const app = path.join(process.cwd(), 'src/app');
    expect(fs.existsSync(path.join(app, 'index.tsx'))).toBe(true);
    expect(fs.existsSync(path.join(app, '(tabs)', 'index.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(app, '(tabs)', 'today.tsx'))).toBe(true);
  });

  test('visual preferences cannot reset route history through the navigator key', () => {
    const root = fs.readFileSync(path.join(process.cwd(), 'src/app/_layout.tsx'), 'utf8');
    expect(rootNavigatorKey('app-user-1')).toBe('app-user-1');
    expect(rootNavigatorKey(null)).toBe('no-session');
    expect(root).toContain('key={rootNavigatorKey(activeAppUserId)}');
    expect(root).not.toMatch(/key=.*textSize/);
    expect(root).not.toContain('takeStartRedirect');
  });

  test('an old startup preference never replaces the unique Home destination', () => {
    const store = fs.readFileSync(path.join(process.cwd(), 'src/store/app.ts'), 'utf8');
    const dismissTo = jest.fn();
    goHome({ dismissTo });
    expect(dismissTo).toHaveBeenCalledWith('/');
    expect(store).toContain("kvGet<unknown>('startTab')");
    expect(store).toContain("kvSet('startTab', startTab)");
  });

  test('a guest enters contextual setup without mounting the private area', () => {
    expect(areaEntry('movement', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: AREA_ROUTES.movement },
    });
  });

  test('a returning person enters the requested area directly', () => {
    expect(areaEntry('macros', true)).toBe('/macros');
    expect(areaEntry('plans', true)).toBe('/plans');
  });

  test('guest-safe areas do not force setup, while personal areas do', () => {
    expect(areaEntry('macros', false)).toBe('/macros');
    expect(areaEntry('plans', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: '/plans' },
    });
    expect(areaEntry('movement', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: '/training' },
    });
    expect(areaEntry('coach', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: '/coach' },
    });
  });

  test('the direct /macros deep link exists outside profile-protected routes', () => {
    const app = path.join(process.cwd(), 'src/app');
    const root = fs.readFileSync(path.join(app, '_layout.tsx'), 'utf8');
    const protectedBlocks = root.match(/<Stack\.Protected[\s\S]*?<\/Stack\.Protected>/g) ?? [];

    expect(fs.existsSync(path.join(app, 'macros.tsx'))).toBe(true);
    expect(protectedBlocks.length).toBeGreaterThan(0);
    expect(protectedBlocks.every((block) => !block.includes('<Stack.Screen name="macros"'))).toBe(true);
  });

  test('returnTo accepts only shell routes', () => {
    expect(sanitizeReturnTo('/log')).toBe('/log');
    expect(sanitizeReturnTo(['/training', '/plans'])).toBe('/training');
    expect(sanitizeReturnTo('/intake?serviceId=private')).toBe('/');
    expect(sanitizeReturnTo('https://example.com')).toBe('/');
    expect(sanitizeReturnTo(undefined)).toBe('/');
  });

  test('header Back uses history and otherwise replaces with Home', () => {
    const back = jest.fn();
    const replace = jest.fn();

    backOrHome({ canGoBack: () => true, back, replace });
    expect(back).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();

    backOrHome({ canGoBack: () => false, back, replace });
    expect(replace).toHaveBeenCalledWith('/');
  });

  test('Home dismisses the area stack to the unique root', () => {
    const dismissTo = jest.fn();
    goHome({ dismissTo });
    expect(dismissTo).toHaveBeenCalledWith('/');
  });

  test('Android Back falls back to Home only for a history-less deep link', () => {
    const replace = jest.fn();
    expect(handleAndroidBack('/today', { canGoBack: () => false, replace })).toBe(true);
    expect(replace).toHaveBeenCalledWith('/');

    replace.mockClear();
    expect(handleAndroidBack('/', { canGoBack: () => false, replace })).toBe(false);
    expect(handleAndroidBack('/today', { canGoBack: () => true, replace })).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
});
