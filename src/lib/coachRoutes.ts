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

/** What the «Mensajes» row of the Coach tab does. */
export type MessagesRowAction = { kind: 'route'; href: Href } | { kind: 'whatsapp'; url: string };

/**
 * The «Mensajes» row of the Coach tab (owner, 8 Dec 2026, «both options»): the in-app chat when it is on; with the chat off,
 * WhatsApp to Marcos (BRAND.whatsappNumber, his coaching line, never the challenges line); with no number configured, the
 * «Chat no disponible» status screen (/chat renders it), never a conversation.
 */
export function messagesRowAction(features: { chat: boolean }, whatsappNumber: string): MessagesRowAction {
  if (features.chat) return { kind: 'route', href: '/chat' };
  const digits = whatsappNumber.replace(/\D/g, '');
  return digits ? { kind: 'whatsapp', url: `https://wa.me/${digits}` } : { kind: 'route', href: '/chat' };
}
