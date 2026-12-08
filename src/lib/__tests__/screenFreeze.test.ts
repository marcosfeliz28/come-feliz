/// <reference types="jest" />
// eslint-disable-next-line @typescript-eslint/no-require-imports -- node built-ins (the app's tsconfig has no Node types)
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
// eslint-disable-next-line @typescript-eslint/no-require-imports -- node built-ins
const { join } = require('node:path') as { join(...p: string[]): string };
declare const __dirname: string;

/* L2-17: freezeOnBlur only behind its build flag, on both Stacks, never on the screens that keep a timer running. */

const root = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

describe('freezeOnBlur (L2-17)', () => {
  afterEach(() => {
    delete process.env.EXPO_PUBLIC_FREEZE_ON_BLUR;
    jest.resetModules();
  });

  it('is off by default and on only with EXPO_PUBLIC_FREEZE_ON_BLUR=1', () => {
    jest.isolateModules(() => {
      expect(jest.requireActual<typeof import('../screenFreeze')>('../screenFreeze').FREEZE_ON_BLUR).toBe(false);
    });
    process.env.EXPO_PUBLIC_FREEZE_ON_BLUR = '1';
    const info = jest.spyOn(console, 'info').mockImplementation(() => {});
    jest.isolateModules(() => {
      expect(jest.requireActual<typeof import('../screenFreeze')>('../screenFreeze').FREEZE_ON_BLUR).toBe(true);
    });
    expect(info).toHaveBeenCalledWith('[memoria] freezeOnBlur=1');
    info.mockRestore();
  });

  it('no eas.json profile turns it on (the PC builds the measurement APK with the variable set by hand)', () => {
    const eas = JSON.parse(read('eas.json')) as { build: Record<string, { env?: Record<string, string> }> };
    for (const build of Object.values(eas.build)) expect(build.env?.EXPO_PUBLIC_FREEZE_ON_BLUR).toBeUndefined();
  });

  it('both Stacks take the flag, and the timer screens are kept running', () => {
    const rootLayout = read('src/app/_layout.tsx');
    const tabs = read('src/app/(tabs)/_layout.tsx');
    expect(rootLayout).toContain('freezeOnBlur: FREEZE_ON_BLUR');
    expect(tabs).toContain('freezeOnBlur: FREEZE_ON_BLUR');
    const { KEEP_RUNNING_SCREENS } = jest.requireActual<typeof import('../screenFreeze')>('../screenFreeze');
    for (const name of KEEP_RUNNING_SCREENS) expect(rootLayout).toMatch(new RegExp(`<Stack\\.Screen name="${name}" options=\\{\\{[^}]*\\.\\.\\.KEEP_RUNNING`));
  });
});
