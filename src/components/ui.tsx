import { Ionicons } from '@expo/vector-icons';
import { Children, createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react';
import type React from 'react';
import {
  ActivityIndicator,
  type ImageSourcePropType,
  PixelRatio,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type ScrollView,
  type ScrollViewProps,
  type StyleProp,
  type TextInput as RNTextInput,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { choiceRole, choiceState, switchRowA11y, type ChoiceKind } from '../lib/a11yState';
import { relief } from '../lib/relief';
import { BODY_LOWER_EM, BOLD_LOWER_EM, fitWordSize } from '../lib/textFit';
import { contentColumnMaxWidth, DENSITY, font, isWide, radius, screenPadding, spacing, TOUCH, typeSize, useColors, useIsLight } from '../theme';
import { EMPTY_OBJECT_SIZE, type EmptyObject } from './approvedObjects';
import { maxMultiplierFor, Text, TextInput } from './typography';
import { ScreenImage } from './ScreenImage';
import { KeyboardRevealScrollView } from './keyboardReveal';
import { HiddenSwitch } from './HiddenSwitch';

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
/** The switch is drawn 40 x 20; this widens what answers to a touch to 44 x 44 (native; the web DOM keeps its drawn size). */
export const SWITCH_HIT_SLOP = { top: 12, bottom: 12, left: 2, right: 2 };
export const SWITCH_THUMB = { thumbColor: '#FFFFFF', activeThumbColor: '#FFFFFF' } as { thumbColor: string };

/**
 * A dense screen (owner, Dec 2026: smaller spaces on the working screens): its cards, headers and rows take the DENSITY
 * paddings. Touch targets keep their 48 / 52 minimums.
 */
export const DenseContext = createContext(false);
export const useDense = () => useContext(DenseContext);

/**
 * A scrolling screen: 20 of side padding (16 on 320-wide phones), 24 between sections, and the
 * content centered and kept to a phone-like width on tablets and computers. `dense`: 14 between sections, 12 on top and the
 * DENSITY paddings in its cards. `wide`: a card-list screen that may use WIDE_CONTENT_MAX_WIDTH on a laptop or tablet.
 * `keyboardReveal` (on by default; QA encargos 46, 51 and 52): the focused field (or a form that asks with
 * useKeyboardReveal().reveal) is kept above the keyboard, which on Android (edge to edge) is drawn over the screen without
 * resizing it (src/lib/keyboardReveal.ts), and closing the keyboard puts the page back where it was. `keyboardReveal={false}`:
 * a plain ScrollView with no keyboard listener.
 */
export function Screen({ children, contentStyle, dense, wide, keyboardReveal = true, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle>; dense?: boolean; wide?: boolean; keyboardReveal?: boolean; /** The scroll view, e.g. to bring a field in error into view (formErrorFocus.ts). */ scrollRef?: React.Ref<ScrollView> }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const pad = screenPadding(width);
  const body = dense ? <DenseContext.Provider value>{children}</DenseContext.Provider> : children;
  return (
    <KeyboardRevealScrollView
      keyboardReveal={keyboardReveal}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        { padding: pad, paddingBottom: spacing.xxl * 2, gap: spacing.xl, width: '100%', maxWidth: contentColumnMaxWidth(width, wide), alignSelf: 'center' },
        dense ? { paddingTop: DENSITY.top, paddingBottom: DENSITY.bottom, gap: DENSITY.section } : null,
        contentStyle,
      ]}
      {...rest}
    >
      {body}
    </KeyboardRevealScrollView>
  );
}

/**
 * A list of cards: one column on phones, two side by side from WIDE_MIN_WIDTH (laptops, tablets, the web), in reading order
 * (left to right, then down). Empty children are skipped.
 */
export function Columns({ children, gap = DENSITY.item }: { children: ReactNode; gap?: number }) {
  const { width } = useWindowDimensions();
  const items = Children.toArray(children);
  if (!isWide(width)) return <View style={{ gap }}>{items}</View>;
  const rows: ReactNode[][] = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return (
    <View style={{ gap }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap, alignItems: 'stretch' }}>
          {row.map((item, i) => (
            <View key={i} style={{ flex: 1, minWidth: 0 }}>
              {item}
            </View>
          ))}
          {row.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
    </View>
  );
}

