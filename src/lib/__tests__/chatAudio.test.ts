/// <reference types="jest" />
/*
 * The voice notes of the chat (src/lib/chatAudio.ts). expo-audio and expo-file-system are native, so they are mocked
 * here (the same way as the other native modules in this folder). The arithmetic and names are checked directly; the
 * playback test checks that the temporary file is written, played and deleted.
 */
import { createAudioPlayer, getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';

import { AUDIO_MAX_BYTES, AUDIO_MAX_SECONDS } from '../chatPayload';
import {
  askMicrophone,
  checkRecording,
  CHAT_RECORDING,
  playChatAudio,
  RECORD_LIMIT_SECONDS,
  reachedLimit,
  secondsElapsed,
  secondsLeft,
  stopChatAudio,
  tempAudioName,
} from '../chatAudio';

const mockFiles = new Map<string, Uint8Array>();

jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      const [first, second] = parts;
      this.uri = typeof second === 'string' ? `${typeof first === 'string' ? first : first!.uri}/${second}` : (first as string);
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
    arrayBuffer() {
      return Promise.resolve(mockFiles.get(this.uri)!.slice().buffer);
    }
  }
  return { File, Paths: { cache: { uri: 'file:///cache' } } };
});

jest.mock('expo-audio', () => ({
  AudioQuality: { LOW: 32 },
  IOSOutputFormat: { MPEG4AAC: 'aac ' },
  createAudioPlayer: jest.fn(),
  getRecordingPermissionsAsync: jest.fn(),
  requestRecordingPermissionsAsync: jest.fn(),
  setAudioModeAsync: jest.fn(async () => undefined),
}));

describe('the time left of a voice note', () => {
  it('starts at the 110 s limit and counts down in whole seconds, rounded up', () => {
    expect(RECORD_LIMIT_SECONDS).toBe(110);
    expect(secondsLeft(0)).toBe(RECORD_LIMIT_SECONDS);
    expect(secondsLeft(1000)).toBe(109);
    expect(secondsLeft(109_500)).toBe(1);
    expect(secondsLeft(110_000)).toBe(0);
    expect(secondsLeft(999_999)).toBe(0);
  });

  it('bad values count as nothing recorded yet', () => {
    expect(secondsLeft(Number.NaN)).toBe(RECORD_LIMIT_SECONDS);
    expect(secondsLeft(-5000)).toBe(RECORD_LIMIT_SECONDS);
    expect(secondsElapsed(Number.NaN)).toBe(0);
    expect(secondsElapsed(-5)).toBe(0);
  });

  it('the counter shows the seconds already recorded, rounded down', () => {
    expect(secondsElapsed(0)).toBe(0);
    expect(secondsElapsed(1999)).toBe(1);
    expect(secondsElapsed(45_000)).toBe(45);
  });

  it('the recording stops by itself exactly at the limit', () => {
    expect(reachedLimit(109_999)).toBe(false);
    expect(reachedLimit(110_000)).toBe(true);
  });

  it('the limit leaves a margin under the server maximum', () => {
    expect(RECORD_LIMIT_SECONDS).toBeLessThan(AUDIO_MAX_SECONDS);
  });
});

describe('checking a recording before it is sent', () => {
  it('ok inside the limits, and each limit reported by name', () => {
    expect(checkRecording(60, 100_000)).toBe('ok');
    expect(checkRecording(120, 100_000)).toBe('ok');
    expect(checkRecording(0, 100_000)).toBe('empty');
    expect(checkRecording(5, 0)).toBe('empty');
    expect(checkRecording(121, 100_000)).toBe('too_long');
    expect(checkRecording(60, AUDIO_MAX_BYTES)).toBe('ok');
    expect(checkRecording(60, AUDIO_MAX_BYTES + 1)).toBe('too_big');
  });

  it('two minutes at the recording bit rate fit in the 400 KB limit', () => {
    expect(CHAT_RECORDING.numberOfChannels).toBe(1);
    expect(CHAT_RECORDING.bitRate).toBe(24_000);
    expect((AUDIO_MAX_SECONDS * (CHAT_RECORDING.bitRate ?? 0)) / 8).toBeLessThanOrEqual(AUDIO_MAX_BYTES);
  });
});

