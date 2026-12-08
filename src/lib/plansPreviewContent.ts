import { referencePriceUsd, type ProductId } from './plans';

/*
 * Texts that only the preview builds may show (development, the internal «preview» profile and the QA app): «Aún no se
 * ofrece en la app» and the reference price in USD of a product that cannot be bought yet. Store builds must not carry
 * them (Apple 2.1(a), 2.3.1(a); audit of 7 Dec 2026, E6 and T4): src/config.ts loads this module behind a condition the
 * build folds to false, so Metro leaves it out of the store bundle, and `npm run verify:store` fails if PREVIEW_MARKERS
 * appear there.
 */

/** Strings `npm run verify:store` looks for in the store bundle: none may be there. */
export const PREVIEW_MARKERS = ['Aún no se ofrece en la app.', 'Not offered in the app yet.', 'come-feliz:reference-price-usd'] as const;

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
