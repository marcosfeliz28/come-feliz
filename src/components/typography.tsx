import type { ComponentPropsWithRef } from 'react';
import { StyleSheet, Text as RNText, TextInput as RNTextInput, type StyleProp, type TextStyle } from 'react-native';

import { FONT_FAMILY, typeSize } from '../theme';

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

export function Text({ style, maxFontSizeMultiplier, ...props }: ComponentPropsWithRef<typeof RNText>) {
  return (
    <RNText
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? maxMultiplierFor(style)}
      style={[{ fontFamily: FONT_FAMILY }, style]}
    />
  );
}

export function TextInput({ style, maxFontSizeMultiplier, ...props }: ComponentPropsWithRef<typeof RNTextInput>) {
  return (
    <RNTextInput
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? MAX_FONT_SIZE_MULTIPLIER}
      style={[{ fontFamily: FONT_FAMILY }, style]}
    />
  );
}
