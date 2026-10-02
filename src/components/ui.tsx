import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import type React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type ScrollViewProps,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { font, radius, spacing, useColors } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** How much bigger text is than normal: the app's text size setting times the phone's. */
export function useTextScale(): number {
  const { fontScale } = useWindowDimensions();
  return (font.body / 16) * Math.max(1, fontScale);
}

/**
 * A white thumb on every platform. Android and the web otherwise pick their own accent color
 * (teal on the web), which is not in the app's palette. `activeThumbColor` is read only on the web.
 */
export const SWITCH_THUMB = { thumbColor: '#FFFFFF', activeThumbColor: '#FFFFFF' } as { thumbColor: string };

export function Screen({ children, contentStyle, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[{ padding: spacing.lg, paddingBottom: spacing.xxl * 2, gap: spacing.lg }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: c.surface,
          borderRadius: radius.xl,
          padding: spacing.lg + 4,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: c.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.4 }, style]}>{children}</Text>;
}

export function Body({
  children,
  muted,
  style,
  center,
  accessibilityLiveRegion,
}: {
  children: ReactNode;
  muted?: boolean;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
}) {
  const c = useColors();
  return (
    <Text
      accessibilityLiveRegion={accessibilityLiveRegion}
      style={[{ color: muted ? c.textMuted : c.text, fontSize: font.body, lineHeight: 22 }, center && { textAlign: 'center' }, style]}
    >
      {children}
    </Text>
  );
}

export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.textMuted, fontSize: font.small, lineHeight: 18 }, style]}>{children}</Text>;
}

/**
 * The top of a screen in the new design: a small label, a big title and a line under it. Tab
 * screens use it instead of the navigation bar's title.
 */
export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      {eyebrow ? (
        <Text style={{ color: c.textMuted, fontSize: font.small - 1, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>{eyebrow}</Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.hero - 4, fontWeight: '800', letterSpacing: -1, flexShrink: 1 }}>
          {title}
        </Text>
        {right}
      </View>
      {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.body }}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '800', flexShrink: 1 }}>
        {children}
      </Text>
      {right}
    </View>
  );
}

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  /** When the title alone doesn't say enough (e.g. which food a button opens). */
  accessibilityLabel?: string;
};

export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, style, small, accessibilityLabel }: ButtonProps) {
  const c = useColors();
  const bg =
    variant === 'primary' ? c.primary : variant === 'secondary' ? c.primarySoft : variant === 'danger' ? c.danger : 'transparent';
  const fg = variant === 'primary' ? c.onPrimary : variant === 'danger' ? '#FFFFFF' : c.primary;
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: small ? radius.md : radius.lg,
          paddingVertical: small ? spacing.sm : spacing.md + 2,
          paddingHorizontal: small ? spacing.md : spacing.xl,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
          minHeight: small ? 44 : 52,
          maxWidth: '100%',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={small ? 16 : 20} color={fg} />}
          <Text style={{ color: fg, fontSize: small ? font.small + 1 : font.body, fontWeight: '700', flexShrink: 1, textAlign: 'center' }}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  color,
  size = 24,
  disabled = false,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
  disabled?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name={icon} size={size} color={disabled ? c.border : (color ?? c.primary)} />
    </Pressable>
  );
}

type FieldProps = TextInputProps & {
  label?: string;
  error?: string | null;
  suffix?: string;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: React.Ref<TextInput>;
};

