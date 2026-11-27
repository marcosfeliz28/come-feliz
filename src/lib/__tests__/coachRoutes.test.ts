/// <reference types="jest" />
import { plansDestination } from '../coachRoutes';

describe('Coach «Planes» destination', () => {
  it('sends users with access to their plans (Mi plan) when the chat is on', () => {
    expect(plansDestination(true, { chat: true, plansPreview: false })).toBe('/my-plan');
    expect(plansDestination(true, { chat: true, plansPreview: true })).toBe('/my-plan');
  });
  it('falls back to the plans screen, then to Premium, when the chat is off', () => {
    expect(plansDestination(true, { chat: false, plansPreview: true })).toBe('/plans');
    expect(plansDestination(true, { chat: false, plansPreview: false })).toBe('/premium');
  });
  it('sends users without access to Premium, never to the training zone map', () => {
    expect(plansDestination(false, { chat: true, plansPreview: true })).toBe('/premium');
    for (const chat of [true, false]) for (const unlocked of [true, false]) expect(plansDestination(unlocked, { chat, plansPreview: true })).not.toBe('/workout');
  });
});
