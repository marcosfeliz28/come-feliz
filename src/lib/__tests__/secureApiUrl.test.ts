/// <reference types="jest" />
/*
 * The server address is used only when it is https:// (audit of 7 December 2026, notes): anything else turns the
 * server off in the app, exactly as a build without an address.
 */
import { secureApiUrl } from '../../config';

describe('secureApiUrl', () => {
  it('keeps an https address, without the trailing slash', () => {
    expect(secureApiUrl('https://come-feliz-server.marcosfeliz.workers.dev/')).toBe('https://come-feliz-server.marcosfeliz.workers.dev');
    expect(secureApiUrl(' https://example.test:8443/api ')).toBe('https://example.test:8443/api');
  });

  it('empty stays empty (no server)', () => {
    expect(secureApiUrl('')).toBe('');
    expect(secureApiUrl(undefined)).toBe('');
  });

  it('anything that is not https becomes empty', () => {
    for (const bad of ['http://example.test', 'HTTP://example.test', 'ftp://example.test', 'example.test', 'https://', 'https://user:pw@example.test', 'https://exa mple.test', 'https://example.test?x=1', 'javascript:alert(1)']) {
      expect(secureApiUrl(bad)).toBe('');
    }
  });
});
