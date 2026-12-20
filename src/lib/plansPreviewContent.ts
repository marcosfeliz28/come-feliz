import { referencePriceUsd, type ProductId } from './plans';

/*
 * Texts that only the preview builds may show (development, the internal «preview» profile and the QA app): «Aún no se
 * ofrece en la app», the reference price in USD of a product that cannot be bought yet and the example notes. Store builds must not carry
 * them (Apple 2.1(a), 2.3.1(a); audit of 7 Dec 2026, E6 and T4): src/config.ts loads this module behind a condition the
 * build folds to false, so Metro leaves it out of the store bundle, and `npm run verify:store` fails if PREVIEW_MARKERS
 * appear there.
 */

/**
 * Strings `npm run verify:store` looks for in the store bundle: none may be there. Besides «Aún no se ofrece» and the reference
 * price, the four example notes (decision of 8 Dec 2026, L1-06): they live only here, never in src/i18n. No straight
 * apostrophe or closing bracket inside a marker (the script reads this list as plain text).
 */
export const PREVIEW_MARKERS = [
  'Aún no se ofrece en la app.',
  'Not offered in the app yet.',
  'come-feliz:reference-price-usd',
  'Contenido de ejemplo: los textos y las preguntas finales están pendientes. Todavía no se puede comprar nada.',
  'Example content: the final texts and questions are still pending. Nothing can be bought yet.',
  'Vista previa con contenido de ejemplo: los textos finales están pendientes y el precio definitivo lo pone la tienda. Todavía no se puede comprar.',
  'Preview with example content: the final texts are pending and the store sets the final price. You can’t buy yet.',
  'Preguntas de ejemplo: las definitivas estarán en la versión final de la app.',
  'Example questions: the final ones will be in the final version of the app.',
  'Comidas y rutina de ejemplo para probar cómo funciona: no son una guía validada. Lo que anotes queda en tu diario.',
  'Example meals and workout to try how it works: they are not a validated guide. What you log stays in your diary.',
  'Probar un ejemplo de 21 días',
  'Try a 21-day example',
  'Explora las primeras tres semanas de un plan de ejemplo después de una compra simulada.',
  'Explore the first three weeks of a sample plan after a simulated purchase.',
] as const;

export function samplePlanTitle(en: boolean): string {
  return en ? PREVIEW_MARKERS[12] : PREVIEW_MARKERS[11];
}

/** Where an example note goes: the Planes tab, a product sheet, the requirements, the example challenge. */
export type ExampleNote = 'hub' | 'product' | 'eligibility' | 'guide';
const NOTE_INDEX: Record<ExampleNote, number> = { hub: 3, product: 5, eligibility: 7, guide: 9 };

/** The example note of a preview screen, in Spanish or English. */
export function exampleNote(which: ExampleNote, en: boolean): string {
  return PREVIEW_MARKERS[NOTE_INDEX[which] + (en ? 1 : 0)] ?? '';
}

/** «Aún no se ofrece en la app.» after a row that cannot be opened yet. */
export function notOfferedText(en: boolean): string {
  return en ? PREVIEW_MARKERS[1] : PREVIEW_MARKERS[0];
}

/** The expected price of a product as the preview shows it (never a real store price): «150 USD»; null for an unknown one. */
export function referencePrice(product: ProductId): { amount: number; text: string; a11y: string; source: string } | null {
  const amount = referencePriceUsd(product);
  if (amount === null) return null;
  const text = `${amount} USD`;
  // `source` (PREVIEW_MARKERS[2]) is never shown: it only lets verify:store see whether this function reached a bundle.
  return { amount, text, a11y: text, source: PREVIEW_MARKERS[2] };
}