export function Card({ children, style, leadCell }: { children: ReactNode; style?: StyleProp<ViewStyle>; leadCell?: boolean }) {
  const c = useColors();
  const dense = useDense();
  const body = (
    <View
      style={[
        {
          backgroundColor: c.surface,
          borderRadius: radius.xl,
          padding: dense ? DENSITY.cardPad : spacing.lg + 4,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: c.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
  return leadCell ? <LeadCellContext.Provider value>{body}</LeadCellContext.Provider> : body;
}

/**
 * A list card whose rows may carry a 56 dp object picture: with `leadCell` (Card) every row's leading mark, icon or picture,
 * sits in the same 56 dp wide cell, so the texts line up whichever rows have a picture.
 */
export const LeadCellContext = createContext(false);
export const LEAD_CELL = 56;

/** The 56 dp leading cell: the approved object picture (decorative, hidden from screen readers) or, as a fallback, the icon. */
export function LeadCell({ image, children }: { image?: ImageSourcePropType; children?: ReactNode }) {
  return (
    <View style={{ width: LEAD_CELL, height: image ? LEAD_CELL : undefined, alignItems: 'center', justifyContent: 'center' }}>
      {image ? (
        <ScreenImage resizeMethod="resize"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          source={image}
          style={{ width: LEAD_CELL, height: LEAD_CELL }}
          resizeMode="contain"
        />
      ) : (
        children
      )}
    </View>
  );
}

/** A decorative object picture of `size` dp (hidden from screen readers; the text label always sits next to it). */
export function DecorImage({ source, size = LEAD_CELL }: { source: ImageSourcePropType; size?: number }) {
  return (
    <ScreenImage resizeMethod="resize"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      source={source}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.text, fontSize: font.title, fontWeight: '600', letterSpacing: -0.2 }, style]}>{children}</Text>;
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
      style={[{ color: muted ? c.textMuted : c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.5) }, center && { textAlign: 'center' }, style]}
    >
      {children}
    </Text>
  );
}

export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  // Body-small (13), not caption: callers recolor it for errors and headings.
  return <Text style={[{ color: c.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.45) }, style]}>{children}</Text>;
}

/**
 * The top of a screen in the new design: a small label, a big title and a line under it. Tab
 * screens use it instead of the navigation bar's title.
 */
export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: ReactNode }) {
  const c = useColors();
  const dense = useDense();
  return (
    <View style={{ gap: dense ? DENSITY.header : 6 }}>
      {eyebrow ? (
        <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600', letterSpacing: 1.4, textTransform: 'uppercase' }}>{eyebrow}</Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ color: c.text, fontFamily: font.display, fontSize: font.page, fontWeight: '600', letterSpacing: -0.4, flexShrink: 1 }}>
          {title}
        </Text>
        {right}
      </View>
      {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.body, lineHeight: Math.round(font.body * (dense ? 1.35 : 1.4)) }}>{subtitle}</Text> : null}
    </View>
  );
}

/**
 * The heading of a section or of a group of choices (owner, 8 Dec 2026): the `heading` role, bold 700 and in its own color
 * (c.heading), so it never looks like one of the options under it (OptionCard, Chip, Segmented keep c.text / c.primary).
 * `color` only for a heading drawn on a filled panel (inverse, cream) where c.heading would not be readable.
 */
export function SectionTitle({ children, right, color }: { children: ReactNode; right?: ReactNode; color?: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md, rowGap: 2 }}>
      <Text accessibilityRole="header" style={{ color: color ?? c.heading, fontSize: typeSize('heading'), fontWeight: '700', letterSpacing: Math.round(typeSize('heading') * 0.01 * 100) / 100, flexShrink: 1 }}>
        {children}
      </Text>
      {right}
    </View>
  );
}

/**
 * The question or sub-topic over a group of choices (chips, options, a segmented control), inside a section: the `subheading`
 * role, bold 700 in c.heading, so it stands apart from the options under it (owner, 8 Dec 2026).
 */
export function SubHeading({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return (
    <Text accessibilityRole="header" style={[{ color: c.heading, fontSize: typeSize('subheading'), fontWeight: '700', letterSpacing: Math.round(typeSize('subheading') * 0.01 * 100) / 100 }, style]}>
      {children}
    </Text>
  );
}

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: IconName;
  /** A decorative 32 dp picture in place of `icon`. */
  image?: ImageSourcePropType;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  /** When the title alone doesn't say enough (e.g. which food a button opens). */
  accessibilityLabel?: string;
  /** false takes it out of the keyboard's Tab order (a screen under a full-screen viewer). */
  focusable?: boolean;
};

