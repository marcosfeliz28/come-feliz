import type { LogEntry } from './types';

/*
 * «Mandar el menú a quien cocina» (improvement 2 of the 20 for calories and macros): a meal as plain text for a
 * WhatsApp chat of the person's choice. Foods and portions only: no calories or macros, nothing about the body.
 */

export const MENU_MAX_CHARS = 1500;

export function menuText(title: string, entries: readonly Pick<LogEntry, 'name' | 'servingLabel' | 'quantity'>[], quantityLabel: (q: number, serving: string) => string): string {
  const lines = entries.map((e) => `• ${e.name}${e.quantity === 1 ? ` (${e.servingLabel})` : ` (${quantityLabel(e.quantity, e.servingLabel)})`}`);
  return [title, ...lines].join('\n').slice(0, MENU_MAX_CHARS);
}

/** WhatsApp link with the text ready; the person picks who gets it. */
export const whatsappShareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
