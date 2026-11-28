import type { Href } from 'expo-router';

/**
 * Where «Planes» on the Coach tab goes. With coach access and the chat on, «Mi plan» (/my-plan) shows the diets and
 * routines Marcos sent to this client; with the chat off, the plans screen where it exists (/plans, preview builds).
 * In a store build (chat and preview off) a user who already has access goes to training (/workout), as before
 * 27 Nov 2026, never to the Premium paywall they already paid for. Without access: Premium.
 */
export function plansDestination(unlocked: boolean, features: { chat: boolean; plansPreview: boolean }): Href {
  if (!unlocked) return '/premium';
  if (features.chat) return '/my-plan';
  return features.plansPreview ? '/plans' : '/workout';
}
