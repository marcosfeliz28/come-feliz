/*
 * What goes inside each chat box (cf-box-v1, src/lib/e2e.ts), the same for the app and the coach's desktop program
 * (docs/CENTRAL_COACH.md). A text is its UTF-8. An audio is a small header (2-byte length, then JSON with the format
 * and the length in seconds) followed by the audio bytes, so the player knows what it is without guessing.
 *
 * L3-39 (decision of 8 Dec 2026): a coach's voice note may carry a short written summary in the same header, so it is
 * sealed with the audio and goes away with it (same retention). An older app reads the header and ignores it.
 */

export const AUDIO_MAX_SECONDS = 120;
export const AUDIO_MAX_BYTES = 400 * 1024;
export const TEXT_MAX_CHARS = 4000;
export const AUDIO_TYPES = ['audio/mp4', 'audio/aac', 'audio/mpeg', 'audio/webm', 'audio/ogg'] as const;
export type AudioType = (typeof AUDIO_TYPES)[number];

/** The longest written summary of a voice note (L3-39). */
export const AUDIO_SUMMARY_MAX_CHARS = 500;

export type AudioPayload = { type: AudioType; seconds: number; bytes: Uint8Array; summary?: string };

/** A summary as it is kept: control characters out, spaces trimmed, cut to AUDIO_SUMMARY_MAX_CHARS; empty → none. */
export function cleanAudioSummary(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const text = [...raw.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').replace(/[ \t]+/g, ' ').trim()].slice(0, AUDIO_SUMMARY_MAX_CHARS).join('').trim();
  return text || undefined;
}

export function encodeText(text: string): Uint8Array {
  const clean = text.trim();
  if (clean === '' || [...clean].length > TEXT_MAX_CHARS) throw new Error('bad_text');
  return new TextEncoder().encode(clean);
}

export function decodeText(bytes: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function encodeAudio(a: AudioPayload): Uint8Array {
  if (!(AUDIO_TYPES as readonly string[]).includes(a.type)) throw new Error('bad_audio_type');
  if (!(a.seconds > 0 && a.seconds <= AUDIO_MAX_SECONDS)) throw new Error('bad_audio_length');
  if (a.bytes.length === 0 || a.bytes.length > AUDIO_MAX_BYTES) throw new Error('bad_audio_size');
  const summary = cleanAudioSummary(a.summary);
  const header = new TextEncoder().encode(JSON.stringify({ type: a.type, seconds: Math.round(a.seconds * 10) / 10, ...(summary ? { summary } : {}) }));
  const out = new Uint8Array(2 + header.length + a.bytes.length);
  out[0] = header.length >> 8;
  out[1] = header.length & 0xff;
  out.set(header, 2);
  out.set(a.bytes, 2 + header.length);
  return out;
}

export function decodeAudio(data: Uint8Array): AudioPayload {
  if (data.length < 3) throw new Error('bad_audio');
  const length = ((data[0] ?? 0) << 8) | (data[1] ?? 0);
  if (length === 0 || 2 + length >= data.length) throw new Error('bad_audio');
  const header = JSON.parse(new TextDecoder().decode(data.subarray(2, 2 + length))) as { type?: unknown; seconds?: unknown; summary?: unknown };
  if (typeof header.type !== 'string' || !(AUDIO_TYPES as readonly string[]).includes(header.type)) throw new Error('bad_audio_type');
  const seconds = typeof header.seconds === 'number' && header.seconds > 0 && header.seconds <= AUDIO_MAX_SECONDS ? header.seconds : 0;
  if (!seconds) throw new Error('bad_audio_length');
  const summary = cleanAudioSummary(header.summary);
  return { type: header.type as AudioType, seconds, bytes: data.slice(2 + length), ...(summary ? { summary } : {}) };
}

/** The ready-made reply that sends the client to WhatsApp (number in BRAND.whatsappNumber). */
export function whatsappReply(number: string, locale: 'es' | 'en' = 'es'): string {
  const link = `https://wa.me/${number.replace(/\D/g, '')}`;
  return locale === 'en' ? `Let's continue on WhatsApp: ${link}` : `Sigamos por WhatsApp: ${link}`;
}