export function Field({ label, error, suffix, containerStyle, style, ...input }: FieldProps) {
  const c = useColors();
  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      {label && <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{label}</Text>}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: c.surface,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: error ? c.danger : c.border,
          paddingHorizontal: spacing.md,
        }}
      >
        <TextInput
          placeholderTextColor={c.textMuted}
          style={[{ flex: 1, minWidth: 0, color: c.text, fontSize: font.body, paddingVertical: spacing.md, minHeight: 48 }, style]}
          {...input}
          // After the spread: an error is always read, even when the caller passes its own hint. The
          // unit is part of the name («Peso, kg»), so a screen reader says what to type.
          accessibilityLabel={input.accessibilityLabel ?? ([label?.trim(), suffix].filter(Boolean).join(', ') || undefined)}
          accessibilityHint={error ? [error, input.accessibilityHint].filter(Boolean).join('. ') : input.accessibilityHint}
        />
        {suffix && <Text style={{ color: c.textMuted, fontSize: font.body, marginLeft: spacing.sm }}>{suffix}</Text>}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const c = useColors();
  const { width } = useWindowDimensions();
  // Room for every label on one line: at least 96 points per option, or what its words need (about
  // 9 points a letter plus padding at normal size), more with big text.
  const scale = useTextScale();
  const needed = options.reduce((sum, o) => sum + Math.max(96, o.label.length * 9 + 28) * scale, 0);
  const crowded = needed > width - spacing.lg * 2;
  if (crowded) {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map((o) => (
          <Chip key={String(o.value)} tone="strong" label={o.label} selected={o.value === value} onPress={() => onChange(o.value)} />
        ))}
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.surfaceAlt, borderRadius: radius.pill, padding: 3 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              minHeight: 48,
              justifyContent: 'center',
              paddingVertical: spacing.sm,
              borderRadius: radius.pill,
              backgroundColor: active ? c.surface : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text numberOfLines={1} style={{ color: active ? c.text : c.textMuted, fontWeight: active ? '700' : '500', fontSize: font.small + 1 }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function OptionCard({
  title,
  subtitle,
  selected,
  onPress,
  icon,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        minHeight: 56,
        borderRadius: radius.xl,
        borderWidth: 2,
        borderColor: selected ? c.primary : c.border,
        backgroundColor: selected ? c.primarySoft : c.surface,
      }}
    >
      {icon && <Ionicons name={icon} size={24} color={selected ? c.primary : c.textMuted} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
        {subtitle && <Text style={{ color: c.textMuted, fontSize: font.small }}>{subtitle}</Text>}
      </View>
      <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? c.primary : c.textMuted} />
    </Pressable>
  );
}

export function ListRow({
  title,
  subtitle,
  right,
  onPress,
  icon,
  iconColor,
  chevron,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  icon?: IconName;
  iconColor?: string;
  chevron?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 56,
        paddingVertical: spacing.md,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {icon && <Ionicons name={icon} size={22} color={iconColor ?? c.primary} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body }} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ color: c.textMuted, fontSize: font.small }} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {chevron && <Ionicons name="chevron-forward" size={18} color={c.textMuted} />}
    </Pressable>
  );
}

/**
 * A setting with an on/off switch. A plain row (not a button) so the switch stays its own control,
 * named by `title`, for screen readers.
 */
export function SwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
  icon,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon?: IconName;
}) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}>
      {icon && <Ionicons name={icon} size={22} color={c.primary} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body }}>{title}</Text>
        {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.small }}>{subtitle}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: c.primary, false: c.border }} {...SWITCH_THUMB} accessibilityLabel={title} accessibilityHint={subtitle} />
    </View>
  );
}

/**
 * A filter or choice chip; its selected state is announced, not only shown. 'soft' (filters): the
 * chosen one in light orange; 'strong' (one choice of a few): the chosen one dark.
 */
export function Chip({
  label,
  icon,
  selected,
  onPress,
  tone = 'soft',
}: {
  label: string;
  icon?: IconName;
  selected: boolean;
  onPress: () => void;
  tone?: 'soft' | 'strong';
}) {
  const c = useColors();
  const strong = tone === 'strong';
  const bg = selected ? (strong ? c.inverse : c.primarySoft) : c.surface;
  const fg = selected ? (strong ? c.onInverse : c.primary) : c.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 48,
        paddingHorizontal: spacing.lg,
        borderRadius: strong ? radius.pill : radius.md,
        borderWidth: 1,
        borderColor: selected ? (strong ? c.inverse : c.primary) : c.border,
        backgroundColor: bg,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      {icon && <Ionicons name={icon} size={18} color={selected ? fg : c.primary} />}
      <Text style={{ color: fg, fontSize: font.small + 1, fontWeight: selected ? '700' : '500' }}>{label}</Text>
    </Pressable>
  );
}

export function Divider() {
  const c = useColors();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border }} />;
}

export function Badge({ label, color }: { label: string; color?: string }) {
  const c = useColors();
  const tint = color ?? c.primary;
  return (
    <View style={{ backgroundColor: c.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 }}>
      <Text style={{ color: tint, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon, text }: { icon: IconName; text: string }) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl }}>
      <Ionicons name={icon} size={40} color={c.textMuted} />
      <Body muted center>
        {text}
      </Body>
    </View>
  );
}

export function Loading() {
  const c = useColors();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background }}>
      <ActivityIndicator color={c.primary} size="large" />
    </View>
  );
}
