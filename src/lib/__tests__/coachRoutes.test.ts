/// <reference types="jest" />
import { messagesRowDestination, plansDestination } from '../coachRoutes';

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

describe('Coach «Mensajes» row', () => {
  it('opens the «Chat no disponible» screen (/chat) while the chat is off, and stays without action when it is on', () => {
    expect(messagesRowDestination({ chat: false })).toBe('/chat');
    expect(messagesRowDestination({ chat: true })).toBeNull();
  });
  it('«Volver a Servicios» uses the Planes destination: Premium without access, plans or training with it, never /chat', () => {
    for (const unlocked of [true, false]) for (const plansPreview of [true, false]) expect(plansDestination(unlocked, { chat: false, plansPreview })).not.toBe('/chat');
    expect(plansDestination(false, { chat: false, plansPreview: true })).toBe('/premium');
  });
});