describe('temporary file names', () => {
  it('the extension follows the audio type', () => {
    expect(tempAudioName('audio/mp4', 'abc123xyz')).toBe('come-feliz-chat-abc123xyz.m4a');
    expect(tempAudioName('audio/aac', 'abc123xyz')).toBe('come-feliz-chat-abc123xyz.aac');
    expect(tempAudioName('audio/mpeg', 'abc123xyz')).toBe('come-feliz-chat-abc123xyz.mp3');
  });

  it('a token with anything but letters and digits is refused, so no path can be built from it', () => {
    expect(() => tempAudioName('audio/mp4', '../etc/passwd')).toThrow('bad_token');
    expect(() => tempAudioName('audio/mp4', 'ABC123')).toThrow('bad_token');
    expect(() => tempAudioName('audio/mp4', 'abc')).toThrow('bad_token');
  });
});

describe('microphone permission', () => {
  beforeEach(() => jest.clearAllMocks());

  it('granted without asking again', async () => {
    (getRecordingPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true, canAskAgain: true });
    await expect(askMicrophone()).resolves.toBe('granted');
    expect(requestRecordingPermissionsAsync).not.toHaveBeenCalled();
  });

  it('asks once; refused now is "denied" (the phone can ask again)', async () => {
    (getRecordingPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false, canAskAgain: true });
    (requestRecordingPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false, canAskAgain: true });
    await expect(askMicrophone()).resolves.toBe('denied');
    expect(requestRecordingPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('refused before, so the phone does not show the question again: "blocked"', async () => {
    (getRecordingPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false, canAskAgain: false });
    await expect(askMicrophone()).resolves.toBe('blocked');
    expect(requestRecordingPermissionsAsync).not.toHaveBeenCalled();
  });
});

describe('playing a voice note', () => {
  beforeEach(() => {
    mockFiles.clear();
    jest.clearAllMocks();
  });

  it('writes the clip to the cache, plays it, and deletes it when it ends', async () => {
    const player = { addListener: jest.fn(), play: jest.fn(), remove: jest.fn() };
    (createAudioPlayer as jest.Mock).mockReturnValue(player);
    const onEnd = jest.fn();

    await playChatAudio({ type: 'audio/mp4', seconds: 3, bytes: new Uint8Array([1, 2, 3, 4]) }, onEnd);

    expect(mockFiles.size).toBe(1);
    const [path] = [...mockFiles.keys()];
    expect(path).toMatch(/^file:\/\/\/cache\/come-feliz-chat-[a-z0-9]+\.m4a$/);
    expect([...mockFiles.get(path!)!]).toEqual([1, 2, 3, 4]);
    expect(player.play).toHaveBeenCalledTimes(1);

    const onStatus = player.addListener.mock.calls[0]![1] as (s: { didJustFinish: boolean }) => void;
    onStatus({ didJustFinish: false });
    expect(onEnd).not.toHaveBeenCalled();

    onStatus({ didJustFinish: true });
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(player.remove).toHaveBeenCalledTimes(1);
    expect(mockFiles.size).toBe(0);

    // A late status update from the same clip changes nothing.
    onStatus({ didJustFinish: true });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('stopping early deletes the file and tells the screen once', async () => {
    const player = { addListener: jest.fn(), play: jest.fn(), remove: jest.fn() };
    (createAudioPlayer as jest.Mock).mockReturnValue(player);
    const onEnd = jest.fn();

    await playChatAudio({ type: 'audio/mp4', seconds: 3, bytes: new Uint8Array([9]) }, onEnd);
    stopChatAudio();
    stopChatAudio();

    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(player.remove).toHaveBeenCalledTimes(1);
    expect(mockFiles.size).toBe(0);
  });
});
