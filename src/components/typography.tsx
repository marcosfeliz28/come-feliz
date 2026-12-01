import type { ComponentPropsWithRef } from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';

import { FONT_FAMILY } from '../theme';

/**
 * React Native's Text and TextInput with the app's font. Every screen imports these instead of the
 * plain ones, so the font is set in one place; a style given by the screen (size, weight, color)
 * still applies on top.
 */
const MAX_FONT_SIZE_MULTIPLIER = 1.5;

export function Text({ style, maxFontSizeMultiplier, ...props }: ComponentPropsWithRef<typeof RNText>) {
  return (
    <RNText
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? MAX_FONT_SIZE_MULTIPLIER}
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
