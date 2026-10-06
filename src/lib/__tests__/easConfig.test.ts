/// <reference types="jest" />
/*
 * Every build carries the server's address (eas.json), so the links to the privacy policy, terms and
 * support never come out broken in a store build because a variable was forgotten in EAS (review of the
 * 12 reasons Apple rejects an app, point 9; docs/TIENDAS.md).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const root = process.cwd();
const eas = JSON.parse(readFileSync(join(root, 'eas.json'), 'utf8')) as { build: Record<string, { env?: Record<string, string> }> };
const SERVER = 'https://come-feliz-server.marcosfeliz.workers.dev';

describe('eas.json', () => {
  it.each(Object.keys(eas.build))('the %s build points at the published server', (profile) => {
    expect(eas.build[profile].env?.EXPO_PUBLIC_API_URL).toBe(SERVER);
  });

  it('the address is the one in the publishing guide', () => {
    expect(readFileSync(join(root, 'docs', 'PUBLICAR.md'), 'utf8')).toContain(SERVER);
  });
});
