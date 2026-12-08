/*
 * L3-39: the coach's voice note may carry a short written summary in its header, sealed with the audio (same retention).
 * An older app, which reads only `type` and `seconds` from the header, still plays the audio.
 */
import { AUDIO_SUMMARY_MAX_CHARS, cleanAudioSummary, decodeAudio, encodeAudio } from '../chatPayload';

const bytes = new Uint8Array([1, 2, 3, 4, 5]);

/** The header reader of the apps already in the stores (before L3-39). */
function olderDecode(data: Uint8Array) {
  const length = ((data[0] ?? 0) << 8) | (data[1] ?? 0);
  const header = JSON.parse(new TextDecoder().decode(data.subarray(2, 2 + length))) as { type?: unknown; seconds?: unknown };
  return { type: header.type, seconds: header.seconds, bytes: data.slice(2 + length) };
}

describe('L3-39: written summary of a voice note', () => {
  it('travels with the audio and comes back the same', () => {
    const a = decodeAudio(encodeAudio({ type: 'audio/mp4', seconds: 12.34, bytes, summary: 'Sube a 4 series la sentadilla el martes.' }));
    expect(a).toEqual({ type: 'audio/mp4', seconds: 12.3, bytes, summary: 'Sube a 4 series la sentadilla el martes.' });
  });

  it('is optional: without it (or empty) the audio is as before', () => {
    expect(decodeAudio(encodeAudio({ type: 'audio/webm', seconds: 3, bytes }))).toEqual({ type: 'audio/webm', seconds: 3, bytes });
    expect(decodeAudio(encodeAudio({ type: 'audio/webm', seconds: 3, bytes, summary: '   ' }))).toEqual({ type: 'audio/webm', seconds: 3, bytes });
  });

  it('an older app still reads the audio and ignores the summary', () => {
    const data = encodeAudio({ type: 'audio/mp4', seconds: 5, bytes, summary: 'Resumen' });
    expect(olderDecode(data)).toEqual({ type: 'audio/mp4', seconds: 5, bytes });
  });

  it('is cleaned: control characters out, at most 500 characters, never a non-string', () => {
    expect(cleanAudioSummary('  Hola\u0000 \u0007mundo\n\tlínea 2 ')).toBe('Hola mundo\n línea 2');
    expect(cleanAudioSummary('é'.repeat(900))).toHaveLength(AUDIO_SUMMARY_MAX_CHARS);
    expect(cleanAudioSummary(42)).toBeUndefined();
    expect(cleanAudioSummary('')).toBeUndefined();
    // A summary planted in a header is cleaned on the way in too.
    const header = new TextEncoder().encode(JSON.stringify({ type: 'audio/mp4', seconds: 2, summary: { evil: true } }));
    const data = new Uint8Array(2 + header.length + 1);
    data[1] = header.length;
    data.set(header, 2);
    data[2 + header.length] = 9;
    expect(decodeAudio(data).summary).toBeUndefined();
  });
});
