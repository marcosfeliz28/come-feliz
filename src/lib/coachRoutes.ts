import type { Href } from 'expo-router';

/**
 * Where «Planes» on the Coach tab goes. With coach access and the chat on, «Mi plan» (/my-plan) shows the diets and
 * routines Marcos sent to this client; with the chat off, the plans screen where it exists (/plans, preview builds).
 * In a store build (chat and preview off) a user who already has access goes to training (/workout), as before
 * 27 Nov 2026, never to the paywall they already paid for. Without access: the coach services (servicesDestination), since
 * the retired «WhatsApp with the coach» is no longer sold (owner, 7 Dec 2026).
 */
export function plansDestination(unlocked: boolean, features: { chat: boolean; plansPreview: boolean }): Href {
  if (!unlocked) return servicesDestination(features);
  if (features.chat) return '/my-plan';
  return features.plansPreview ? '/plans' : '/workout';
}

/**
 * Where «Ver servicios» (Coach tab) and «Volver a Servicios» («Chat no disponible») go: the same function and arguments for both,
 * so they can never diverge. «Retos y planes» (/plans) in preview builds, the Premium plans (/premium) otherwise.
 */
export function servicesDestination(features: { plansPreview: boolean }): Href {
  return features.plansPreview ? '/plans' : '/premium';
}

/**
 * Where the «Mensajes» row of the Coach tab goes. With the chat off it opens the «Chat no disponible» status screen
 * (/chat renders it), never a conversation. With the chat on the row stays as it was (no action): the chat has its own button.
 */
export function messagesRowDestination(features: { chat: boolean }): Href | null {
  return features.chat ? null : '/chat';
}
