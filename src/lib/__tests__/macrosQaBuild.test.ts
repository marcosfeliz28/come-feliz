/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- isolated build-time config checks */
const { readFileSync } = require('node:fs') as { readFileSync(path: string, encoding: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const keys = [
  'EXPO_PUBLIC_QA_MACROS_ADVANCED',
  'EXPO_PUBLIC_API_URL',
  'EXPO_PUBLIC_REVENUECAT_IOS_KEY',
  'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY',
  'EXPO_PUBLIC_PLANS_PREVIEW',
  'EXPO_PUBLIC_CHAT_ENABLED',
  'EXPO_PUBLIC_INCLUDE_REPDB',
] as const;

function enabledWith(env: Record<string, string | undefined>): boolean {
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) delete process.env[key];
  for (const [key, value] of Object.entries(env)) {
    if (value !== undefined) process.env[key] = value;
  }
  try {
    let enabled = false;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      enabled = Boolean((require('../../config') as { FEATURES: { qaMacrosAdvanced: boolean } }).FEATURES.qaMacrosAdvanced);
    });
    return enabled;
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

describe('offline QA-only Macros Advanced capability', () => {
  const eas = JSON.parse(readFileSync(join(process.cwd(), 'eas.json'), 'utf8')) as {
    build: Record<string, { env?: Record<string, string> }>;
  };

  it('is enabled only by the fully offline qa profile', () => {
    expect(enabledWith(eas.build.qa.env ?? {})).toBe(true);
    for (const profile of ['development', 'preview', 'production']) {
      expect(enabledWith(eas.build[profile].env ?? {})).toBe(false);
    }
  });

  it.each([
    ['public flag alone', { EXPO_PUBLIC_QA_MACROS_ADVANCED: '1' }],
    ['network API', { ...(eas.build.qa.env ?? {}), EXPO_PUBLIC_API_URL: 'https://example.invalid' }],
    ['iOS store key', { ...(eas.build.qa.env ?? {}), EXPO_PUBLIC_REVENUECAT_IOS_KEY: 'store-key' }],
    ['Android store key', { ...(eas.build.qa.env ?? {}), EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: 'store-key' }],
    ['plans preview', { ...(eas.build.qa.env ?? {}), EXPO_PUBLIC_PLANS_PREVIEW: '1' }],
    ['coach chat', { ...(eas.build.qa.env ?? {}), EXPO_PUBLIC_CHAT_ENABLED: '1' }],
    ['RepDB preview', { ...(eas.build.qa.env ?? {}), EXPO_PUBLIC_INCLUDE_REPDB: '1' }],
  ])('stays off with %s', (_label, env) => {
    expect(enabledWith(env)).toBe(false);
  });
});
