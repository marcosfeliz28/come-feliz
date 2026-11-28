/// <reference types="jest" />
import { plansDestination } from '../coachRoutes';

describe('Coach «Planes» destination', () => {
  it('sends users with access to their plans (Mi plan) when the chat is on', () => {
    expect(plansDestination(true, { chat: true, plansPreview: false })).toBe('/my-plan');
    expect(plansDestination(true, { chat: true, plansPreview: true })).toBe('/my-plan');
  });
  it('falls back to the plans screen, then to training (never the paywall) when the chat is off', () => {
    expect(plansDestination(true, { chat: false, plansPreview: true })).toBe('/plans');
    expect(plansDestination(true, { chat: false, plansPreview: false })).toBe('/workout');
  });
  it('sends users without access to Premium, and users with access never to the paywall', () => {
    expect(plansDestination(false, { chat: true, plansPreview: true })).toBe('/premium');
    for (const chat of [true, false]) for (const plansPreview of [true, false]) expect(plansDestination(true, { chat, plansPreview })).not.toBe('/premium');
  });
});
