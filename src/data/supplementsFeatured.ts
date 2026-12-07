/**
 * «Lo más usado al entrenar» (audit point 39): the entries shown first in the supplements catalog, in this order.
 * THE ONLY PLACE TO EDIT THE LIST: the owner confirms it; nothing else needs to change.
 *
 * Source of the first list: Dot's proposal of 7 Dec 2026 (Come-Feliz-Reparto-39.json, «ordenPropuesto»), keeping only entries the
 * app itself marks «moderada» or «fuerte» and leaving out sodium bicarbonate (owner's instruction). Dropped for that reason:
 * caffeine, electrolytes, magnesium (limitada), casein, soy protein, beta-alanine, beet-root powder (insuficiente). The owner's rule
 * «el nivel de mejor uso» (7 Dec 2026) later raised caffeine, electrolytes and beta-alanine; the list was not widened for that.
 * `resolveFeatured` (src/lib/supplements.ts) also drops, at run time, any id that is missing, risk-flagged or has fallen below
 * «moderada», and `supplementsFeatured.test.ts` fails if this list contains one: the block can never promote a weak entry.
 * It is an editorial selection to consult, not a ranking of use or effect. Ids only (no catalog import: the catalog loads lazily).
 */
export const FEATURED_SUPPLEMENT_IDS: readonly string[] = ['whey-protein', 'creatine', 'vitamin-d', 'omega-3'];
