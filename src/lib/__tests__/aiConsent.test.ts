/// <reference types="jest" />
import { AI_PROVIDER } from '../../config';
import { AI_CONSENT_VERSION, aiConsentIsCurrent, aiConsentNow, newAiConsent, uploadIfConsented } from '../aiConsent';

describe('AI consent', () => {
  it('is current only for this text version and this provider', () => {
    expect(aiConsentIsCurrent(newAiConsent())).toBe(true);
    expect(aiConsentIsCurrent(null)).toBe(false);
    expect(aiConsentIsCurrent({ version: 1, acceptedAt: 'x' })).toBe(false); // older text, no provider
    expect(aiConsentIsCurrent({ ...newAiConsent(), version: AI_CONSENT_VERSION - 1 })).toBe(false);
    expect(aiConsentIsCurrent({ ...newAiConsent(), provider: 'another-provider' })).toBe(false);
    expect(newAiConsent().provider).toBe(AI_PROVIDER.id);
  });

  it('is checked again at the moment of every upload: revoked, changed or unreadable consent sends nothing', async () => {
    const upload = jest.fn(async () => 'analysis');
    let stored: unknown = newAiConsent();
    const read = async () => stored;
    // Consent given when the photo was chosen …
    expect(await uploadIfConsented(read, upload)).toEqual({ sent: true, value: 'analysis' });
    expect(upload).toHaveBeenCalledTimes(1);
    // … withdrawn afterwards (Settings → «Fotos con IA»): a direct retry or a pending photo must not go out.
    stored = null;
    expect(await uploadIfConsented(read, upload)).toEqual({ sent: false });
    stored = { ...newAiConsent(), version: AI_CONSENT_VERSION - 1 };
    expect(await uploadIfConsented(read, upload)).toEqual({ sent: false });
    stored = { ...newAiConsent(), provider: 'another-provider' };
    expect(await uploadIfConsented(read, upload)).toEqual({ sent: false });
    expect(await aiConsentNow(async () => { throw new Error('storage'); })).toBe(false);
    expect(upload).toHaveBeenCalledTimes(1); // zero requests without consent
  });
});
