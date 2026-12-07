/// <reference types="jest" />
import { messagesRowDestination, plansDestination, servicesDestination } from '../coachRoutes';

describe('Coach «Planes» destination', () => {
  it('sends users with access to their plans (Mi plan) when the chat is on', () => {
    expect(plansDestination(true, { chat: true, plansPreview: false })).toBe('/my-plan');
    expect(plansDestination(true, { chat: true, plansPreview: true })).toBe('/my-plan');
  });
  it('falls back to the plans screen, then to training (never the paywall) when the chat is off', () => {
    expect(plansDestination(true, { chat: false, plansPreview: true })).toBe('/plans');
    expect(plansDestination(true, { chat: false, plansPreview: false })).toBe('/workout');
  });
  it('sends users without access to the coach services (Versión completa only where those are not shown), users with access never to the paywall', () => {
    // The retired «WhatsApp with the coach» is not sold any more: no dead end on /premium where the coach plans are shown.
    expect(plansDestination(false, { chat: true, plansPreview: true })).toBe('/plans');
    expect(plansDestination(false, { chat: false, plansPreview: false })).toBe('/premium');
    for (const chat of [true, false]) for (const plansPreview of [true, false]) expect(plansDestination(true, { chat, plansPreview })).not.toBe('/premium');
  });
});

describe('Coach «Mensajes» row', () => {
  it('opens the «Chat no disponible» screen (/chat) while the chat is off, and stays without action when it is on', () => {
    expect(messagesRowDestination({ chat: false })).toBe('/chat');
    expect(messagesRowDestination({ chat: true })).toBeNull();
  });
  it('«Volver a Servicios» goes where Coach «Ver servicios» goes, in every flag state, and never to /chat', () => {
    for (const chat of [true, false]) {
      for (const plansPreview of [true, false]) {
        const features = { chat, plansPreview };
        // Both buttons call servicesDestination(FEATURES); the Coach one used to be `plansPreview ? '/plans' : '/premium'`.
        expect(servicesDestination(features)).toBe(plansPreview ? '/plans' : '/premium');
        expect(servicesDestination(features)).not.toBe('/chat');
      }
    }
  });
});
