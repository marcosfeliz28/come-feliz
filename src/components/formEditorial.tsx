import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput as RNTextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '../config';
import { edType, FONT_FAMILY, font, useColors, useIsLight } from '../theme';
import { DisplayText, EdScreen } from './editorial';
import { useFieldReveal } from './keyboardReveal';
import { Text } from './typography';

/*
 * Building blocks of the approved editorial «Elegibilidad», «Formulario» and «Seguimiento» screens (Sesión 2, 27 Nov 2026:
 * aprobados/sesion-2-62-pantallas-27 numbers 29 to 34, 43 to 45, 53, 55, 59 and 60; measures from sesion-2-v2/editorial.css).
 * A back link and the brand on a fine line, a serif page title, rows separated by lines and 54 tall choices. Colors come from
 * the theme's `ed*` tokens; sizes follow the text size setting (edType, `font.body`), so nothing is cut at a large size: texts wrap
 * and the rows that share a line wrap too.
 */

/** The colors of these screens, in light and dark (the design's `--ink`, `--muted`, `--line`, `--control`, `--soft`). */
export function useFormTokens() {
  const c = useColors();
  const light = useIsLight();
  return {
    bg: c.edBackground,
    surface: c.edCard,
    ink: c.text,
    muted: c.edMuted,
    line: c.edBorder,
    control: light ? '#827564' : '#8EAA98',
    soft: c.edChart,
    action: c.edPeach,
    /** The primary button: deep green with light text; in dark it is cream with dark text. */
    raised: light ? '#1B493D' : '#FFF9EF',
    onRaised: c.edBackground,
    c,
    light,
  };
}

/** Scale of the text size setting (1 at normal). */
const scale = () => font.body / 16;

/** A serif heading of the design (size and line height at 1x, scaled with the text size). */
export function serif(size: number, line: number, weight: '600' | '700' = '700') {
  const k = scale();
  return { fontFamily: font.display, fontWeight: weight, fontSize: Math.round(size * k), lineHeight: Math.round(line * k), letterSpacing: Math.round(size * k * -0.025 * 100) / 100 } as const;
}

/** The screen: page background, back link and brand on a fine line, then the content in a 20 pt column. */
export function FormScreen({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  const { t } = useTranslation();
  const k = useFormTokens();
  const insets = useSafeAreaInsets();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/coach')));
  const brand = edType('brand');
  const name = BRAND.appName.split(' ');
  return (
    <EdScreen contentStyle={{ paddingBottom: 32 + insets.bottom, gap: 0 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, minHeight: 58, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: k.line }}>
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={t('common.back')} style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}>
          <Ionicons name="chevron-back" size={22} color={k.ink} />
          <Text style={[{ color: k.ink }, edType('label')]}>{t('common.back')}</Text>
        </Pressable>
        <View accessible accessibilityLabel={BRAND.appName} style={{ paddingVertical: 4 }}>
          <DisplayText style={{ color: k.ink, ...brand, fontSize: Math.round(Number(brand.fontSize) * (19 / 17)), lineHeight: Math.round(Number(brand.lineHeight) * (19 / 17)), textTransform: 'uppercase' }}>
            {name[0]}
            <DisplayText style={{ color: k.action, ...brand, fontSize: Math.round(Number(brand.fontSize) * (19 / 17)), lineHeight: Math.round(Number(brand.lineHeight) * (19 / 17)), textTransform: 'uppercase' }}>{` ${name.slice(1).join(' ')}`}</DisplayText>
          </DisplayText>
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 24 }}>{children}</View>
    </EdScreen>
  );
}

/** Page title (serif 36) with its subtitle. */
export function FormHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const k = useFormTokens();
  return (
    <View style={{ gap: 7 }}>
      <DisplayText accessibilityRole="header" style={[{ color: k.ink }, serif(36, 40)]}>
        {title}
      </DisplayText>
      {subtitle ? <Text style={[{ color: k.muted }, edType('body')]}>{subtitle}</Text> : null}
    </View>
  );
}

/** The small terracotta line that says the content is an example (design `.badge`). */
export function FormBadge({ label }: { label: string }) {
  const k = useFormTokens();
  return <Text style={[{ color: k.action }, edType('label'), { fontWeight: '600' }]}>{label}</Text>;
}

/** A heading inside the page (serif 25 / question 26), bold in the heading color so it stands apart from the choices under it. */
export function FormSectionTitle({ children, size = 25 }: { children: ReactNode; size?: 25 | 26 }) {
  const k = useFormTokens();
  return (
    <DisplayText accessibilityRole="header" style={[{ color: k.c.heading }, size === 26 ? serif(26, 33) : serif(25, 30)]}>
      {children}
    </DisplayText>
  );
}

export function FormText({ children, muted = false, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<import('react-native').TextStyle> }) {
  const k = useFormTokens();
  return <Text style={[{ color: muted ? k.muted : k.ink }, edType('body'), style]}>{children}</Text>;
}

