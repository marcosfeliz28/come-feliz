/// <reference types="jest" />
/*
 * Leftover voice notes swept at app start (src/lib/chatAudioSweep.ts, audit of 7 December 2026, F2): only files with the
 * exact names the chat and the recorder use, only when older than a few minutes, never the folders or other files.
 */
import { CHAT_AUDIO_STALE_MS, isStaleChatAudio, sweepChatAudioLeftovers } from '../chatAudioSweep';

type Entry = { name: string; modificationTime: number | null; deleted: boolean };
const mockFolders = new Map<string, Entry[]>();

jest.mock('expo-file-system', () => {
  class MockFile {
    readonly entry: { name: string; modificationTime: number | null; deleted: boolean };
    constructor(mockEntry: { name: string; modificationTime: number | null; deleted: boolean }) {
      this.entry = mockEntry;
    }
    get name() {
      return this.entry.name;
    }
    get modificationTime() {
      return this.entry.modificationTime;
    }
    delete() {
      if (this.entry.name.includes('locked')) throw new Error('busy');
      this.entry.deleted = true;
    }
  }
  class MockDirectory {
    readonly path: string;
    constructor(...parts: (string | MockDirectory)[]) {
      this.path = parts.map((p) => (typeof p === 'string' ? p : p.path)).join('/');
    }
    get exists() {
      return mockFolders.has(this.path);
    }
    list() {
      return [...(mockFolders.get(this.path) ?? []).map((e) => new MockFile(e)), new MockDirectory(this.path, 'sub')];
    }
  }
  return { File: MockFile, Directory: MockDirectory, Paths: { cache: new MockDirectory('cache') } };
});

const NOW = 1_800_000_000_000;
const old = NOW - CHAT_AUDIO_STALE_MS - 1;
const fresh = NOW - 1000;

describe('isStaleChatAudio', () => {
  it('matches only the chat and recorder names in their own folders', () => {
    expect(isStaleChatAudio('come-feliz-chat-abc123def.m4a', 'root', old, NOW)).toBe(true);
    expect(isStaleChatAudio('come-feliz-chat-abc123def.m4a', 'recorder', old, NOW)).toBe(false);
    expect(isStaleChatAudio('recording-3F2504E0-4F89-11D3-9A0C-0305E82C3301.m4a', 'recorder', old, NOW)).toBe(true);
    expect(isStaleChatAudio('recording-3f2504e0-4f89-11d3-9a0c-0305e82c3301.m4a', 'root', old, NOW)).toBe(false);
    for (const other of ['come-feliz-chat-x.m4a', 'come-feliz-chat-abc123def.pdf', 'backup.json', 'come-feliz-chat-abc123def.m4a.tmp']) {
      expect(isStaleChatAudio(other, 'root', old, NOW)).toBe(false);
    }
  });

  it('leaves files younger than a few minutes; an unknown age counts as old (start only)', () => {
    expect(isStaleChatAudio('come-feliz-chat-abc123def.m4a', 'root', fresh, NOW)).toBe(false);
    expect(isStaleChatAudio('come-feliz-chat-abc123def.m4a', 'root', null, NOW)).toBe(true);
  });
});

describe('sweepChatAudioLeftovers', () => {
  it('deletes the stale clips in the cache root and in both recorder folders, nothing else', () => {
    const entry = (name: string, modificationTime: number | null = old): Entry => ({ name, modificationTime, deleted: false });
    const root = [entry('come-feliz-chat-aaaaaa1.m4a'), entry('come-feliz-chat-bbbbbb2.m4a', fresh), entry('exports.json'), entry('come-feliz-chat-locked1.m4a')];
    const android = [entry('recording-0b1c2d3e-aaaa-bbbb-cccc-0123456789ab.m4a'), entry('notes.txt')];
    const ios = [entry('recording-0B1C2D3E-AAAA-BBBB-CCCC-0123456789AB.m4a', fresh)];
    mockFolders.set('cache', root);
    mockFolders.set('cache/Audio', android);
    mockFolders.set('cache/ExpoAudio', ios);
    expect(sweepChatAudioLeftovers(NOW)).toBe(2);
    expect(root.map((e) => e.deleted)).toEqual([true, false, false, false]);
    expect(android.map((e) => e.deleted)).toEqual([true, false]);
    expect(ios[0]!.deleted).toBe(false);
  });

  it('never throws, even without the folders', () => {
    mockFolders.clear();
    expect(sweepChatAudioLeftovers(NOW)).toBe(0);
  });
});
