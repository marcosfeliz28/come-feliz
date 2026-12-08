/// <reference types="jest" />
/*
 * Audit of 8 Dec 2026, A15: the QA app has no server address on purpose, and its 9 legal links (Soporte, Privacidad, Términos,
 * Fuentes, Borrar cuenta in Ajustes, Privacy info and Premium) said «No se pudo abrir la página». The legal pages are public,
 * so they now have their own base address: the server's when the build has one (as before), the published server otherwise.
 */
import { legalBaseUrl, legalUrls, PUBLISHED_SERVER_URL } from '../../config';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

type ConfigModule = typeof import('../../config');

function configWith(apiUrl: string): ConfigModule {
  const previous = process.env.EXPO_PUBLIC_API_URL;
  process.env.EXPO_PUBLIC_API_URL = apiUrl;
  try {
    let config!: ConfigModule;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      config = require('../../config') as ConfigModule;
    });
    return config;
  } finally {
    if (previous === undefined) delete process.env.EXPO_PUBLIC_API_URL;
    else process.env.EXPO_PUBLIC_API_URL = previous;
  }
}

const PAGES = ['privacy', 'terms', 'support', 'data', 'deleteAccount'] as const;

describe('legal page addresses', () => {
  it('the fallback is the published server of eas.json (store, preview and development builds)', () => {
    const eas = JSON.parse(readFileSync(join(process.cwd(), 'eas.json'), 'utf8')) as { build: Record<string, { env?: Record<string, string> }> };
    expect(eas.build.production.env?.EXPO_PUBLIC_API_URL).toBe(PUBLISHED_SERVER_URL);
  });

  it('with a server address, the pages come from it, exactly as before', () => {
    expect(legalBaseUrl('https://example.test')).toBe('https://example.test');
    const config = configWith(PUBLISHED_SERVER_URL);
    expect(config.API_URL).toBe(PUBLISHED_SERVER_URL);
    expect(config.LEGAL_URLS.privacy('es')).toBe(`${PUBLISHED_SERVER_URL}/privacy`);
    expect(config.LEGAL_URLS.terms('en')).toBe(`${PUBLISHED_SERVER_URL}/terms?lang=en`);
    expect(config.LEGAL_URLS.support('es')).toBe(`${PUBLISHED_SERVER_URL}/support`);
    expect(config.LEGAL_URLS.data('en')).toBe(`${PUBLISHED_SERVER_URL}/data?lang=en`);
    expect(config.LEGAL_URLS.deleteAccount('es')).toBe(`${PUBLISHED_SERVER_URL}/delete-account`);
  });

  it('without a server address (the QA app), every page still opens over https, and the app still makes no server calls', () => {
    const config = configWith('');
    expect(config.API_URL).toBe('');
    for (const page of PAGES) {
      for (const lang of ['es', 'en']) expect(config.LEGAL_URLS[page](lang)).toMatch(/^https:\/\/[^/]+\/[a-z-]+(\?lang=en)?$/);
    }
    expect(config.LEGAL_URLS.privacy('es')).toBe(`${PUBLISHED_SERVER_URL}/privacy`);
  });

  it('builds each page from any base', () => {
    const urls = legalUrls('https://example.test');
    expect(PAGES.map((p) => urls[p]('en'))).toEqual([
      'https://example.test/privacy?lang=en',
      'https://example.test/terms?lang=en',
      'https://example.test/support?lang=en',
      'https://example.test/data?lang=en',
      'https://example.test/delete-account?lang=en',
    ]);
  });
});

describe('openPage with the QA addresses', () => {
  it('opens the browser instead of the «No se pudo abrir la página» alert', async () => {
    const config = configWith('');
    const openBrowserAsync = jest.fn(async () => ({ type: 'opened' }));
    const alert = jest.fn();
    let openPage!: (url: string) => Promise<void>;
    jest.isolateModules(() => {
      jest.doMock('expo-web-browser', () => ({ openBrowserAsync }));
      jest.doMock('react-native', () => ({ Alert: { alert }, Linking: { openURL: jest.fn() }, Platform: { OS: 'android', select: (o: Record<string, unknown>) => o.android ?? o.default } }));
      jest.doMock('../../i18n', () => ({ __esModule: true, default: { t: (k: string) => k } }));
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      openPage = (require('../links') as typeof import('../links')).openPage;
    });
    for (const page of PAGES) await openPage(config.LEGAL_URLS[page]('es'));
    expect(alert).not.toHaveBeenCalled();
    expect(openBrowserAsync).toHaveBeenCalledTimes(PAGES.length);
  });
});