export function Button({ title, onPress, variant = 'primary', icon, image, loading, disabled, style, small, accessibilityLabel, focusable }: ButtonProps) {
  const c = useColors();
  const light = useIsLight();
  // Disabled: secondary text on sage, legible, instead of a faded copy (the reason goes beside it).
  const off = !!disabled && !loading;
  const bg = off
    ? c.surfaceAlt
    : variant === 'primary'
      ? c.primary
      : variant === 'secondary'
        ? c.primarySoft
        : variant === 'danger'
          ? c.danger
          : 'transparent';
  const fg = off ? c.textMuted : variant === 'primary' ? c.onPrimary : variant === 'danger' ? '#FFFFFF' : c.primary;
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      // The visible title is the spoken name: without it Android joins the icon glyph and the text, and TalkBack reads
      // «, Registrar» with a leading comma (QA 39/41 D1).
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      onPress={onPress}
      focusable={focusable}
      disabled={inactive}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius.md,
          borderWidth: variant === 'secondary' && !off ? 1 : 0,
          borderColor: c.primary,
          // A 32 dp picture takes less padding, so the button keeps its height.
          paddingVertical: small || image ? spacing.sm : spacing.md,
          paddingHorizontal: small ? spacing.md : spacing.xl,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          opacity: loading ? 0.85 : 1,
          minHeight: small ? 48 : 52,
          minWidth: 48,
          maxWidth: '100%',
        },
        variant === 'ghost' ? { opacity: pressed ? 0.75 : 1 } : relief(off ? 'off' : variant === 'secondary' ? 'neutral' : 'primary', pressed, light),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {image ? <DecorImage source={image} size={32} /> : icon && <Ionicons name={icon} size={small ? 18 : 20} color={fg} accessible={false} accessibilityElementsHidden importantForAccessibility="no" />}
          <Text
            style={{ color: fg, fontSize: small ? typeSize('label') : font.body, fontWeight: '600', flexShrink: 1, textAlign: 'center' }}
            // A one-word title («Anterior», «Siguiente») never breaks inside the word at «Muy grande»: it shrinks a little (QA 55).
            {...(/\s/.test(title.trim()) ? { textBreakStrategy: 'simple' as const } : { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 })}
          >
            {title}
          </Text>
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
  focusable,
  buttonRef,
  nextFocusForward,
}: {
  /** false takes it out of the keyboard's Tab order (a screen under a full-screen viewer). */
  focusable?: boolean;
  buttonRef?: React.Ref<View>;
  /** Native tag of the view Tab goes to next (Android). */
  nextFocusForward?: number;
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
      focusable={focusable}
      ref={buttonRef}
      {...({ nextFocusForward } as object)}
      hitSlop={4}
      style={({ pressed }) => ({ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name={icon} size={size} color={disabled ? c.border : (color ?? c.primary)} accessible={false} importantForAccessibility="no" />
    </Pressable>
  );
}

/** On the web, the field's box shows the focus; the browser's ring around the inner text is removed. */
const NO_WEB_OUTLINE = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as StyleProp<TextStyle>;

type FieldProps = TextInputProps & {
  label?: string;
  error?: string | null;
  suffix?: string;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: React.Ref<RNTextInput>;
  /** Decorative icon at the start (a magnifier in a search box). */
  icon?: IconName;
  /** A drawn icon at the start instead of `icon` (the approved «Buscar» glyph); decorative. */
  iconNode?: ReactNode;
  /** A control at the end, inside the box (e.g. a button to clear the text). */
  right?: ReactNode;
  /** A stacked row: the label on the left and the numeric box on the right (Metas diarias, 25 Nov 2026). */
  row?: boolean;
  /** False when the caller shows the error text itself (one message under two side-by-side boxes); the box stays red. */
  errorText?: boolean;
};

/**
 * A short label (a field or macro name) that never breaks inside a word: when its longest word is wider than the box,
 * the font shrinks just enough for it to fit (`lib/textFit.ts`). It must sit where it gets the full width of its column.
 */
export function WordFitText({ text, style, em, minSize = WORD_FIT_MIN_SIZE, numberOfLines }: { text: string; style: TextStyle; em?: number; minSize?: number; numberOfLines?: number }) {
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const size = style.fontSize ?? font.body;
  // Bold faces are wider than the regular one the default was measured on (QA 55: «Carbohidratos» broke in Crear alimento).
  const bold = style.fontWeight === '600' || style.fontWeight === '700' || style.fontWeight === 'bold';
  const oneWord = !/\s/.test(text.trim());
  // The scale the text is really drawn at: the larger of what the window and the system report (Android can report one of them
  // as 1 while the phone's size is 1.3 or 2.0; QA 65), never above the cap `Text` applies to this role.
  const reported = Math.max(1, fontScale, PixelRatio.getFontScale?.() ?? 1);
  const scale = Math.min(reported, maxMultiplierFor(style));
  const estimate = fitWordSize(text, size, width, scale, em ?? (bold ? BOLD_LOWER_EM : BODY_LOWER_EM));
  // A label of several words wraps between words instead of shrinking to tiny text; its longest word still never splits: the size
  // goes down only as far as WORD_FIT_MIN_SIZE (readable once the phone's scale is applied). One word keeps the full fit (it
  // cannot wrap), with the system's shrink as a safety net.
  const fitted = oneWord ? estimate : Math.max(estimate, Math.min(size, minSize));
  // The line height follows the size, so a shrunk label does not keep the room of the big one.
  const line = style.lineHeight !== undefined && fitted < size ? Math.ceil((style.lineHeight * fitted) / size) : style.lineHeight;
  return (
    <Text
      style={[style, { fontSize: fitted, lineHeight: line }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      {...(oneWord ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.6 } : { textBreakStrategy: 'simple' as const, ...(numberOfLines ? { numberOfLines } : {}) })}
    >
      {text}
    </Text>
  );
}

/** Smallest base size (before the phone's font scale) a several-word label shrinks to so its longest word fits. */
export const WORD_FIT_MIN_SIZE = 12;

export function Field({ label, error, suffix, containerStyle, style, icon, iconNode, right, row, errorText = true, ...input }: FieldProps) {
  const c = useColors();
  // The whole box shows the focus (a thicker terracotta border), instead of the browser's own ring
  // around the inner text only.
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      {label && !row && <WordFitText text={label} style={{ color: c.text, fontSize: font.small, fontWeight: '600' }} />}
      <View style={row ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md } : undefined}>
      {label && row && <WordFitText text={label} style={{ flex: 1, flexShrink: 1, color: c.text, fontSize: font.body, fontWeight: '600' }} />}
      <View
        style={{
          // The row's box gives way to the label's longest word («Carbohidratos» pushed it off a 320 dp screen at «Muy grande»).
          ...(row ? { width: 156, flexShrink: 1, minWidth: 80 } : null),
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: c.surface,
          borderRadius: radius.md,
          borderWidth: focused || error ? 2 : 1,
          borderColor: error ? c.danger : focused ? c.primary : c.controlBorder,
          // Keeps the text still when the border gets thicker.
          paddingHorizontal: focused || error ? spacing.md - 1 : spacing.md,
          gap: spacing.sm,
        }}
      >
        {iconNode ?? (icon ? <Ionicons name={icon} size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" accessible={false} /> : null)}
        <TextInput
          placeholderTextColor={c.textMuted}
          style={[{ flex: 1, minWidth: 0, color: c.text, fontSize: font.body, paddingVertical: spacing.md, minHeight: 48 }, NO_WEB_OUTLINE, style]}
          {...input}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          // After the spread: an error is always read, even when the caller passes its own hint. The
          // unit is part of the name («Peso, kg»), so a screen reader says what to type.
          accessibilityLabel={input.accessibilityLabel ?? ([label?.trim(), suffix].filter(Boolean).join(', ') || undefined)}
          accessibilityHint={error ? [error, input.accessibilityHint].filter(Boolean).join('. ') : input.accessibilityHint}
        />
        {suffix && <Text style={{ color: c.textMuted, fontSize: font.body }}>{suffix}</Text>}
        {right}
      </View>
      </View>
      {error && errorText ? (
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
  snug = false,
  iconSize = 0,
}: {
  options: { value: T; label: string; /** A drawn icon before the label (decorative; `iconSize` points wide). */ iconNode?: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  /** Width reserved for an option's `iconNode`, so the row does not crowd without noticing it. */
  iconSize?: number;
  /**
   * Fewer points reserved per option (72 or what the label needs, about 8 a letter plus padding), so three short
   * labels such as «Recientes · Favoritos · Míos» stay in one row at 320. With big text it still wraps into chips.
   */
  snug?: boolean;
}) {
  const c = useColors();
  const light = useIsLight();
  const { width } = useWindowDimensions();
  // Room for every label on one line: at least 96 points per option, or what its words need (about
  // 9 points a letter plus padding at normal size), more with big text.
  const scale = useTextScale();
  const want = (o: { label: string; iconNode?: ReactNode }) =>
    (snug ? Math.max(72, o.label.length * 8 + 20) : Math.max(96, o.label.length * 9 + 28)) + (o.iconNode ? iconSize + 4 : 0);
  const needed = options.reduce((sum, o) => sum + want(o) * scale, 0);
  // With an icon in the row, each option takes a share of the width by what it needs (an icon must not cut its label short).
  const share = options.some((o) => o.iconNode);
  const crowded = needed > width - spacing.lg * 2;
  if (crowded) {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map((o) => (
          <Chip key={String(o.value)} tone="strong" label={o.label} iconNode={o.iconNode} selected={o.value === value} onPress={() => onChange(o.value)} />
        ))}
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.primarySoft, borderRadius: radius.pill, padding: 3 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole={choiceRole('single')}
            {...choiceState(active, 'single')}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => ({
              flex: share ? want(o) : 1,
              minHeight: 48,
              justifyContent: 'center',
              paddingVertical: spacing.sm,
              borderRadius: radius.pill,
              backgroundColor: active ? c.primary : 'transparent',
              alignItems: 'center',
              ...(active ? relief('primary', pressed, light) : null),
              marginBottom: 4,
            })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, maxWidth: '100%' }}>
              {o.iconNode}
              <Text numberOfLines={1} textBreakStrategy="simple" style={{ flexShrink: 1, color: active ? c.onPrimary : c.text, fontWeight: active ? '600' : '500', fontSize: typeSize('label') }}>
                {o.label}
              </Text>
            </View>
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
  image,
  disabled = false,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  /** An approved object picture (decorative) in place of the icon; the title stays the accessible name. */
  image?: ImageSourcePropType;
  /** Not available right now (e.g. «Bajar» with a BMI under 18.5): dimmed and not pressable; the screen says why. */
  disabled?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      aria-checked={selected}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={{
        opacity: disabled ? 0.5 : 1,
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
      {image ? <DecorImage source={image} size={56} /> : icon && <Ionicons name={icon} size={24} color={selected ? c.primary : c.textMuted} accessible={false} importantForAccessibility="no" />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        {subtitle && <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text>}
      </View>
      <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? c.primary : c.textMuted} accessible={false} importantForAccessibility="no" />
    </Pressable>
  );
}

export function ListRow({
  title,
  subtitle,
  right,
  onPress,
  icon,
  iconNode,
  iconColor,
  chevron,
  image,
  wrapContent,
}: {
  title: string;
  subtitle?: string;
  /** Let rows with multiple zone labels grow to show their full text. */
  wrapContent?: boolean;
  right?: ReactNode;
  onPress?: () => void;
  icon?: IconName;
  /** A drawn icon (e.g. an SVG) in place of `icon`. */
  iconNode?: ReactNode;
  iconColor?: string;
  chevron?: boolean;
  /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon (kept as the fallback). */
  image?: ImageSourcePropType;
}) {
  const c = useColors();
  const cell = useContext(LeadCellContext) || !!image;
  const lead = iconNode ?? (icon && <Ionicons name={icon} size={22} color={iconColor ?? c.primary} accessible={false} importantForAccessibility="no" />);
  // Enlarged text: a long name («Estiramiento de pantorrilla en pared») gets four lines instead of being cut at two. A subtitle gets two more (at 320 the goals' numbers need three).
  const lines = useTextScale() > 1.15 ? 4 : 2;
  const dense = useDense();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ disabled: !onPress }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: dense ? 48 : 56,
        paddingVertical: image || dense ? spacing.sm : spacing.md,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {cell ? <LeadCell image={image}>{lead}</LeadCell> : lead}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body }} numberOfLines={wrapContent ? undefined : lines}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ color: c.textMuted, fontSize: font.meta }} numberOfLines={wrapContent ? undefined : lines + 2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {chevron && <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessible={false} importantForAccessibility="no" />}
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
  image,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon?: IconName;
  /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon. */
  image?: ImageSourcePropType;
}) {
  const c = useColors();
  const cell = useContext(LeadCellContext) || !!image;
  const mark = icon && <Ionicons name={icon} size={22} color={c.primary} accessible={false} importantForAccessibility="no" />;
  return (
    // One stop for TalkBack (QA 39/41 D3): the whole row is the switch (name = its text, state = checked) and toggles on a
    // double tap; the native Switch stays the visible, touchable control but is hidden from the accessibility tree.
    <Pressable
      accessibilityRole="switch"
      {...switchRowA11y(title, value, subtitle)}
      onPress={() => onValueChange(!value)}
      // The whole row is the target, at least 48 tall (point 87: «Terminé de anotar» measured only its 40×20 switch).
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, minHeight: 48 }}
    >
      {cell ? <LeadCell image={image}>{mark}</LeadCell> : mark}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body }}>{title}</Text>
        {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text> : null}
      </View>
      <HiddenSwitch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: c.primary, false: c.border }}
        {...SWITCH_THUMB}
        hitSlop={SWITCH_HIT_SLOP}
      />
    </Pressable>
  );
}

