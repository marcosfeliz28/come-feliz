import { Directory, File, Paths } from 'expo-file-system';

/*
 * Decrypted voice notes of the chat left in the cache by an app that was closed in the middle of a clip (security audit
 * of 7 December 2026, F2). Playback writes `come-feliz-chat-<token>.<ext>` to the cache root (src/lib/chatAudio.ts) and
 * the recorder writes `recording-<uuid>.<ext>` to `Audio/` (Android) or `ExpoAudio/` (iOS); both are normally deleted
 * when the clip ends. This runs once at app start, before the chat can play or record anything, and only deletes files
 * with exactly those names that are older than a few minutes. The folders themselves are left alone.
 */

/** A file younger than this is left alone, even at start. */
export const CHAT_AUDIO_STALE_MS = 5 * 60_000;

const PLAYBACK = /^come-feliz-chat-[a-z0-9]{6,40}\.(m4a|aac|mp3|webm|ogg)$/;
const RECORDING = /^recording-[A-Za-z0-9-]{8,64}\.(m4a|aac|mp3|webm|ogg|3gp|wav|caf)$/;
/** The recorder's folders inside the cache: Android (expo-audio AudioRecorder.kt) and iOS (AudioUtils.swift). */
export const RECORDER_FOLDERS = ['Audio', 'ExpoAudio'] as const;

/**
 * Whether a cache file is a leftover clip to delete. `where` is the folder it was found in. A file whose age is unknown
 * counts as old: this only runs at start, before any clip of this run exists.
 */
export function isStaleChatAudio(name: string, where: 'root' | 'recorder', modifiedAt: number | null | undefined, now: number): boolean {
  if (!(where === 'root' ? PLAYBACK : RECORDING).test(name)) return false;
  if (typeof modifiedAt !== 'number' || !Number.isFinite(modifiedAt)) return true;
  return now - modifiedAt >= CHAT_AUDIO_STALE_MS;
}

function sweepFolder(dir: Directory, where: 'root' | 'recorder', now: number): number {
  let removed = 0;
  if (!dir.exists) return 0;
  for (const entry of dir.list()) {
    if (!(entry instanceof File)) continue;
    try {
      if (isStaleChatAudio(entry.name, where, entry.modificationTime, now)) {
        entry.delete();
        removed++;
      }
    } catch {
      // One file that cannot be read or deleted does not stop the rest.
    }
  }
  return removed;
}

/** At app start: deletes the leftover clips. Returns how many were deleted. Never throws. */
export function sweepChatAudioLeftovers(now = Date.now()): number {
  let removed = 0;
  try {
    removed += sweepFolder(Paths.cache, 'root', now);
  } catch {
    // The system clears the cache anyway.
  }
  for (const folder of RECORDER_FOLDERS) {
    try {
      removed += sweepFolder(new Directory(Paths.cache, folder), 'recorder', now);
    } catch {
      // As above.
    }
  }
  return removed;
}
