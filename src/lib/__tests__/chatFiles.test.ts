/// <reference types="jest" />
import { Platform } from 'react-native';

import { clearChatPdfCache, viewChatPdf } from '../chatFiles';
import { LAUNCH_DELAY_MS } from '../heavyMedia';

/*
 * The decrypted PDF kept for the system viewer (src/lib/chatFiles.ts, audit S03): deleted when the share ends, not
 * touched by a clean-up while it is still being handed over, swept at the next start. expo-file-system and
 * expo-sharing are native, so they are faked in memory with a synthetic PDF.
 */
const mockFiles = new Map<string, Uint8Array>();
const mockDirs = new Set<string>();
let mockShare: (uri: string) => Promise<void> = async () => undefined;

jest.mock('expo-file-system', () => {
  const join = (a: string | { uri: string }, b?: string) => `${typeof a === 'string' ? a : a.uri}${b ? `/${b}` : ''}`;
  class Directory {
    uri: string;
    constructor(a: string | { uri: string }, b?: string) {
      this.uri = join(a, b);
    }
    get exists() {
      return mockDirs.has(this.uri);
    }
    create() {
      mockDirs.add(this.uri);
    }
    delete() {
      mockDirs.delete(this.uri);
      for (const k of [...mockFiles.keys()]) if (k.startsWith(`${this.uri}/`)) mockFiles.delete(k);
    }
  }
  class File {
    uri: string;
    constructor(a: string | { uri: string }, b?: string) {
      this.uri = join(a, b);
    }
    get exists() {
      return mockFiles.has(this.uri);
    }
    create() {
      mockFiles.set(this.uri, new Uint8Array());
    }
    write(bytes: Uint8Array) {
      mockFiles.set(this.uri, bytes);
    }
    delete() {
      mockFiles.delete(this.uri);
    }
  }
  return { Directory, File, Paths: { cache: { uri: 'file:///cache' } } };
});
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn((uri: string) => mockShare(uri)),
}));

const PDF = new TextEncoder().encode('%PDF-1.4 synthetic');
const cached = () => [...mockFiles.keys()].filter((k) => k.startsWith('file:///cache/chat-pdf/'));

beforeEach(() => {
  mockFiles.clear();
  mockDirs.clear();
  mockShare = async () => undefined;
  jest.replaceProperty(Platform, 'OS', 'ios');
});
afterEach(() => jest.restoreAllMocks());

describe('decrypted PDF in the cache', () => {
  it('is deleted as soon as the share/preview finishes', async () => {
    let during: string[] = [];
    mockShare = async () => {
      during = cached();
    };
    expect(await viewChatPdf('dieta.pdf', PDF, 'Tu dieta')).toBe('ok');
    expect(during).toHaveLength(1); // it existed while the viewer had it
    expect(cached()).toEqual([]);
  });

  it('is deleted even if the share fails', async () => {
    mockShare = async () => {
      throw new Error('share failed');
    };
    await expect(viewChatPdf('dieta.pdf', PDF, 'Tu dieta')).rejects.toThrow('share failed');
    expect(cached()).toEqual([]);
  });

  it('a clean-up asked while the file is still being handed over waits for it (Android keeps the file until then)', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    let release: () => void = () => undefined;
    mockShare = () => new Promise<void>((resolve) => (release = resolve));
    const open = viewChatPdf('dieta.pdf', PDF, 'Tu dieta');
    // On Android the share sheet opens once the app's images are let go (src/lib/heavyMedia.ts, LAUNCH_DELAY_MS).
    await new Promise((r) => setTimeout(r, LAUNCH_DELAY_MS + 20));
    expect(cached()).toHaveLength(1);
    clearChatPdfCache(); // leaving the chat meanwhile
    expect(cached()).toHaveLength(1); // not removed under the viewer
    release();
    await open;
    expect(cached()).toEqual([]); // removed once it ended
  });

  it('the start-of-app sweep removes anything left behind', () => {
    mockDirs.add('file:///cache/chat-pdf');
    mockFiles.set('file:///cache/chat-pdf/old.pdf', PDF);
    clearChatPdfCache();
    expect(cached()).toEqual([]);
  });

  it('nothing is written when the phone cannot open files', async () => {
    const Sharing = jest.requireMock('expo-sharing') as { isAvailableAsync: jest.Mock };
    Sharing.isAvailableAsync.mockResolvedValueOnce(false);
    expect(await viewChatPdf('dieta.pdf', PDF, 'Tu dieta')).toBe('unavailable');
    expect(cached()).toEqual([]);
    expect(mockDirs.size).toBe(0);
  });
});