/** A 54 tall choice: a ring (radio) or a box (checkbox) at the left; the chosen one is filled and framed in ink, not only colored. */
export function FormChoice({ label, selected, onPress, multi = false, grow = false, accessibilityLabel }: { label: string; selected: boolean; onPress: () => void; multi?: boolean; grow?: boolean; accessibilityLabel?: string }) {
  const k = useFormTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => ({
        flexGrow: grow ? 1 : 0,
        flexBasis: grow ? 120 : undefined,
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: selected ? k.ink : k.control,
        backgroundColor: selected ? k.soft : k.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: multi ? 5 : 11,
          borderWidth: 2,
          borderColor: selected ? k.ink : k.control,
          backgroundColor: selected ? k.ink : k.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected && (multi ? <Ionicons name="checkmark" size={15} color={k.bg} /> : <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: k.bg }} />)}
      </View>
      <Text style={[{ color: k.ink, flex: 1, flexShrink: 1 }, edType('body'), { lineHeight: Math.round(23 * scale()) }]}>{label}</Text>
    </Pressable>
  );
}

/** The design's buttons: `primary` (deep green), `secondary` (outlined on the card color) and `quiet` (an underlined link). */
export function FormButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  busy = false,
  icon,
  accessibilityLabel,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
  busy?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const k = useFormTokens();
  const off = disabled || busy;
  const quiet = variant === 'quiet';
  const bg = off ? k.soft : variant === 'primary' ? k.raised : quiet ? 'transparent' : k.surface;
  const fg = off ? k.muted : variant === 'primary' ? k.onRaised : k.ink;
  const border = off ? k.line : variant === 'primary' ? k.raised : k.control;
  const type = edType('button');
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: off, busy }}
      style={({ pressed }) => [
        {
          minHeight: quiet ? 48 : 54,
          paddingHorizontal: quiet ? 6 : 16,
          paddingVertical: 12,
          borderRadius: 13,
          borderWidth: quiet ? 0 : 1,
          borderBottomWidth: quiet ? 0 : off ? 1 : 2,
          borderColor: border,
          backgroundColor: bg,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 9,
          transform: [{ translateY: pressed && !off ? 1 : 0 }],
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={22} color={fg} /> : null}
      <Text style={[{ color: fg, textAlign: 'center', flexShrink: 1 }, type, { fontSize: Math.round(17 * scale()), lineHeight: Math.round(23 * scale()) }, quiet && { textDecorationLine: 'underline' }]}>{title}</Text>
    </Pressable>
  );
}

/** Two buttons side by side that stack at a large text size. */
export function FormActionPair({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{children}</View>;
}

/** An alert in the design's style: a terracotta line at the left, a bold title and the text, read out when it appears. */
export function FormAlert({ title, text, role = 'alert' }: { title?: string; text: string; role?: 'alert' | 'none' }) {
  const k = useFormTokens();
  return (
    <View accessibilityRole={role === 'alert' ? 'alert' : undefined} accessibilityLiveRegion="polite" style={{ borderLeftWidth: 2, borderLeftColor: k.action, paddingVertical: 10, paddingLeft: 12, gap: 5 }}>
      {title ? <Text style={[{ color: k.action }, edType('label'), { fontWeight: '600' }]}>{title}</Text> : null}
      <Text style={[{ color: k.action }, edType('body')]}>{text}</Text>
    </View>
  );
}

/** A text field with its label above (the design's `.field`). */
export function FormField({ label, onFocus, onBlur, ...input }: { label: string } & TextInputProps) {
  const k = useFormTokens();
  // Kept above the keyboard while it has the focus, like every field of the app (keyboardReveal.tsx).
  const { attach, onFocus: handleFocus, onBlur: handleBlur } = useFieldReveal<RNTextInput, Parameters<NonNullable<TextInputProps['onFocus']>>[0], Parameters<NonNullable<TextInputProps['onBlur']>>[0]>(undefined, onFocus, onBlur);
  return (
    <View style={{ gap: 7 }}>
      <Text style={[{ color: k.ink }, edType('label')]}>{label}</Text>
      <RNTextInput
        accessibilityLabel={label}
        placeholderTextColor={k.muted}
        {...input}
        ref={attach}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={{
          minHeight: input.multiline ? 100 : 54,
          borderRadius: 11,
          borderWidth: 1,
          borderColor: k.control,
          backgroundColor: k.surface,
          color: k.ink,
          fontFamily: FONT_FAMILY,
          fontSize: Math.round(16 * scale()),
          paddingHorizontal: 14,
          paddingVertical: 13,
          textAlignVertical: input.multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}


/** A result or a state: a 42 pt icon tile, a serif title, the text and what to do (the design's `.empty-state`). */
export function FormState({ icon, title, text, tone = 'neutral', children }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; tone?: 'neutral' | 'warning'; children?: ReactNode }) {
  const k = useFormTokens();
  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 12, alignItems: 'flex-start' }}>
      <View style={{ width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: k.line, backgroundColor: k.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={24} color={k.action} accessibilityElementsHidden importantForAccessibility="no" />
      </View>
      <Text accessibilityRole="header" style={[{ color: tone === 'warning' ? k.action : k.ink }, serif(25, 30)]}>
        {title}
      </Text>
      <Text style={[{ color: k.muted }, edType('body')]}>{text}</Text>
      {children ? <View style={{ alignSelf: 'stretch', gap: 12 }}>{children}</View> : null}
    </View>
  );
}
