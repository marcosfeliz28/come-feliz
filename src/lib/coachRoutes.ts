import type { Href } from 'expo-router';

/**
 * Where «Planes» on the Coach tab goes. With coach access and the chat on, «Mi plan» (/my-plan) shows the diets and
 * routines Marcos sent to this client; with the chat off, the plans screen where it exists (/plans, preview builds);
 * otherwise Premium. It never goes to /workout (the training zone map, not plans).
 */
export function plansDestination(unlocked: boolean, features: { chat: boolean; plansPreview: boolean }): Href {
  if (!unlocked) return '/premium';
  if (features.chat) return '/my-plan';
  return features.plansPreview ? '/plans' : '/premium';
}
