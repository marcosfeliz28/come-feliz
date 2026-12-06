import {
  AudioQuality,
  createAudioPlayer,
  getRecordingPermissionsAsync,
  IOSOutputFormat,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioRecorder,
  type RecordingOptions,
} from 'expo-audio';
import { File, Paths } from 'expo-file-system';

import { AUDIO_MAX_BYTES, AUDIO_MAX_SECONDS, type AudioPayload, type AudioType } from './chatPayload';

/*
 * Voice notes for the chat with the coach (docs/CENTRAL_COACH.md, batch C3). The microphone is asked for only when the
 * person taps «Grabar audio», and the recording is a small mono AAC/m4a (about 24 kbps: two minutes stay under the
 * 400 KB the box allows). The file lives in the cache folder only while it is needed and is deleted afterwards.
 *
 * Everything that touches the device (expo-audio, expo-file-system) is in this file; the arithmetic and the names
 * below are pure and are the part the tests check.
 */

/** The recording stops by itself here: 110 s, a margin under the 2 minutes the server accepts. */
export const RECORD_LIMIT_SECONDS = 110;

/** Recording settings: voice, mono, AAC in an m4a container, 24 kbps. */
export const CHAT_RECORDING: RecordingOptions = {
  extension: '.m4a',
  sampleRate: 22050,
  numberOfChannels: 1,
  bitRate: 24_000,
  android: { extension: '.m4a', outputFormat: 'mpeg4', audioEncoder: 'aac' },
  ios: { extension: '.m4a', outputFormat: IOSOutputFormat.MPEG4AAC, audioQuality: AudioQuality.LOW },
  web: { mimeType: 'audio/mp4', bitsPerSecond: 24_000 },
};

const EXTENSIONS: Record<AudioType, string> = {
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/mpeg': 'mp3',
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
};

/** Seconds still allowed, rounded up, from the milliseconds recorded so far (never below 0). */
export function secondsLeft(elapsedMs: number, maxSeconds = RECORD_LIMIT_SECONDS): number {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  return Math.max(0, Math.ceil(maxSeconds - elapsed / 1000));
}

/** Whole seconds recorded so far, for the on-screen counter. */
export function secondsElapsed(elapsedMs: number): number {
  return Number.isFinite(elapsedMs) && elapsedMs > 0 ? Math.floor(elapsedMs / 1000) : 0;
}

/** Whether a recording is over the time limit: it stops by itself at that point. */
export const reachedLimit = (elapsedMs: number, maxSeconds = RECORD_LIMIT_SECONDS) => secondsLeft(elapsedMs, maxSeconds) === 0;

/** Checks a finished recording before it is sent; the reason says which limit it breaks. */
export function checkRecording(seconds: number, bytes: number): 'ok' | 'empty' | 'too_long' | 'too_big' {
  if (!(seconds > 0) || !(bytes > 0)) return 'empty';
  if (seconds > AUDIO_MAX_SECONDS) return 'too_long';
  if (bytes > AUDIO_MAX_BYTES) return 'too_big';
  return 'ok';
}

/** The cache file name for a clip: only letters and digits in the token, the extension from the type. */
export function tempAudioName(type: AudioType, token: string): string {
  if (!/^[a-z0-9]{6,40}$/.test(token)) throw new Error('bad_token');
  return `come-feliz-chat-${token}.${EXTENSIONS[type]}`;
}

/** A random token for a temporary file name. */
export const newTempToken = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

/* ---------- microphone permission (asked only from «Grabar audio») ---------- */

/** granted: may record; denied: asked and refused now (can ask again); blocked: refused before, only the phone's settings can change it. */
export type MicAccess = 'granted' | 'denied' | 'blocked';

function assertVoiceOwner(isCurrent?: () => boolean): void {
  if (isCurrent && !isCurrent()) throw new Error('account_changed');
}

export async function askMicrophone(isCurrent?: () => boolean): Promise<MicAccess> {
  assertVoiceOwner(isCurrent);
  const current = await getRecordingPermissionsAsync();
  assertVoiceOwner(isCurrent);
  if (current.granted) return 'granted';
  if (!current.canAskAgain) return 'blocked';
  const asked = await requestRecordingPermissionsAsync();
  assertVoiceOwner(isCurrent);
  if (asked.granted) return 'granted';
  return asked.canAskAgain ? 'denied' : 'blocked';
}

/* ---------- recording ---------- */

export async function startChatRecording(recorder: AudioRecorder, isCurrent?: () => boolean): Promise<void> {
  assertVoiceOwner(isCurrent);
  await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
  assertVoiceOwner(isCurrent);
  await recorder.prepareToRecordAsync();
  assertVoiceOwner(isCurrent);
  recorder.record();
}

/**
 * Stops, reads the recorded file and deletes it, also when stopping fails. A file over the server's limit is not read:
 * the result is 'too_big' instead.
 */
export async function finishChatRecording(recorder: AudioRecorder, isCurrent?: () => boolean): Promise<Uint8Array | 'too_big'> {
  const uri = recorder.uri;
  const file = uri ? new File(uri) : null;
  try {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    assertVoiceOwner(isCurrent);
    if (!file) throw new Error('no_recording');
    if (typeof file.size === 'number' && file.size > AUDIO_MAX_BYTES) return 'too_big';
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (isCurrent && !isCurrent()) {
      bytes.fill(0);
      assertVoiceOwner(isCurrent);
    }
    return bytes;
  } finally {
    if (file) deleteQuietly(file);
  }
}

/** Stops and throws the recording away. */
export async function cancelChatRecording(recorder: AudioRecorder): Promise<void> {
  const uri = recorder.uri;
  await recorder.stop().catch(() => {});
  await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
  if (uri) deleteQuietly(new File(uri));
}

/* ---------- playback ---------- */

let playing: { player: AudioPlayer; file: File; onEnd: () => void } | null = null;

/**
 * Plays one clip: its bytes go to a temporary file in the cache, which is deleted when the clip ends or when another
 * clip starts or the screen calls stopChatAudio(). onEnd runs once the clip is over (also when it was stopped).
 */
export async function playChatAudio(audio: AudioPayload, onEnd: () => void): Promise<void> {
  stopChatAudio();
  const file = new File(Paths.cache, tempAudioName(audio.type, newTempToken()));
  if (file.exists) file.delete();
  file.create({ overwrite: true });
  file.write(audio.bytes);
  try {
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    const player = createAudioPlayer(file.uri);
    const current = { player, file, onEnd };
    playing = current;
    player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish && playing === current) stopChatAudio();
    });
    player.play();
  } catch (e) {
    deleteQuietly(file);
    throw e;
  }
}

/** Stops the clip that is playing, if any, and deletes its temporary file. */
export function stopChatAudio(): void {
  const current = playing;
  if (!current) return;
  playing = null;
  try {
    current.player.remove();
  } catch {
    // Already released.
  }
  deleteQuietly(current.file);
  current.onEnd();
}

function deleteQuietly(file: File) {
  try {
    if (file.exists) file.delete();
  } catch {
    // Nothing else to do: the cache is cleared by the system.
  }
}
