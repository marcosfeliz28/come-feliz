/// <reference types="jest" />
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { AI_PROVIDER } from '../../config';
import { AI_CONSENT_VERSION, aiConsentIsCurrent, newAiConsent } from '../aiConsent';

describe('AI consent', () => {
  it('is current only for this text version and this provider', () => {
    expect(aiConsentIsCurrent(newAiConsent())).toBe(true);
    expect(aiConsentIsCurrent(null)).toBe(false);
    expect(aiConsentIsCurrent({ version: 1, acceptedAt: 'x' })).toBe(false); // older text, no provider
    expect(aiConsentIsCurrent({ ...newAiConsent(), version: AI_CONSENT_VERSION - 1 })).toBe(false);
    expect(aiConsentIsCurrent({ ...newAiConsent(), provider: 'another-provider' })).toBe(false);
    expect(newAiConsent().provider).toBe(AI_PROVIDER.id);
  });
});
