import type { MacrosSimpleDraft } from './guestMacros';

const round1 = (value: number) => Math.round(value * 10) / 10;

/** «164.99396» → «165», «68.25» → «68.3». Anything that is not a number is left as it is. */
function oneDecimal(text: string): string {
  const value = Number(text);
  return text.trim() !== '' && Number.isFinite(value) ? String(round1(value)) : text;
}

/**
 * What the Macros form shows for a prefilled draft (point 76): at most one decimal for weight and height, so a profile in
 * pounds no longer shows «4.0157 in» or «164.99396 lb». Inches that round up to 12 carry into the next foot (5 ft 11.96 in is
 * 6 ft 0 in, never «5 ft 12 in»).
 */
export function roundMacrosDraft(draft: MacrosSimpleDraft): MacrosSimpleDraft {
  const next = { ...draft, heightCm: oneDecimal(draft.heightCm), weight: oneDecimal(draft.weight) };
  const ft = Number(draft.heightFt);
  const inches = Number(draft.heightIn);
  if (draft.heightFt.trim() !== '' && draft.heightIn.trim() !== '' && Number.isFinite(ft) && Number.isFinite(inches)) {
    let shownFt = ft;
    let shownIn = round1(inches);
    if (shownIn >= 12) {
      shownFt += Math.floor(shownIn / 12);
      shownIn = round1(shownIn - 12 * Math.floor(shownIn / 12));
    }
    next.heightFt = String(shownFt);
    next.heightIn = String(shownIn);
  }
  return next;
}

/**
 * The draft to calculate with: a prefilled number the person did not touch keeps its full precision (the rounding is only
 * for reading), so showing «165 lb» never changes the result of a profile stored as 74.84 kg.
 */
export function withExactPrefill(draft: MacrosSimpleDraft, prefill: { raw: MacrosSimpleDraft; shown: MacrosSimpleDraft }): MacrosSimpleDraft {
  if (draft.units !== prefill.raw.units) return draft;
  const height = draft.units === 'imperial' ? (['heightFt', 'heightIn'] as const) : (['heightCm'] as const);
  const exact = { ...draft };
  // The two halves of a height in feet and inches go together: both untouched, or the typed ones are used.
  if (height.every((key) => draft[key] === prefill.shown[key])) for (const key of height) exact[key] = prefill.raw[key];
  if (draft.weight === prefill.shown.weight) exact.weight = prefill.raw.weight;
  return exact;
}
