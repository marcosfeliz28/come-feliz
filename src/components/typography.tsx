import type { ComponentPropsWithRef } from 'react';
import { StyleSheet, Text as RNText, TextInput as RNTextInput, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';

import { FONT_FAMILY, typeSize, useScheme } from '../theme';
import { useFieldReveal } from './keyboardReveal';

/**
 * React Native's Text and TextInput with the app's font. Every screen imports these instead of the
 * plain ones, so the font is set in one place; a style given by the screen (size, weight, color)
 * still applies on top.
 *
 * The phone's own text size is capped per role (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.4): 1.5 for body, labels and captions;
 * 1.25 for text already large (num-lg, h1, display: anything above the h2 size of the current text size setting) and for
 * overlines (capitals). A component that passes its own `maxFontSizeMultiplier` (fitted titles, the bottom bar) keeps it.
 */
const MAX_FONT_SIZE_MULTIPLIER = 1.5;
const MAX_LARGE_MULTIPLIER = 1.25;

/** The phone text size cap for a style, by its role (see above). Pure, for tests. */
export function maxMultiplierFor(style: StyleProp<TextStyle>): number {
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  if (!flat) return MAX_FONT_SIZE_MULTIPLIER;
  if (flat.textTransform === 'uppercase') return MAX_LARGE_MULTIPLIER;
  // Some screen tests mock the theme without `typeSize`: then nothing counts as large.
  const h2 = typeof typeSize === 'function' ? typeSize('h2') : Infinity;
  return typeof flat.fontSize === 'number' && flat.fontSize > h2 ? MAX_LARGE_MULTIPLIER : MAX_FONT_SIZE_MULTIPLIER;
}

/**
 * The phone scales the line height by the whole system font scale, while the glyphs stop at the cap: at 2.0 the lines got loose.
 * Gives the line height to pass so that the drawn one is base × the capped multiplier (only above the cap). Pure, for tests.
 */
export function cappedLineHeight(style: StyleProp<TextStyle>, cap: number, fontScale: number): number | undefined {
  const lineHeight = (StyleSheet.flatten(style) as TextStyle | undefined)?.lineHeight;
  if (typeof lineHeight !== 'number' || !(fontScale > cap)) return undefined;
  return (lineHeight * cap) / fontScale;
}

const LIGHTER: Partial<Record<string, TextStyle['fontWeight']>> = { '800': '700', '700': '600', bold: '600' };

/**
 * Dark mode (§3.8): light text on a dark page looks heavier, so small text (the body size or less) is one weight step lighter
 * (700 → 600; 600 emphasis and 400 body stay, so emphasis still stands apart) and 0.01 em looser. Larger text, and so the bottom bar's labels (always above the body
 * size), is left as it is. Pure, for tests; `null` when nothing changes.
 */
export function darkSmallText(style: StyleProp<TextStyle>): TextStyle | null {
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const size = flat?.fontSize;
  if (typeof size !== 'number' || typeof typeSize !== 'function' || size > typeSize('body')) return null;
  const weight = flat?.fontWeight != null ? LIGHTER[String(flat.fontWeight)] : undefined;
  const track = Math.round(((typeof flat?.letterSpacing === 'number' ? flat.letterSpacing : 0) + size * 0.01) * 100) / 100;
  return { letterSpacing: track, ...(weight ? { fontWeight: weight } : null) };
}

// Some screen tests mock the theme without `useScheme`: then the text is drawn as in light mode.
const useDark = typeof useScheme === 'function' ? () => useScheme() === 'dark' : () => false;

export function Text({ style, maxFontSizeMultiplier, ...props }: ComponentPropsWithRef<typeof RNText>) {
  const dark = useDark();
  const { fontScale } = useWindowDimensions();
  const cap = maxFontSizeMultiplier ?? maxMultiplierFor(style);
  const lineHeight = cappedLineHeight(style, cap, fontScale);
  return (
    <RNText
      {...props}
      maxFontSizeMultiplier={cap}
      style={[{ fontFamily: FONT_FAMILY }, style, dark ? darkSmallText(style) : null, lineHeight != null ? { lineHeight } : null]}
    />
  );
}

/** Inside a Screen (or EdScreen, or the welcome), the field is kept above the keyboard while it has the focus (keyboardReveal.tsx). */
export function TextInput({ style, maxFontSizeMultiplier, ref, onFocus, onBlur, ...props }: ComponentPropsWithRef<typeof RNTextInput>) {
  const { attach, onFocus: handleFocus, onBlur: handleBlur } = useFieldReveal(ref, onFocus, onBlur);
  return (
    <RNTextInput
      {...props}
      ref={attach}
      onFocus={handleFocus}
      onBlur={handleBlur}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? MAX_FONT_SIZE_MULTIPLIER}
      style={[{ fontFamily: FONT_FAMILY }, style]}
    />
  );
}
