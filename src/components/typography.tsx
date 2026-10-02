import type { ComponentPropsWithRef } from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';

import { FONT_FAMILY } from '../theme';

/**
 * React Native's Text and TextInput with the app's font. Every screen imports these instead of the
 * plain ones, so the font is set in one place; a style given by the screen (size, weight, color)
 * still applies on top.
 */
export function Text({ style, ...props }: ComponentPropsWithRef<typeof RNText>) {
  return <RNText {...props} style={[{ fontFamily: FONT_FAMILY }, style]} />;
}

export function TextInput({ style, ...props }: ComponentPropsWithRef<typeof RNTextInput>) {
  return <RNTextInput {...props} style={[{ fontFamily: FONT_FAMILY }, style]} />;
}