/**
 * A filter or choice chip; its selected state is announced (as checked, `kind`), not only shown. 'soft' (filters): the
 * chosen one in light orange; 'strong' (one choice of a few): the chosen one dark.
 */
export function Chip({
  label,
  icon,
  iconNode,
  selected,
  onPress,
  tone = 'soft',
  accessibilityLabel,
  kind = 'single',
}: {
  label: string;
  icon?: IconName;
  /** A drawn icon instead of `icon` (decorative). */
  iconNode?: ReactNode;
  selected: boolean;
  onPress: () => void;
  tone?: 'soft' | 'strong';
  /** When the visible label is abbreviated (e.g. «lun» for Monday). */
  accessibilityLabel?: string;
  /** How its state is announced (src/lib/a11yState.ts): one of a few (default), on/off by itself, or a plain action. */
  kind?: ChoiceKind;
}) {
  const c = useColors();
  const light = useIsLight();
  const strong = tone === 'strong';
  const bg = selected ? (strong ? c.inverse : c.primarySoft) : c.surface;
  const fg = selected ? (strong ? c.onInverse : c.primary) : c.text;
  return (
    <Pressable
      onPress={onPress}
      // QA 52: the choice is announced as a checked state (radio or toggle), not only as «selected».
      accessibilityRole={choiceRole(kind)}
      {...choiceState(selected, kind)}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 48,
        // A one-character chip («1»…«5» in Chequeo) was 43-44 wide: every chip is at least the 48 target.
        minWidth: TOUCH.target,
        // A long label wraps between words inside the chip instead of pushing it past the screen edge («I don’t want to weigh myself» at 320, «Muy grande»).
        maxWidth: '100%',
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.lg,
        borderRadius: strong ? radius.pill : radius.md,
        borderWidth: 1,
        borderColor: selected ? (strong ? c.inverse : c.primary) : c.border,
        backgroundColor: bg,
        ...relief(selected && strong ? 'forest' : 'neutral', pressed, light),
      })}
    >
      {iconNode ?? (icon && <Ionicons name={icon} size={18} color={selected ? fg : c.primary} accessible={false} importantForAccessibility="no" />)}
      {/* «simple»: Android's default (high quality) measures the label a little short with this font, and at «Muy grande» its
          last letter went to a line of its own («Desayun / o», QA encargo 52). */}
      <Text textBreakStrategy="simple" style={{ flexShrink: 1, color: fg, fontSize: typeSize('label'), fontWeight: selected ? '600' : '500' }}>{label}</Text>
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
      <Text style={{ color: tint, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

/** Nothing here yet: a short explanation and, when there is one, the first useful action. */
export function EmptyState({
  icon,
  title,
  text,
  action,
  object,
}: {
  icon: IconName;
  title?: string;
  text: string;
  action?: { title: string; onPress: () => void; icon?: IconName };
  /** An approved object picture (decorative) shown instead of the icon disc. */
  object?: EmptyObject;
}) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.md }}>
      {object ? (
        <ScreenImage resizeMethod="resize"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          source={PixelRatio.get() > 1 ? object.size2x : object.size1x}
          style={{ width: EMPTY_OBJECT_SIZE, height: EMPTY_OBJECT_SIZE }}
        />
      ) : (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name={icon} size={30} color={c.brand} accessible={false} importantForAccessibility="no" />
        </View>
      )}
      {title ? (
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600', textAlign: 'center' }}>
          {title}
        </Text>
      ) : null}
      <Body muted center>
        {text}
      </Body>
      {action && <Button title={action.title} icon={action.icon} onPress={action.onPress} />}
    </View>
  );
}

