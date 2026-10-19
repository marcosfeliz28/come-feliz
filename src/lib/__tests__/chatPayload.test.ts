/// <reference types="jest" />
/* The chat payload shared by the app and the coach's desktop program (src/lib/chatPayload.ts). */
import { decodeAudio, decodeText, encodeAudio, encodeText, TEXT_MAX_CHARS, whatsappReply } from '../chatPayload';

describe('chat payload', () => {
  it('text: trimmed, UTF-8, never empty or too long', () => {
    expect(decodeText(encodeText('  ¡Hola, Marcos! 💪 '))).toBe('¡Hola, Marcos! 💪');
    expect(() => encodeText('   ')).toThrow();
    expect(() => encodeText('a'.repeat(TEXT_MAX_CHARS + 1))).toThrow();
  });

  it('audio: format and seconds travel with the bytes', () => {
    const bytes = new Uint8Array([1, 2, 3, 4, 5]);
    const back = decodeAudio(encodeAudio({ type: 'audio/mp4', seconds: 12.34, bytes }));
    expect(back).toEqual({ type: 'audio/mp4', seconds: 12.3, bytes });
  });

  it('audio: refuses unknown formats, too long or empty audios and broken headers', () => {
    const bytes = new Uint8Array([1]);
    expect(() => encodeAudio({ type: 'audio/x-evil' as 'audio/mp4', seconds: 1, bytes })).toThrow();
    expect(() => encodeAudio({ type: 'audio/mp4', seconds: 121, bytes })).toThrow();
    expect(() => encodeAudio({ type: 'audio/mp4', seconds: 1, bytes: new Uint8Array() })).toThrow();
    expect(() => decodeAudio(new Uint8Array([0, 50, 1, 2]))).toThrow();
  });

  it('the WhatsApp reply', () => {
    expect(whatsappReply('+1 (829) 610-1655')).toBe('Sigamos por WhatsApp: https://wa.me/18296101655');
    expect(whatsappReply('18296101655', 'en')).toBe("Let's continue on WhatsApp: https://wa.me/18296101655");
  });
});