/**
 * Something failed: what failed, that nothing was lost (when true; the caller says so) and a way to
 * try again. Announced to screen readers when it appears.
 */
export function ErrorNote({ text, onRetry, retryLabel }: { text: string; onRetry?: () => void; retryLabel?: string }) {
  const c = useColors();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, borderWidth: 1, borderColor: c.danger, backgroundColor: c.surface }}
    >
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
        <Ionicons name="alert-circle-outline" size={22} color={c.danger} accessibilityElementsHidden importantForAccessibility="no" accessible={false} />
        <Text style={{ flex: 1, color: c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.45) }}>{text}</Text>
      </View>
      {onRetry && retryLabel ? <Button title={retryLabel} icon="refresh" variant="secondary" small onPress={onRetry} /> : null}
    </View>
  );
}

/**
 * A calm note on a sage surface: a tip, what a number means, why something is off. Not a warning
 * (those use ErrorNote) and never the only place an action lives.
 */
export function InfoNote({
  icon = 'information-circle-outline',
  image,
  title,
  text,
  onPress,
  tone = 'sage',
}: {
  icon?: IconName;
  /** An approved object picture (decorative, 56 dp) in place of the icon. */
  image?: ImageSourcePropType;
  title?: string;
  text: string;
  onPress?: () => void;
  tone?: 'sage' | 'peach';
}) {
  const c = useColors();
  const body = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radius.xl,
        backgroundColor: tone === 'peach' ? c.primarySoft : c.surfaceAlt,
      }}
    >
      {image ? (
        <DecorImage source={image} />
      ) : (
        <Ionicons name={icon} size={24} color={tone === 'peach' ? c.primary : c.brand} accessibilityElementsHidden importantForAccessibility="no" accessible={false} />
      )}
      <View style={{ flex: 1, gap: 2, alignSelf: image ? 'center' : undefined }}>
        {title ? <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text> : null}
        <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.45) }}>{text}</Text>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" accessible={false} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={[title, text].filter(Boolean).join('. ')} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>
      {body}
    </Pressable>
  );
}

/** Initials in a round green badge (the coach is «MF» until there is an approved photo). */
export function Avatar({ initials, size = 48, onDark = false }: { initials: string; size?: number; onDark?: boolean }) {
  const c = useColors();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: c.brand,
        borderWidth: onDark ? 2 : 0,
        borderColor: c.onInverse,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: c.background, fontSize: Math.round(size * 0.38), fontWeight: '600', letterSpacing: 0.5 }}>{initials}</Text>
    </View>
  );
}

/** A short status in a pill, always with words (and an icon when it helps): «Pendiente de revisar». */
export function StatusPill({ label, icon, tone = 'peach' }: { label: string; icon?: IconName; tone?: 'peach' | 'sage' | 'neutral' }) {
  const c = useColors();
  const bg = tone === 'peach' ? c.primarySoft : tone === 'sage' ? c.surfaceAlt : c.background;
  const fg = tone === 'peach' ? c.primary : tone === 'sage' ? c.brand : c.textMuted;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignSelf: 'flex-start',
        alignItems: 'center',
        gap: 4,
        backgroundColor: bg,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: 4,
      }}
    >
      {icon ? <Ionicons name={icon} size={14} color={fg} accessibilityElementsHidden importantForAccessibility="no" accessible={false} /> : null}
      <Text style={{ color: fg, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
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
